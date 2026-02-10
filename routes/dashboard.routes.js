const express = require('express');
const router = express.Router();
const DashboardController = require('../controllers/dashboard.controller');

router.get('/overview', DashboardController.getOverview);
router.get('/live-alerts', DashboardController.getLiveAlerts);
router.get('/shipment-trends', DashboardController.getShipmentTrends);
router.get('/system-status', DashboardController.getSystemStatus);

module.exports = router;
