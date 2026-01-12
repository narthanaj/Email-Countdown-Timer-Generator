/**
 * Application Entry Point
 * Starts the server with graceful shutdown handling
 */

const app = require('./app');
const config = require('./config');
const logger = require('./utils/logger');
const { timerCache } = require('./services/cache.service');
const { stopRateLimiter } = require('./middleware/rate-limiter');

// Start server
const server = app.listen(config.port, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║     📧  Email Countdown Timer Generator                        ║
║                                                               ║
║     🚀  Server running on http://localhost:${config.port.toString().padEnd(5)}              ║
║     🌍  Environment: ${config.nodeEnv.padEnd(12)}                          ║
║                                                               ║
╠═══════════════════════════════════════════════════════════════╣
║                                                               ║
║     Endpoints:                                                ║
║     • GET /                    → Web UI & Generator           ║
║     • GET /timer/:date/:theme  → Generate GIF Timer           ║
║     • GET /preview/:date/:theme → Generate PNG Preview        ║
║     • GET /health              → Health Check                 ║
║     • GET /health/status       → Detailed Status              ║
║                                                               ║
╠═══════════════════════════════════════════════════════════════╣
║                                                               ║
║     Example:                                                  ║
║     /timer/2026-02-07%2011:00:00/dark/UTC                     ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
  `);

  logger.info('Server started', {
    port: config.port,
    env: config.nodeEnv
  });
});

// Graceful shutdown
function shutdown(signal) {
  logger.info(`${signal} received, shutting down gracefully...`);

  server.close((err) => {
    if (err) {
      logger.error('Error during shutdown', { error: err.message });
      process.exit(1);
    }

    // Cleanup
    timerCache.destroy();
    stopRateLimiter();

    logger.info('Server closed successfully');
    process.exit(0);
  });

  // Force close after 10 seconds
  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
}

// Handle shutdown signals
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception', {
    error: err.message,
    stack: err.stack
  });
  shutdown('uncaughtException');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled rejection', {
    reason: reason?.message || reason,
    stack: reason?.stack
  });
});

module.exports = server;
