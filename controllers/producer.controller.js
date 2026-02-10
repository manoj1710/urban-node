const { db } = require('../firebase');
const EventService = require('../services/event.service');

const ProducerController = {
  /**
   * Create a new product batch
   */
  async createBatch(req, res) {
    try {
      const { 
        productName, 
        quantity, 
        harvestDate, 
        farmerId, 
        location 
      } = req.body;

      // Basic Validation
      if (!productName || !quantity || !harvestDate) {
        return res.status(400).json({ error: "Missing required fields." });
      }

      const batchData = {
        productName,
        quantity: Number(quantity),
        harvestDate,
        farmerId: farmerId || "UNKNOWN_FARMER",
        location: location || "UNKNOWN_LOCATION",
        status: "CREATED",
        createdAt: new Date().toISOString()
      };

      // Save to Firestore
      const docRef = await db.collection('product_batches').add(batchData);
      const newBatchId = docRef.id;

      // Enrich response
      const responseData = { id: newBatchId, ...batchData };

      // Push Realtime Event
      await EventService.emit('batch_created', responseData);

      return res.status(201).json({
        success: true,
        message: "Batch created successfully.",
        data: responseData
      });

    } catch (error) {
      console.error("ProducerController Error:", error);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  }
};

module.exports = ProducerController;
