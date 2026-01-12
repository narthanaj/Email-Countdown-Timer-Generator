/**
 * Health Routes
 * Routes for health checks and monitoring
 */

const express = require('express');
const router = express.Router();
const healthController = require('../controllers/health.controller');

/**
 * @route GET /health
 * @desc Basic health check
 */
router.get('/', healthController.healthCheck);

/**
 * @route GET /health/status
 * @desc Detailed status with metrics
 */
router.get('/status', healthController.detailedStatus);

module.exports = router;
