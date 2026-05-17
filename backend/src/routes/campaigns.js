const router = require('express').Router();
const ctrl   = require('../controllers/campaignController');

router.get('/',          ctrl.index);
router.get('/channels',  ctrl.channels);
router.get('/:id',       ctrl.show);

module.exports = router;
