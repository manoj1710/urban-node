const { db } = require('../firebase');
const AiService = require('../services/ai.service');

const DashboardController = {
  async getOverview(req, res) {
    try {
      // Aggregate data from different collections
      
      // 1. Batches Count
      const batchesSnap = await db.collection('product_batches').count().get();
      const totalBatches = batchesSnap.data().count;

      // 2. Active Routes
      const routesSnap = await db.collection('transport_routes').where('status', '==', 'CONFIRMED').count().get();
      const activeRoutes = routesSnap.data().count;

      // 3. AI Health
      const aiHealth = await AiService.checkHealth();

      res.json({
        metrics: {
          total_batches: totalBatches,
          active_routes: activeRoutes,
        },
        ai_status: aiHealth.status || "active",
        last_updated: new Date().toISOString()
      });

    } catch (error) {
       console.error("DashboardController Error:", error);
       res.status(500).json({ error: "Internal Server Error" });
    }
  },

  async getLiveAlerts(req, res) {
    try {
       const snapshot = await db.collection('alerts')
         .orderBy('timestamp', 'desc')
         .limit(10)
         .get();
       
       const alerts = [];
       snapshot.forEach(doc => alerts.push({id: doc.id, ...doc.data()}));
       res.json(alerts);
    } catch (error) {
       // Alerts collection might not exist yet, return empty
       res.json([]);
    }
  },

  async getShipmentTrends(req, res) {
    // Mock data or simple aggregation
    res.json({
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      data: [12, 19, 3, 5, 2]
    });
  },

  async getSystemStatus(req, res) {
    const aiStatus = await AiService.checkHealth();
    res.json({
      backend: "online",
      database: "connected",
      ai_engine: aiStatus
    });
  }
};

module.exports = DashboardController;
