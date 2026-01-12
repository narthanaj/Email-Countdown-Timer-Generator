/**
 * Health Controller
 * Handles health check and status endpoints
 */

const { timerCache } = require('../services/cache.service');
const config = require('../config');

/**
 * Basic health check
 */
function healthCheck(req, res) {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
}

/**
 * Detailed status (for monitoring)
 */
function detailedStatus(req, res) {
  const cacheStats = timerCache.getStats();

  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: {
      used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + 'MB',
      total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + 'MB'
    },
    cache: cacheStats,
    config: {
      nodeEnv: config.nodeEnv,
      port: config.port
    }
  });
}

module.exports = {
  healthCheck,
  detailedStatus
};
