const express = require('express');
const router = express.Router();
const { createAlert, sendAlerts, getAlertHistory } = require('../controllers/alerts');

router.post('/', createAlert);
router.post('/send', sendAlerts);
router.get('/history/:userId', getAlertHistory);

module.exports = router;
