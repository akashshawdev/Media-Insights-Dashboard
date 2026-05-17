const { getKPIs, getChannelComparison, getTopCampaigns } = require('../services/analyticsService');

async function kpis(req, res) {
  const { startDate, endDate, channel } = req.query;
  const data = await getKPIs({ startDate, endDate, channel });
  res.json({ data });
}

async function channelComparison(req, res) {
  const { startDate, endDate } = req.query;
  const data = await getChannelComparison({ startDate, endDate });
  res.json({ data });
}

async function topCampaigns(req, res) {
  const { limit = 5, startDate, endDate, channel } = req.query;
  const data = await getTopCampaigns({ limit: parseInt(limit), startDate, endDate, channel });
  res.json({ data });
}

module.exports = { kpis, channelComparison, topCampaigns };
