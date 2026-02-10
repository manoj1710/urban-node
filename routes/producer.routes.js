const express = require('express');
const router = express.Router();
const ProducerController = require('../controllers/producer.controller');

router.post('/products', ProducerController.createBatch);

module.exports = router;
