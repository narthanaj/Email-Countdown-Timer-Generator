/**
 * Timer Routes
 * Routes for countdown timer generation
 */

const express = require('express');
const router = express.Router();
const timerController = require('../controllers/timer.controller');
const { validateTimerParams, sanitizeDatetime } = require('../middleware/validator');
const { asyncHandler } = require('../middleware/error-handler');

/**
 * @route GET /timer/:datetime/:theme?/:timezone?
 * @desc Generate animated GIF countdown timer
 * @param datetime - Target date (URL encoded)
 * @param theme - Color theme (optional, default: dark)
 * @param timezone - Timezone (optional, default: UTC)
 */
router.get(
  '/:datetime/:theme?/:timezone?',
  sanitizeDatetime,
  validateTimerParams,
  asyncHandler(timerController.getTimerGif)
);

module.exports = router;
