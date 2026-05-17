const pool = require('../db/pool');

/**
 * Overall KPI aggregates with optional date + channel filters.
 */
async function getKPIs({ startDate, endDate, channel } = {}) {
  const conditions = [];
  const params     = [];

  if (startDate) { params.push(startDate); conditions.push(`m.date >= $${params.length}`); }
  if (endDate)   { params.push(endDate);   conditions.push(`m.date <= $${params.length}`); }
  if (channel)   { params.push(channel);   conditions.push(`c.channel = $${params.length}`); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const { rows } = await pool.query(`
    SELECT
      SUM(m.impressions)  AS total_impressions,
      SUM(m.clicks)       AS total_clicks,
      SUM(m.conversions)  AS total_conversions,
      SUM(m.cost)         AS total_cost,
      ROUND(
        CASE WHEN SUM(m.impressions) > 0
          THEN SUM(m.clicks)::NUMERIC / SUM(m.impressions) * 100 ELSE 0
        END, 4
      ) AS ctr,
      ROUND(
        CASE WHEN SUM(m.clicks) > 0
          THEN SUM(m.conversions)::NUMERIC / SUM(m.clicks) * 100 ELSE 0
        END, 4
      ) AS conversion_rate,
      ROUND(
        CASE WHEN SUM(m.conversions) > 0
          THEN SUM(m.cost) / SUM(m.conversions) ELSE 0
        END, 2
      ) AS cost_per_conversion
    FROM campaign_metrics m
    JOIN campaigns c USING (campaign_id)
    ${where}
  `, params);

  return rows[0];
}

/**
 * Channel-level aggregated comparison.
 */
async function getChannelComparison({ startDate, endDate } = {}) {
  const conditions = [];
  const params     = [];

  if (startDate) { params.push(startDate); conditions.push(`m.date >= $${params.length}`); }
  if (endDate)   { params.push(endDate);   conditions.push(`m.date <= $${params.length}`); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const { rows } = await pool.query(`
    SELECT
      c.channel,
      SUM(m.impressions)  AS total_impressions,
      SUM(m.clicks)       AS total_clicks,
      SUM(m.conversions)  AS total_conversions,
      SUM(m.cost)         AS total_cost,
      ROUND(
        CASE WHEN SUM(m.impressions) > 0
          THEN SUM(m.clicks)::NUMERIC / SUM(m.impressions) * 100 ELSE 0
        END, 4
      ) AS ctr,
      ROUND(
        CASE WHEN SUM(m.conversions) > 0
          THEN SUM(m.cost) / SUM(m.conversions) ELSE 0
        END, 2
      ) AS cost_per_conversion
    FROM campaign_metrics m
    JOIN campaigns c USING (campaign_id)
    ${where}
    GROUP BY c.channel
    ORDER BY total_conversions DESC
  `, params);

  return rows;
}

/**
 * Top N campaigns by conversions.
 */
async function getTopCampaigns({ limit = 5, startDate, endDate, channel } = {}) {
  const conditions = [];
  const params     = [];

  if (startDate) { params.push(startDate); conditions.push(`m.date >= $${params.length}`); }
  if (endDate)   { params.push(endDate);   conditions.push(`m.date <= $${params.length}`); }
  if (channel)   { params.push(channel);   conditions.push(`c.channel = $${params.length}`); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  params.push(limit);

  const { rows } = await pool.query(`
    SELECT
      c.campaign_id,
      c.name,
      c.channel,
      SUM(m.impressions)  AS total_impressions,
      SUM(m.clicks)       AS total_clicks,
      SUM(m.conversions)  AS total_conversions,
      SUM(m.cost)         AS total_cost,
      ROUND(
        CASE WHEN SUM(m.impressions) > 0
          THEN SUM(m.clicks)::NUMERIC / SUM(m.impressions) * 100 ELSE 0
        END, 4
      ) AS ctr,
      ROUND(
        CASE WHEN SUM(m.conversions) > 0
          THEN SUM(m.cost) / SUM(m.conversions) ELSE 0
        END, 2
      ) AS cost_per_conversion
    FROM campaign_metrics m
    JOIN campaigns c USING (campaign_id)
    ${where}
    GROUP BY c.campaign_id, c.name, c.channel
    ORDER BY total_conversions DESC
    LIMIT $${params.length}
  `, params);

  return rows;
}

module.exports = { getKPIs, getChannelComparison, getTopCampaigns };
