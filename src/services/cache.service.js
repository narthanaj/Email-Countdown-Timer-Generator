/**
 * LRU Cache Service
 * Provides efficient caching with automatic expiration and size limits
 */

const config = require('../config');
const logger = require('../utils/logger');

class LRUCache {
  constructor(options = {}) {
    this.maxSize = options.maxSize || config.cache.maxSize;
    this.ttl = options.ttl || config.cache.ttl;
    this.checkPeriod = options.checkPeriod || config.cache.checkPeriod;

    this.cache = new Map();
    this.stats = {
      hits: 0,
      misses: 0,
      evictions: 0
    };

    // Start cleanup interval
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, this.checkPeriod);

    // Allow garbage collection of the interval
    if (this.cleanupInterval.unref) {
      this.cleanupInterval.unref();
    }
  }

  /**
   * Get item from cache
   * @param {string} key
   * @returns {*} Cached value or undefined
   */
  get(key) {
    const item = this.cache.get(key);

    if (!item) {
      this.stats.misses++;
      return undefined;
    }

    // Check expiration
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      this.stats.misses++;
      return undefined;
    }

    // Move to end (most recently used)
    this.cache.delete(key);
    this.cache.set(key, item);

    this.stats.hits++;
    return item.value;
  }

  /**
   * Set item in cache
   * @param {string} key
   * @param {*} value
   * @param {number} ttl - Optional custom TTL in ms
   */
  set(key, value, ttl = this.ttl) {
    // Remove if exists (to update position)
    if (this.cache.has(key)) {
      this.cache.delete(key);
    }

    // Evict oldest if at capacity
    while (this.cache.size >= this.maxSize) {
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
      this.stats.evictions++;
    }

    this.cache.set(key, {
      value,
      expiry: Date.now() + ttl,
      created: Date.now()
    });
  }

  /**
   * Check if key exists and is valid
   * @param {string} key
   * @returns {boolean}
   */
  has(key) {
    const item = this.cache.get(key);
    if (!item) return false;
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return false;
    }
    return true;
  }

  /**
   * Delete item from cache
   * @param {string} key
   * @returns {boolean}
   */
  delete(key) {
    return this.cache.delete(key);
  }

  /**
   * Clear all items
   */
  clear() {
    this.cache.clear();
  }

  /**
   * Get current cache size
   * @returns {number}
   */
  get size() {
    return this.cache.size;
  }

  /**
   * Clean up expired items
   */
  cleanup() {
    const now = Date.now();
    let cleaned = 0;

    for (const [key, item] of this.cache.entries()) {
      if (now > item.expiry) {
        this.cache.delete(key);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      logger.debug('Cache cleanup completed', { cleaned, remaining: this.cache.size });
    }
  }

  /**
   * Get cache statistics
   * @returns {Object}
   */
  getStats() {
    const total = this.stats.hits + this.stats.misses;
    return {
      ...this.stats,
      size: this.cache.size,
      maxSize: this.maxSize,
      hitRate: total > 0 ? (this.stats.hits / total * 100).toFixed(2) + '%' : '0%'
    };
  }

  /**
   * Stop cleanup interval
   */
  destroy() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
  }
}

// Create singleton instance for timer GIFs
const timerCache = new LRUCache();

/**
 * Generate cache key for timer
 * @param {Date} targetDate
 * @param {string} theme
 * @param {string} type - 'gif' or 'png'
 * @returns {string}
 */
function generateTimerCacheKey(targetDate, theme, type = 'gif') {
  // Round to nearest minute for cache efficiency
  const roundedMinute = Math.floor(Date.now() / 60000);
  return `timer:${type}:${targetDate.getTime()}:${theme}:${roundedMinute}`;
}

module.exports = {
  LRUCache,
  timerCache,
  generateTimerCacheKey
};
