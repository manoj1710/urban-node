const express = require('express');
const router = express.Router();
const TransportController = require('../controllers/transport.controller');

router.get('/pickup-queue', TransportController.getPickupQueue);
router.post('/confirm-route', TransportController.confirmRoute);

module.exports = router;
