/**
 * Application Configuration
 * Centralized configuration management with environment variable support
 */

const config = {
  // Server
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',

  // Cache
  cache: {
    ttl: parseInt(process.env.CACHE_TTL, 10) || 60 * 1000, // 1 minute
    maxSize: parseInt(process.env.CACHE_MAX_SIZE, 10) || 100,
    checkPeriod: parseInt(process.env.CACHE_CHECK_PERIOD, 10) || 120 * 1000 // 2 minutes
  },

  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 60 * 1000, // 1 minute
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100
  },

  // GIF Generation
  gif: {
    width: parseInt(process.env.GIF_WIDTH, 10) || 480,
    height: parseInt(process.env.GIF_HEIGHT, 10) || 140,
    frameCount: parseInt(process.env.GIF_FRAME_COUNT, 10) || 90,
    quality: parseInt(process.env.GIF_QUALITY, 10) || 10, // 1-30, lower is better
    frameDelay: parseInt(process.env.GIF_FRAME_DELAY, 10) || 1000 // ms per frame
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.LOG_FORMAT || 'json' // 'json' or 'pretty'
  },

  // CORS
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'OPTIONS']
  }
};

// Validation
function validateConfig() {
  const errors = [];

  if (config.port < 1 || config.port > 65535) {
    errors.push('PORT must be between 1 and 65535');
  }

  if (config.gif.quality < 1 || config.gif.quality > 30) {
    errors.push('GIF_QUALITY must be between 1 and 30');
  }

  if (errors.length > 0) {
    throw new Error(`Configuration validation failed:\n${errors.join('\n')}`);
  }
}

validateConfig();

module.exports = config;
