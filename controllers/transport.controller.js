const { db } = require('../firebase');
const AiService = require('../services/ai.service');
const EventService = require('../services/event.service');

const TransportController = {
  /**
   * Get pickup queue sorted by AI priority
   */
  async getPickupQueue(req, res) {
    try {
      // 1. Fetch batches with status CREATED
      const snapshot = await db.collection('product_batches')
        .where('status', '==', 'CREATED')
        .get();

      if (snapshot.empty) {
        return res.json([]);
      }

      const batches = [];
      snapshot.forEach(doc => {
        batches.push({ id: doc.id, ...doc.data() });
      });

      // 2. Enrich with AI Priority Score
      // In a real app, we might batch these calls or do them in parallel.
      // For simplicity/hackathon, we iterate relevant items.
      const enrichedBatches = await Promise.all(batches.map(async (batch) => {
        const aiResult = await AiService.getPriorityScore(batch);
        return {
          ...batch,
          priorityScore: aiResult.priority_score || 0,
          aiConfidence: aiResult.confidence || 0,
          aiReasoning: aiResult.reasoning || "No reasoning available"
        };
      }));

      // 3. Sort by Priority Score (Descending)
      enrichedBatches.sort((a, b) => b.priorityScore - a.priorityScore);

      return res.json(enrichedBatches);

    } catch (error) {
      console.error("TransportController (Queue) Error:", error);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  },

  /**
   * Confirm a route
   */
  async confirmRoute(req, res) {
    try {
      const { routeId, batchIds, driverId, vehicleId, estimatedTime } = req.body;

      if (!batchIds || !Array.isArray(batchIds) || batchIds.length === 0) {
        return res.status(400).json({ error: "No batches selected for route." });
      }

      const routeData = {
        driverId: driverId || "UNASSIGNED",
        vehicleId: vehicleId || "UNASSIGNED",
        batchIds,
        estimatedTime,
        status: "CONFIRMED",
        createdAt: new Date().toISOString()
      };

      // 1. Save Route
      const routeRef = await db.collection('transport_routes').add(routeData);

      // 2. Update Batches Status to 'IN_TRANSIT' or 'PICKED_UP'
      const batchUpdatePromises = batchIds.map(batchId => 
        db.collection('product_batches').doc(batchId).update({ status: 'IN_TRANSIT', routeId: routeRef.id })
      );
      await Promise.all(batchUpdatePromises);

      // 3. Push Event
      await EventService.emit('route_confirmed', {
        routeId: routeRef.id,
        ...routeData
      });

      return res.json({
        success: true,
        message: "Route confirmed successfully.",
        routeId: routeRef.id
      });

    } catch (error) {
      console.error("TransportController (Confirm) Error:", error);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  }
};

module.exports = TransportController;
