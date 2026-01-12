/**
 * GIF Generator Service
 * Core countdown timer image generation with optimizations
 */

const { createCanvas } = require('@napi-rs/canvas');
const GIFEncoder = require('gif-encoder-2');
const config = require('../config');
const { getTheme } = require('../utils/themes');
const { calculateTimeRemaining } = require('../utils/date-parser');
const logger = require('../utils/logger');

// Canvas dimensions from config
const WIDTH = config.gif.width;
const HEIGHT = config.gif.height;
const CARD_WIDTH = 100;
const CARD_HEIGHT = 90;
const CARD_SPACING = 15;
const CARD_RADIUS = 10;

/**
 * Draw a rounded rectangle path
 */
function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Draw a single countdown card
 */
function drawCard(ctx, x, y, value, label, colors) {
  // Card shadow
  ctx.fillStyle = colors.shadow;
  roundRect(ctx, x + 3, y + 3, CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS);
  ctx.fill();

  // Card background
  ctx.fillStyle = colors.cardBackground;
  roundRect(ctx, x, y, CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS);
  ctx.fill();

  // Card border
  ctx.strokeStyle = colors.accent;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS);
  ctx.stroke();

  // Center divider line (flip-clock style)
  ctx.strokeStyle = colors.shadow;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 5, y + CARD_HEIGHT / 2);
  ctx.lineTo(x + CARD_WIDTH - 5, y + CARD_HEIGHT / 2);
  ctx.stroke();

  // Value text
  ctx.fillStyle = colors.text;
  ctx.font = 'bold 42px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(value.toString().padStart(2, '0'), x + CARD_WIDTH / 2, y + CARD_HEIGHT / 2 - 5);

  // Label text
  ctx.fillStyle = colors.label;
  ctx.font = 'bold 11px Arial';
  ctx.fillText(label, x + CARD_WIDTH / 2, y + CARD_HEIGHT + 15);
}

/**
 * Draw countdown frame
 */
function drawFrame(ctx, timeRemaining, colors) {
  // Background
  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Calculate starting position to center cards
  const totalWidth = CARD_WIDTH * 4 + CARD_SPACING * 3;
  const startX = (WIDTH - totalWidth) / 2;
  const startY = 15;

  // Draw cards
  drawCard(ctx, startX, startY, timeRemaining.days, 'DAYS', colors);
  drawCard(ctx, startX + CARD_WIDTH + CARD_SPACING, startY, timeRemaining.hours, 'HOURS', colors);
  drawCard(ctx, startX + (CARD_WIDTH + CARD_SPACING) * 2, startY, timeRemaining.minutes, 'MINS', colors);
  drawCard(ctx, startX + (CARD_WIDTH + CARD_SPACING) * 3, startY, timeRemaining.seconds, 'SECS', colors);

  // Draw colons
  ctx.fillStyle = colors.accent;
  ctx.font = 'bold 36px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const colonY = startY + CARD_HEIGHT / 2 - 5;
  ctx.fillText(':', startX + CARD_WIDTH + CARD_SPACING / 2, colonY);
  ctx.fillText(':', startX + CARD_WIDTH * 2 + CARD_SPACING * 1.5, colonY);
  ctx.fillText(':', startX + CARD_WIDTH * 3 + CARD_SPACING * 2.5, colonY);
}

/**
 * Draw expired state
 */
function drawExpiredFrame(ctx, colors) {
  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const totalWidth = CARD_WIDTH * 4 + CARD_SPACING * 3;
  const startX = (WIDTH - totalWidth) / 2;
  const startY = 15;

  // Draw zero cards
  drawCard(ctx, startX, startY, 0, 'DAYS', colors);
  drawCard(ctx, startX + CARD_WIDTH + CARD_SPACING, startY, 0, 'HOURS', colors);
  drawCard(ctx, startX + (CARD_WIDTH + CARD_SPACING) * 2, startY, 0, 'MINS', colors);
  drawCard(ctx, startX + (CARD_WIDTH + CARD_SPACING) * 3, startY, 0, 'SECS', colors);

  // Overlay
  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Expired text
  ctx.fillStyle = colors.accent;
  ctx.font = 'bold 32px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TIME EXPIRED', WIDTH / 2, HEIGHT / 2);
}

/**
 * Generate animated countdown GIF
 * @param {Date} targetDate - Target date
 * @param {string} themeName - Theme name
 * @param {number} frameCount - Number of frames
 * @returns {Promise<Buffer>}
 */
async function generateCountdownGif(targetDate, themeName = 'dark', frameCount = config.gif.frameCount) {
  const startTime = Date.now();
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');
  const colors = getTheme(themeName);

  const encoder = new GIFEncoder(WIDTH, HEIGHT, 'neuquant', true);
  encoder.setDelay(config.gif.frameDelay);
  encoder.setRepeat(0); // Loop forever
  encoder.setQuality(config.gif.quality);
  encoder.start();

  const initialTime = calculateTimeRemaining(targetDate, 0);

  if (initialTime.expired) {
    drawExpiredFrame(ctx, colors);
    encoder.addFrame(ctx);
  } else {
    for (let i = 0; i < frameCount; i++) {
      const timeRemaining = calculateTimeRemaining(targetDate, i);

      if (timeRemaining.expired) {
        drawExpiredFrame(ctx, colors);
        encoder.addFrame(ctx);
        // Add a few more expired frames
        for (let j = 0; j < 5 && i + j < frameCount; j++) {
          encoder.addFrame(ctx);
        }
        break;
      }

      drawFrame(ctx, timeRemaining, colors);
      encoder.addFrame(ctx);
    }
  }

  encoder.finish();

  const buffer = encoder.out.getData();
  const duration = Date.now() - startTime;

  logger.debug('GIF generated', {
    theme: themeName,
    frames: frameCount,
    size: buffer.length,
    duration: `${duration}ms`
  });

  return buffer;
}

/**
 * Generate static PNG preview
 * @param {Date} targetDate - Target date
 * @param {string} themeName - Theme name
 * @returns {Promise<Buffer>}
 */
async function generatePreviewPng(targetDate, themeName = 'dark') {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');
  const colors = getTheme(themeName);

  const timeRemaining = calculateTimeRemaining(targetDate, 0);

  if (timeRemaining.expired) {
    drawExpiredFrame(ctx, colors);
  } else {
    drawFrame(ctx, timeRemaining, colors);
  }

  return canvas.toBuffer('image/png');
}

module.exports = {
  generateCountdownGif,
  generatePreviewPng,
  WIDTH,
  HEIGHT
};
