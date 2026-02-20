/**
 * Express Application Setup
 */

const express = require('express');
const path = require('path');
const fs = require('fs');
const tutorRoutes = require('./routes/tutor');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend + public folder
app.use(express.static(path.join(__dirname, '../public')));

// Ensure public images and audio directories exist at project root
const IMAGES_DIR = path.join(__dirname, '../public/images');
const AUDIO_DIR = path.join(__dirname, '../audio');

try {
  fs.mkdirSync(IMAGES_DIR, { recursive: true });
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
} catch (err) {
  console.error('Error ensuring static directories exist:', err);
}

// Serve images and audio from project-root locations
app.use('/images', express.static(IMAGES_DIR));
app.use('/audio', express.static(AUDIO_DIR));

// Logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/tutor', tutorRoutes);

// Health
app.get('/health', (req, res) => {
  // Minimal health response for deployment checks
  res.json({ status: 'OK' });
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
