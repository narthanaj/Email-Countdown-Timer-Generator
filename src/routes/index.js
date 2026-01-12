/**
 * Route Index
 * Aggregates all application routes
 */

const express = require('express');
const router = express.Router();

const timerRoutes = require('./timer.routes');
const previewRoutes = require('./preview.routes');
const healthRoutes = require('./health.routes');

// Mount routes
router.use('/timer', timerRoutes);
router.use('/preview', previewRoutes);
router.use('/health', healthRoutes);

module.exports = router;
