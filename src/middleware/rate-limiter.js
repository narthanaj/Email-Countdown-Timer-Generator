/**
 * Rate Limiter Middleware
 * Simple in-memory rate limiting for API protection
 */

const config = require('../config');
const logger = require('../utils/logger');

// Store request counts per IP
const requestCounts = new Map();

// Cleanup interval
let cleanupInterval;

/**
 * Initialize rate limiter
 */
function initRateLimiter() {
  // Clean up old entries every minute
  cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [key, data] of requestCounts.entries()) {
      if (now - data.windowStart > config.rateLimit.windowMs) {
        requestCounts.delete(key);
      }
    }
  }, 60000);

  if (cleanupInterval.unref) {
    cleanupInterval.unref();
  }
}

/**
 * Stop rate limiter
 */
function stopRateLimiter() {
  if (cleanupInterval) {
    clearInterval(cleanupInterval);
  }
}

/**
 * Get client identifier (IP address)
 */
function getClientId(req) {
  return req.ip ||
    req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.socket?.remoteAddress ||
    'unknown';
}

/**
 * Rate limiter middleware
 */
function rateLimiter(req, res, next) {
  const clientId = getClientId(req);
  const now = Date.now();

  let clientData = requestCounts.get(clientId);

  // Initialize or reset window
  if (!clientData || now - clientData.windowStart > config.rateLimit.windowMs) {
    clientData = {
      count: 0,
      windowStart: now
    };
  }

  clientData.count++;
  requestCounts.set(clientId, clientData);

  // Set rate limit headers
  const remaining = Math.max(0, config.rateLimit.maxRequests - clientData.count);
  const resetTime = Math.ceil((clientData.windowStart + config.rateLimit.windowMs) / 1000);

  res.set({
    'X-RateLimit-Limit': config.rateLimit.maxRequests,
    'X-RateLimit-Remaining': remaining,
    'X-RateLimit-Reset': resetTime
  });

  // Check if over limit
  if (clientData.count > config.rateLimit.maxRequests) {
    logger.warn('Rate limit exceeded', { clientId, count: clientData.count });

    res.set('Retry-After', Math.ceil(config.rateLimit.windowMs / 1000));

    return res.status(429).json({
      error: {
        message: 'Too many requests. Please try again later.',
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfter: Math.ceil((clientData.windowStart + config.rateLimit.windowMs - now) / 1000)
      }
    });
  }

  next();
}

/**
 * Rate limiter for specific routes (stricter)
 */
function strictRateLimiter(maxRequests, windowMs) {
  const strictCounts = new Map();

  return (req, res, next) => {
    const clientId = getClientId(req);
    const now = Date.now();

    let clientData = strictCounts.get(clientId);

    if (!clientData || now - clientData.windowStart > windowMs) {
      clientData = { count: 0, windowStart: now };
    }

    clientData.count++;
    strictCounts.set(clientId, clientData);

    if (clientData.count > maxRequests) {
      return res.status(429).json({
        error: {
          message: 'Rate limit exceeded for this endpoint',
          code: 'RATE_LIMIT_EXCEEDED'
        }
      });
    }

    next();
  };
}

// Initialize on module load
initRateLimiter();

module.exports = {
  rateLimiter,
  strictRateLimiter,
  initRateLimiter,
  stopRateLimiter,
  getClientId
};
