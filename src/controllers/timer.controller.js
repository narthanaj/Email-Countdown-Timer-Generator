/**
 * Timer Controller
 * Handles countdown timer generation requests
 */

const { generateCountdownGif, generatePreviewPng } = require('../services/generator.service');
const { timerCache, generateTimerCacheKey } = require('../services/cache.service');
const { parseDateTime } = require('../utils/date-parser');
const { ValidationError } = require('../middleware/error-handler');
const logger = require('../utils/logger');

/**
 * Generate animated GIF countdown timer
 */
async function getTimerGif(req, res) {
  const { datetime, theme, timezone } = req.params;

  // Parse target date
  const targetDate = parseDateTime(datetime, timezone);

  if (!targetDate) {
    throw new ValidationError('Invalid datetime format', {
      datetime: 'Could not parse datetime. Use format: YYYY-MM-DD HH:mm:ss',
      provided: datetime
    });
  }

  // Check cache
  const cacheKey = generateTimerCacheKey(targetDate, theme, 'gif');
  let gifBuffer = timerCache.get(cacheKey);

  if (!gifBuffer) {
    // Generate new GIF
    gifBuffer = await generateCountdownGif(targetDate, theme);
    timerCache.set(cacheKey, gifBuffer);

    logger.debug('Generated new timer GIF', {
      theme,
      timezone,
      cached: false
    });
  } else {
    logger.debug('Served cached timer GIF', {
      theme,
      timezone,
      cached: true
    });
  }

  // Set response headers
  res.set({
    'Content-Type': 'image/gif',
    'Content-Length': gifBuffer.length,
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0',
    'X-Content-Type-Options': 'nosniff'
  });

  res.send(gifBuffer);
}

/**
 * Generate static PNG preview
 */
async function getPreviewPng(req, res) {
  const { datetime, theme, timezone } = req.params;

  // Parse target date
  const targetDate = parseDateTime(datetime, timezone);

  if (!targetDate) {
    throw new ValidationError('Invalid datetime format', {
      datetime: 'Could not parse datetime. Use format: YYYY-MM-DD HH:mm:ss'
    });
  }

  // Check cache
  const cacheKey = generateTimerCacheKey(targetDate, theme, 'png');
  let pngBuffer = timerCache.get(cacheKey);

  if (!pngBuffer) {
    pngBuffer = await generatePreviewPng(targetDate, theme);
    timerCache.set(cacheKey, pngBuffer);
  }

  res.set({
    'Content-Type': 'image/png',
    'Content-Length': pngBuffer.length,
    'Cache-Control': 'public, max-age=60',
    'X-Content-Type-Options': 'nosniff'
  });

  res.send(pngBuffer);
}

module.exports = {
  getTimerGif,
  getPreviewPng
};
