/**
 * Date Parser Utility
 * Handles parsing of various date formats with timezone support
 */

const moment = require('moment-timezone');

// Supported date formats
const DATE_FORMATS = [
  'YYYY-MM-DD HH:mm:ss',
  'YYYY-MM-DDTHH:mm:ss',
  'YYYY-MM-DD HH:mm',
  'YYYY-MM-DDTHH:mm',
  'YYYY-MM-DD',
  'MM/DD/YYYY HH:mm:ss',
  'DD-MM-YYYY HH:mm:ss'
];

/**
 * Parse datetime string with timezone
 * @param {string} dateStr - Date string (may be URL encoded)
 * @param {string} timezone - Timezone identifier
 * @returns {Date|null} - Parsed date or null if invalid
 */
function parseDateTime(dateStr, timezone = 'UTC') {
  if (!dateStr) {
    return null;
  }

  try {
    // Decode URL encoding
    const decoded = decodeURIComponent(dateStr);

    // Parse with moment-timezone
    const parsed = moment.tz(decoded, DATE_FORMATS, timezone);

    if (!parsed.isValid()) {
      return null;
    }

    return parsed.toDate();
  } catch (err) {
    return null;
  }
}

/**
 * Check if timezone is valid
 * @param {string} timezone - Timezone identifier
 * @returns {boolean}
 */
function isValidTimezone(timezone) {
  return timezone && moment.tz.zone(timezone) !== null;
}

/**
 * Calculate time remaining
 * @param {Date} targetDate - Target date
 * @param {number} offsetSeconds - Offset in seconds (for animation frames)
 * @returns {Object} - Time components
 */
function calculateTimeRemaining(targetDate, offsetSeconds = 0) {
  const now = new Date(Date.now() + offsetSeconds * 1000);
  const diff = targetDate.getTime() - now.getTime();

  if (diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalSeconds: 0,
      expired: true
    };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const hours = Math.floor(totalSeconds / 3600) % 24;
  const days = Math.floor(totalSeconds / 86400);

  return {
    days,
    hours,
    minutes,
    seconds,
    totalSeconds,
    expired: false
  };
}

/**
 * Get common timezones for UI
 */
function getCommonTimezones() {
  return [
    { id: 'UTC', name: 'UTC' },
    { id: 'America/New_York', name: 'America/New_York (EST/EDT)' },
    { id: 'America/Chicago', name: 'America/Chicago (CST/CDT)' },
    { id: 'America/Denver', name: 'America/Denver (MST/MDT)' },
    { id: 'America/Los_Angeles', name: 'America/Los_Angeles (PST/PDT)' },
    { id: 'Europe/London', name: 'Europe/London (GMT/BST)' },
    { id: 'Europe/Paris', name: 'Europe/Paris (CET/CEST)' },
    { id: 'Europe/Berlin', name: 'Europe/Berlin (CET/CEST)' },
    { id: 'Asia/Tokyo', name: 'Asia/Tokyo (JST)' },
    { id: 'Asia/Shanghai', name: 'Asia/Shanghai (CST)' },
    { id: 'Asia/Kolkata', name: 'Asia/Kolkata (IST)' },
    { id: 'Asia/Dubai', name: 'Asia/Dubai (GST)' },
    { id: 'Australia/Sydney', name: 'Australia/Sydney (AEST/AEDT)' },
    { id: 'Pacific/Auckland', name: 'Pacific/Auckland (NZST/NZDT)' }
  ];
}

module.exports = {
  parseDateTime,
  isValidTimezone,
  calculateTimeRemaining,
  getCommonTimezones,
  DATE_FORMATS
};
