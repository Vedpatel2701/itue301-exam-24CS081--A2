// server.js
// SwiftParcel Backend — Express entry point (Tasks 3, 4, 5)

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

// Register event listeners once at server startup (Task 5)
require('./listeners/notificationListener');

const app = express();

// Connect to MongoDB
connectDB();

// Core Middleware Pipeline: cors -> requestLogger -> express.json -> routers -> 404 -> errorHandler
app.use(
  cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
    exposedHeaders: ['X-Cache'],
  })
);
app.use(requestLogger);
app.use(express.json());

// Versioned REST API Routes (/api/v1/)
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'SwiftParcel API is running' });
});

// 404 & Global Error Handlers (registered last)
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`SwiftParcel API running on http://localhost:${PORT}`);
});
