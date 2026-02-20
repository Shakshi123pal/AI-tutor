/**
 * Server Entry Point
 */

// Load .env only in non-production (local) environments
if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
}

const app = require('./app');

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`\n✓ AI Tutor Server running on port ${PORT}`);
  console.log(`✓ Health check available at /health`);
  console.log(`✓ API documentation root available at /`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\nServer shutting down...');
  server.close(() => {
    process.exit(0);
  });
});
