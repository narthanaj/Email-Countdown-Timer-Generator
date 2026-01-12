/**
 * Preview Routes
 * Routes for static preview generation
 */

const express = require('express');
const router = express.Router();
const timerController = require('../controllers/timer.controller');
const { validateTimerParams, sanitizeDatetime } = require('../middleware/validator');
const { asyncHandler } = require('../middleware/error-handler');

/**
 * @route GET /preview/:datetime/:theme?/:timezone?
 * @desc Generate static PNG preview
 * @param datetime - Target date (URL encoded)
 * @param theme - Color theme (optional, default: dark)
 * @param timezone - Timezone (optional, default: UTC)
 */
router.get(
  '/:datetime/:theme?/:timezone?',
  sanitizeDatetime,
  validateTimerParams,
  asyncHandler(timerController.getPreviewPng)
);

module.exports = router;
