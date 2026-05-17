const pool = require('../db/pool');

/**
 * List campaigns with optional filters.
 * @param {{ channel?: string, status?: string, limit?: number, offset?: number }} filters
 */
async function listCampaigns({ channel, status, limit = 50, offset = 0 } = {}) {
  const conditions = [];
  const params     = [];

  if (channel) { params.push(channel); conditions.push(`channel = $${params.length}`); }
  if (status)  { params.push(status);  conditions.push(`status  = $${params.length}`); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  params.push(limit, offset);

  const { rows } = await pool.query(
    `SELECT
       campaign_id, name, channel, status, budget,
       total_impressions, total_clicks, total_conversions, total_cost,
       ctr, conversion_rate, cost_per_conversion
     FROM campaign_summary
     ${where}
     ORDER BY total_conversions DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );
  return rows;
}

/**
 * Get a single campaign with full summary.
 */
async function getCampaign(campaignId) {
  const { rows } = await pool.query(
    `SELECT * FROM campaign_summary WHERE campaign_id = $1`,
    [campaignId],
  );
  return rows[0] || null;
}

/**
 * Distinct channel list.
 */
async function getChannels() {
  const { rows } = await pool.query(
    `SELECT DISTINCT channel FROM campaigns ORDER BY channel`,
  );
  return rows.map(r => r.channel);
}

module.exports = { listCampaigns, getCampaign, getChannels };
