const { getTimeSeries, getPeriodComparison } = require('../services/performanceService');

async function timeSeries(req, res) {
  const { startDate, endDate, channel, granularity } = req.query;
  const data = await getTimeSeries({ startDate, endDate, channel, granularity });
  res.json({ data });
}

async function comparison(req, res) {
  const { startDate, endDate, channel } = req.query;
  const data = await getPeriodComparison({ startDate, endDate, channel });
  res.json({ data });
}

module.exports = { timeSeries, comparison };
