const router = require('express').Router();
const ctrl   = require('../controllers/performanceController');

router.get('/time-series', ctrl.timeSeries);
router.get('/comparison',  ctrl.comparison);

module.exports = router;
