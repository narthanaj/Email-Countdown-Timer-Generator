/**
 * Lightweight Logger Utility
 * Provides structured logging with different levels
 */

const config = require('../config');

const LOG_LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3
};

const currentLevel = LOG_LEVELS[config.logging.level] ?? LOG_LEVELS.info;

/**
 * Format log message
 */
function formatMessage(level, message, meta = {}) {
  const timestamp = new Date().toISOString();

  if (config.logging.format === 'pretty') {
    const metaStr = Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : '';
    return `[${timestamp}] ${level.toUpperCase()}: ${message}${metaStr}`;
  }

  return JSON.stringify({
    timestamp,
    level,
    message,
    ...meta
  });
}

/**
 * Log at specified level
 */
function log(level, message, meta = {}) {
  if (LOG_LEVELS[level] <= currentLevel) {
    const formatted = formatMessage(level, message, meta);

    if (level === 'error') {
      console.error(formatted);
    } else if (level === 'warn') {
      console.warn(formatted);
    } else {
      console.log(formatted);
    }
  }
}

const logger = {
  error: (message, meta) => log('error', message, meta),
  warn: (message, meta) => log('warn', message, meta),
  info: (message, meta) => log('info', message, meta),
  debug: (message, meta) => log('debug', message, meta),

  /**
   * Create child logger with preset metadata
   */
  child: (defaultMeta) => ({
    error: (message, meta) => log('error', message, { ...defaultMeta, ...meta }),
    warn: (message, meta) => log('warn', message, { ...defaultMeta, ...meta }),
    info: (message, meta) => log('info', message, { ...defaultMeta, ...meta }),
    debug: (message, meta) => log('debug', message, { ...defaultMeta, ...meta })
  })
};

module.exports = logger;
