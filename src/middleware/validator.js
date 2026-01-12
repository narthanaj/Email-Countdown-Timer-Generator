/**
 * Input Validation Middleware
 * Validates request parameters for timer endpoints
 */

const { ValidationError } = require('./error-handler');
const { isValidTimezone } = require('../utils/date-parser');
const { isValidTheme, getThemeNames } = require('../utils/themes');

/**
 * Validate timer parameters
 */
function validateTimerParams(req, res, next) {
  const { datetime, theme, timezone } = req.params;
  const errors = {};

  // Validate datetime
  if (!datetime) {
    errors.datetime = 'Datetime is required';
  } else {
    // Check if it's a valid format (basic check)
    const decoded = decodeURIComponent(datetime);
    if (!/^\d{4}-\d{2}-\d{2}/.test(decoded)) {
      errors.datetime = 'Invalid datetime format. Use YYYY-MM-DD HH:mm:ss';
    }
  }

  // Validate theme (optional, defaults to dark)
  if (theme && !isValidTheme(theme)) {
    errors.theme = `Invalid theme. Available themes: ${getThemeNames().join(', ')}`;
  }

  // Validate timezone (optional, defaults to UTC)
  if (timezone && !isValidTimezone(timezone)) {
    errors.timezone = 'Invalid timezone. Use IANA timezone format (e.g., UTC, America/New_York)';
  }

  if (Object.keys(errors).length > 0) {
    return next(new ValidationError('Invalid parameters', errors));
  }

  // Set defaults
  req.params.theme = theme || 'dark';
  req.params.timezone = timezone || 'UTC';

  next();
}

/**
 * Sanitize datetime parameter
 */
function sanitizeDatetime(req, res, next) {
  if (req.params.datetime) {
    // Decode and re-encode to normalize
    try {
      req.params.datetime = decodeURIComponent(req.params.datetime);
    } catch (e) {
      return next(new ValidationError('Invalid datetime encoding'));
    }
  }
  next();
}

module.exports = {
  validateTimerParams,
  sanitizeDatetime
};
