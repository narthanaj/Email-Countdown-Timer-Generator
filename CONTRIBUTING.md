# Contributing to Email Countdown Timer Generator

Thank you for your interest in contributing! This document provides guidelines for contributing to this project.

## Getting Started

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/Email-Countdown-Timer-Generator.git
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Create a branch for your feature:
   ```bash
   git checkout -b feature/your-feature-name
   ```

## Development

### Running Locally

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

### Project Architecture

```
src/
├── index.js              # Entry point, server startup
├── app.js                # Express app configuration
├── config/
│   └── index.js          # Centralized configuration
├── routes/
│   ├── index.js          # Route aggregator
│   ├── timer.routes.js   # Timer generation routes
│   ├── preview.routes.js # Preview routes
│   └── health.routes.js  # Health check routes
├── controllers/
│   ├── timer.controller.js    # Timer request handling
│   └── health.controller.js   # Health check handling
├── services/
│   ├── generator.service.js   # GIF/PNG generation
│   └── cache.service.js       # LRU cache implementation
├── middleware/
│   ├── error-handler.js  # Error handling
│   ├── validator.js      # Input validation
│   └── rate-limiter.js   # Rate limiting
├── utils/
│   ├── date-parser.js    # Date parsing utilities
│   ├── logger.js         # Logging utility
│   └── themes.js         # Theme definitions
└── views/
    └── index.html        # Web UI template
```

### Key Design Principles

1. **Separation of Concerns**: Each layer has a specific responsibility
2. **Configuration Management**: All config via environment variables
3. **Error Handling**: Centralized error handling middleware
4. **Caching**: LRU cache with TTL for performance
5. **Rate Limiting**: Protection against abuse

## Making Changes

### Adding a New Theme

1. Open `src/utils/themes.js`
2. Add your theme to the `THEMES` object:
   ```javascript
   yourTheme: {
     name: 'Your Theme',
     background: '#hexcolor',
     cardBackground: '#hexcolor',
     text: '#hexcolor',
     label: '#hexcolor',
     accent: '#hexcolor',
     shadow: 'rgba(0, 0, 0, 0.5)'
   }
   ```

### Adding a New Endpoint

1. Create route file in `src/routes/`
2. Create controller in `src/controllers/`
3. Register route in `src/routes/index.js`

### Modifying GIF Generation

- Canvas rendering logic: `src/services/generator.service.js`
- Time calculations: `src/utils/date-parser.js`

## Code Style

- Use 2 spaces for indentation
- Use single quotes for strings
- Add JSDoc comments for functions
- Keep functions small and focused
- Use async/await for asynchronous code

## Testing

```bash
# Run tests
npm test

# Test specific endpoint
curl http://localhost:3000/health
curl "http://localhost:3000/timer/2026-02-07%2011:00:00/dark/UTC" --output test.gif
```

## Commit Messages

Use clear, descriptive commit messages:

```
feat: add purple theme option
fix: timezone parsing for DST transitions
docs: update README with Docker instructions
refactor: extract cache logic to service
```

## Pull Request Process

1. Update the README.md if needed
2. Ensure your code works locally
3. Test all themes and endpoints
4. Create a Pull Request with a clear description
5. Link any related issues

## Reporting Bugs

When reporting bugs, please include:

- Node.js version (`node --version`)
- Operating system
- Steps to reproduce
- Expected vs actual behavior
- Error messages and logs

## Feature Requests

Feature requests are welcome! Please open an issue describing:

- The problem you're trying to solve
- Your proposed solution
- Any alternatives you've considered

## Environment Variables

See `.env.example` for all configuration options:

```bash
cp .env.example .env
# Edit .env with your settings
```

## Docker Development

```bash
# Build image
docker build -t countdown-timer .

# Run with custom port
docker run -p 8080:3000 -e PORT=3000 countdown-timer

# Docker Compose
docker-compose up -d
```

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
