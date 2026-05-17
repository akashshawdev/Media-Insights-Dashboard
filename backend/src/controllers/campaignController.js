const { listCampaigns, getCampaign, getChannels } = require('../services/campaignService');

async function index(req, res) {
  const { channel, status, limit = 50, offset = 0 } = req.query;
  const campaigns = await listCampaigns({
    channel,
    status,
    limit: parseInt(limit),
    offset: parseInt(offset),
  });
  res.json({ data: campaigns, count: campaigns.length });
}

async function show(req, res) {
  const campaign = await getCampaign(req.params.id);
  if (!campaign) return res.status(404).json({ error: 'Campaign not found' });
  res.json({ data: campaign });
}

async function channels(req, res) {
  const list = await getChannels();
  res.json({ data: list });
}

module.exports = { index, show, channels };
