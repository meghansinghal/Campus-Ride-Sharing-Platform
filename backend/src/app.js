// src/app.js - Express app configuration
const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import ALL routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const rideRoutes = require('./routes/rideRoutes');
const bookingRoutes = require('./routes/bookingRoutes'); // ✅ ADDED BOOKING ROUTES IMPORT

const app = express();

// ✅ Middleware
app.use(express.json());

// ✅ Enable CORS for frontend connection (Your good version)
app.use(
  cors({
    origin: "http://localhost:3000", // your frontend URL
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"], // Added PATCH
    credentials: true,
  })
);

// ✅ Health check endpoint (Your good version)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Campus Ride Share API is running',
    timestamp: new Date().toISOString(),
  });
});

// ✅ Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/rides', rideRoutes);
app.use('/api/bookings', bookingRoutes); // ✅ ADDED BOOKING ROUTES USAGE

// ✅ 404 handler (Your good version)
app.use((req, res, next) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.originalUrl,
    method: req.method,
  });
});

// ✅ Error handler (Your good version)
app.use((error, req, res, next) => {
  console.error('Server error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;