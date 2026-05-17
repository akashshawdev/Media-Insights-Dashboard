const router = require('express').Router();
const ctrl   = require('../controllers/analyticsController');

router.get('/kpis',               ctrl.kpis);
router.get('/channel-comparison', ctrl.channelComparison);
router.get('/top-campaigns',      ctrl.topCampaigns);

module.exports = router;
