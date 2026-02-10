const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

// Import Database (ensure it initializes)
require('./firebase');

// Import Routes
const producerRoutes = require('./routes/producer.routes');
const transportRoutes = require('./routes/transport.routes');
const warehouseRoutes = require('./routes/warehouse.routes');
const dashboardRoutes = require('./routes/dashboard.routes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Allow frontend to connect
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Root Route
app.get('/', (req, res) => {
  res.send(' UrbanFlux Node.js Backend is Running 🚀');
});

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: "OK", timestamp: new Date() });
});

// API Routes
app.use('/api/producer', producerRoutes);
app.use('/api/transport', transportRoutes);
app.use('/api/warehouse', warehouseRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error("🔥 Global Error Handler:", err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

// Start Server
app.listen(PORT, () => {
  console.log(`\n---------------------------------------------------------`);
  console.log(`🚀 UrbanFlux Backend running on http://localhost:${PORT}`);
  console.log(`🔗 Frontend can connect to 'http://localhost:${PORT}/api/...'`);
  console.log(`🤖 AI Service linked to 'http://localhost:8000'`);
  console.log(`---------------------------------------------------------\n`);
});
