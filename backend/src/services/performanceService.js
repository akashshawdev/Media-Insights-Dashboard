const pool = require('../db/pool');

/**
 * Daily time-series metrics aggregated across all matching campaigns.
 * Granularity: daily | weekly | monthly
 */
async function getTimeSeries({ startDate, endDate, channel, granularity = 'daily' } = {}) {
  const conditions = [];
  const params     = [];

  if (startDate) { params.push(startDate); conditions.push(`m.date >= $${params.length}`); }
  if (endDate)   { params.push(endDate);   conditions.push(`m.date <= $${params.length}`); }
  if (channel)   { params.push(channel);   conditions.push(`c.channel = $${params.length}`); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const truncMap = { daily: 'day', weekly: 'week', monthly: 'month' };
  const trunc    = truncMap[granularity] || 'day';

  const { rows } = await pool.query(`
    SELECT
      DATE_TRUNC('${trunc}', m.date)::DATE AS period,
      SUM(m.impressions)                   AS impressions,
      SUM(m.clicks)                        AS clicks,
      SUM(m.conversions)                   AS conversions,
      SUM(m.cost)                          AS cost,
      ROUND(
        CASE WHEN SUM(m.impressions) > 0
          THEN SUM(m.clicks)::NUMERIC / SUM(m.impressions) * 100 ELSE 0
        END, 4
      ) AS ctr
    FROM campaign_metrics m
    JOIN campaigns c USING (campaign_id)
    ${where}
    GROUP BY DATE_TRUNC('${trunc}', m.date)
    ORDER BY period ASC
  `, params);

  return rows;
}

/**
 * Period-over-period comparison for insight generation.
 * Returns current period KPIs vs previous period KPIs.
 */
async function getPeriodComparison({ startDate, endDate, channel } = {}) {
  if (!startDate || !endDate) return null;

  const start  = new Date(startDate);
  const end    = new Date(endDate);
  const length = (end - start) / 86400000;          // days
  const prevEnd   = new Date(start); prevEnd.setDate(prevEnd.getDate() - 1);
  const prevStart = new Date(prevEnd); prevStart.setDate(prevStart.getDate() - length);

  const fmt = (d) => d.toISOString().split('T')[0];

  const buildQuery = (sd, ed) => {
    const params = [sd, ed];
    const extraWhere = channel ? ` AND c.channel = $3` : '';
    if (channel) params.push(channel);
    return {
      text: `
        SELECT
          SUM(m.impressions) AS impressions,
          SUM(m.clicks)      AS clicks,
          SUM(m.conversions) AS conversions,
          SUM(m.cost)        AS cost,
          ROUND(CASE WHEN SUM(m.impressions) > 0
            THEN SUM(m.clicks)::NUMERIC / SUM(m.impressions) * 100 ELSE 0
          END, 4) AS ctr
        FROM campaign_metrics m
        JOIN campaigns c USING (campaign_id)
        WHERE m.date >= $1 AND m.date <= $2 ${extraWhere}
      `,
      values: params,
    };
  };

  const [cur, prev] = await Promise.all([
    pool.query(buildQuery(fmt(start), fmt(end))),
    pool.query(buildQuery(fmt(prevStart), fmt(prevEnd))),
  ]);

  const pct = (a, b) => b > 0 ? parseFloat(((a - b) / b * 100).toFixed(2)) : null;

  const c = cur.rows[0];
  const p = prev.rows[0];

  return {
    current:  c,
    previous: p,
    changes: {
      impressions:  pct(+c.impressions,  +p.impressions),
      clicks:       pct(+c.clicks,       +p.clicks),
      conversions:  pct(+c.conversions,  +p.conversions),
      cost:         pct(+c.cost,         +p.cost),
      ctr:          pct(+c.ctr,          +p.ctr),
    },
  };
}

module.exports = { getTimeSeries, getPeriodComparison };
