const express = require('express');
const router = express.Router();
const WarehouseController = require('../controllers/warehouse.controller');

router.get('/inventory', WarehouseController.getInventory);
router.post('/release', WarehouseController.releaseItems);

module.exports = router;
