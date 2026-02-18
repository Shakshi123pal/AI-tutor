/**
 * Express Application Setup
 */

const express = require('express');
const path = require('path');
const tutorRoutes = require('./routes/tutor');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend + public folder
app.use(express.static(path.join(__dirname, '../public')));

// ✅ Serve images folder properly
app.use('/images', express.static(path.join(__dirname, '../public/images')));

// ✅ Serve audio from src/audio
app.use('/audio', express.static(path.join(__dirname, 'audio')));

// Logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/tutor', tutorRoutes);

// Health
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: Date.now(),
    uptime: process.uptime()
  });
});

// 404
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    code: 'NOT_FOUND'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    code: 'SERVER_ERROR'
  });
});

module.exports = app;
