/**
 * Server Entry Point
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

console.log("Loaded GROQ KEY:", process.env.GROQ_API_KEY);

const app = require('./app');

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || 'localhost';

const server = app.listen(PORT, HOST, () => {
  console.log(`\n✓ AI Tutor Server running at http://${HOST}:${PORT}`);
  console.log(`✓ Health check: http://${HOST}:${PORT}/health`);
  console.log(`✓ API documentation: http://${HOST}:${PORT}/\n`);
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
