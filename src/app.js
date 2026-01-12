/**
 * Express Application Setup
 * Configures middleware, routes, and error handling
 */

const express = require('express');
const path = require('path');
const fs = require('fs');
const config = require('./config');
const routes = require('./routes');
const { rateLimiter } = require('./middleware/rate-limiter');
const { notFoundHandler, errorHandler } = require('./middleware/error-handler');
const { getThemesForUI } = require('./utils/themes');
const { getCommonTimezones } = require('./utils/date-parser');
const logger = require('./utils/logger');

const app = express();

// Trust proxy (for rate limiting behind reverse proxy)
app.set('trust proxy', 1);

// Security headers
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'X-XSS-Protection': '1; mode=block'
  });
  next();
});

// Request logging
app.use((req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info('Request', {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`
    });
  });

  next();
});

// CORS
app.use((req, res, next) => {
  res.set({
    'Access-Control-Allow-Origin': config.cors.origin,
    'Access-Control-Allow-Methods': config.cors.methods.join(', ')
  });

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

// Rate limiting
app.use(rateLimiter);

// Parse JSON (for potential future POST endpoints)
app.use(express.json({ limit: '10kb' }));

// Serve home page with dynamic content
app.get('/', (req, res) => {
  const htmlPath = path.join(__dirname, 'views', 'index.html');

  fs.readFile(htmlPath, 'utf8', (err, html) => {
    if (err) {
      logger.error('Failed to read index.html', { error: err.message });
      return res.status(500).send('Internal Server Error');
    }

    // Generate theme cards
    const themes = getThemesForUI();
    const defaultDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const previewDate = encodeURIComponent(defaultDate.toISOString().slice(0, 19).replace('T', ' '));

    const themeCards = themes.map(theme => `
      <div class="theme-card" data-theme="${theme.id}">
        <img src="/preview/${previewDate}/${theme.id}/UTC" alt="${theme.name} theme">
        <span>${theme.name}</span>
      </div>
    `).join('');

    // Generate timezone options
    const timezones = getCommonTimezones();
    const timezoneOptions = timezones.map(tz =>
      `<option value="${tz.id}">${tz.name}</option>`
    ).join('');

    // Replace placeholders
    const finalHtml = html
      .replace('{{THEMES}}', themeCards)
      .replace('{{TIMEZONES}}', timezoneOptions);

    res.set('Content-Type', 'text/html');
    res.send(finalHtml);
  });
});

// API routes
app.use(routes);

// 404 handler
app.use(notFoundHandler);

// Error handler
app.use(errorHandler);

module.exports = app;
