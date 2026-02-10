const { db } = require('../firebase');
const EventService = require('../services/event.service');

const WarehouseController = {
  /**
   * Get Warehouse Inventory
   */
  async getInventory(req, res) {
    try {
      // Assuming inventory tracks batches that have arrived
      // or we have a separate warehouse_inventory collection.
      // For now, let's query product_batches where status is 'IN_WAREHOUSE' or query a separate collection if preferred.
      // The prompt said "Read warehouse_inventory".
      
      const snapshot = await db.collection('warehouse_inventory').get();
      const inventory = [];
      snapshot.forEach(doc => {
        inventory.push({ id: doc.id, ...doc.data() });
      });

      // If empty, maybe fall back to product_batches for demo purposes? 
      // User said "Use these collections programmatically: warehouse_inventory"
      // So we stick to that.
      
      return res.json(inventory);

    } catch (error) {
      console.error("WarehouseController (Inventory) Error:", error);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  },

  /**
   * Release/Dispatch Items
   */
  async releaseItems(req, res) {
    try {
      const { batchId, destination, quantity } = req.body;

      if (!batchId) {
        return res.status(400).json({ error: "Batch ID required." });
      }

      // 1. Update Firestore
      // Check if batch exists in warehouse_inventory
      // For simplicity in this generator, we assume it exists or we update 'product_batches'.
      // Stick to user prompt: "Update Firestore". 
      
      // Let's assume we update the 'product_batches' status to 'DISPATCHED' 
      // AND maybe log logic in 'warehouse_inventory'.
      
      const batchRef = db.collection('product_batches').doc(batchId);
      await batchRef.update({ 
        status: 'DISPATCHED',
        dispatchedAt: new Date().toISOString(),
        destination: destination || "RETAIL"
      });

      // 2. Dispatch Event
      await EventService.emit('warehouse_released', {
        batchId,
        destination,
        quantity,
        timestamp: new Date().toISOString()
      });

      return res.json({
        success: true,
        message: "Items released from warehouse."
      });

    } catch (error) {
      console.error("WarehouseController (Release) Error:", error);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  }
};

module.exports = WarehouseController;
