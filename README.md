# Email Countdown Timer Generator

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org)
[![GitHub Stars](https://img.shields.io/github/stars/narthanaj/Email-Countdown-Timer-Generator?style=social)](https://github.com/narthanaj/Email-Countdown-Timer-Generator)

Generate animated GIF countdown timers for email marketing campaigns. Works like MailerLite, Mailchimp, and other email marketing platforms.

## Features

- **Server-generated animated GIFs** - Works in all email clients
- **Real-time countdown** - Fresh GIF generated on every email open
- **7 Themes** - Dark, Light, Red, Blue, Green, Purple, Orange
- **Timezone support** - Any valid IANA timezone
- **Web UI** - Built-in generator interface
- **Production ready** - Rate limiting, caching, logging
- **Docker ready** - Easy deployment with Docker

## How It Works

```
┌─────────────────────────────────────────────────────────────┐
│  1. Embed image URL in your email                           │
│     <img src="https://your-server/timer/2026-02-07/dark">   │
│                                                             │
│  2. User opens email → Browser requests image               │
│                                                             │
│  3. Server calculates: TARGET - NOW = remaining time        │
│                                                             │
│  4. Server generates 90-frame animated GIF                  │
│                                                             │
│  5. GIF loops forever, appears "live"                       │
│                                                             │
│  6. User reopens email → New request → Fresh countdown      │
└─────────────────────────────────────────────────────────────┘
```

## Quick Start

### Using npm

```bash
# Clone the repository
git clone https://github.com/narthanaj/Email-Countdown-Timer-Generator.git
cd Email-Countdown-Timer-Generator

# Install dependencies
npm install

# Start the server
npm start

# Development mode (with auto-reload)
npm run dev
```

### Using Docker

```bash
# Build and run
docker build -t countdown-timer .
docker run -p 3000:3000 countdown-timer
```

### Using Docker Compose

```bash
docker-compose up -d
```

Open http://localhost:3000 to access the web interface.

## Usage

### URL Format

```
/timer/:datetime/:theme/:timezone
```

| Parameter | Description | Default | Example |
|-----------|-------------|---------|---------|
| `datetime` | Target date/time (URL encoded) | Required | `2026-02-07%2011:00:00` |
| `theme` | Color theme | `dark` | `dark`, `light`, `red`, `blue`, `green`, `purple`, `orange` |
| `timezone` | IANA timezone | `UTC` | `UTC`, `America/New_York` |

### Example URLs

```bash
# Dark theme, UTC timezone
http://localhost:3000/timer/2026-02-07%2011:00:00/dark/UTC

# Light theme, New York timezone
http://localhost:3000/timer/2026-02-07%2011:00:00/light/America/New_York

# Red theme, London timezone
http://localhost:3000/timer/2026-02-07%2011:00:00/red/Europe/London
```

### Embed in Email HTML

```html
<table>
  <tr>
    <td align="center">
      <img src="https://your-domain.com/timer/2026-02-07%2011:00:00/dark/UTC"
           alt="Sale ends in"
           style="max-width: 480px; width: 100%;">
    </td>
  </tr>
</table>
```

## Available Themes

| Theme | Description |
|-------|-------------|
| `dark` | Dark background with pink accent |
| `light` | Light background with pink accent |
| `red` | Red/maroon color scheme |
| `blue` | Blue color scheme |
| `green` | Green color scheme |
| `purple` | Purple color scheme |
| `orange` | Orange color scheme |

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /` | Web UI with generator interface |
| `GET /timer/:datetime/:theme/:timezone` | Generate animated GIF |
| `GET /preview/:datetime/:theme/:timezone` | Generate static PNG preview |
| `GET /health` | Health check endpoint |
| `GET /health/status` | Detailed status with metrics |

## Configuration

Configure via environment variables (see `.env.example`):

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port |
| `NODE_ENV` | `development` | Environment mode |
| `CACHE_TTL` | `60000` | Cache TTL in milliseconds |
| `CACHE_MAX_SIZE` | `100` | Maximum cache entries |
| `RATE_LIMIT_WINDOW_MS` | `60000` | Rate limit window |
| `RATE_LIMIT_MAX_REQUESTS` | `100` | Max requests per window |
| `LOG_LEVEL` | `info` | Logging level |
| `LOG_FORMAT` | `json` | Log format (json/pretty) |

## Project Structure

```
Email-Countdown-Timer-Generator/
├── src/
│   ├── index.js              # Entry point
│   ├── app.js                # Express app setup
│   ├── config/
│   │   └── index.js          # Configuration management
│   ├── routes/
│   │   ├── index.js          # Route aggregator
│   │   ├── timer.routes.js   # Timer endpoints
│   │   ├── preview.routes.js # Preview endpoints
│   │   └── health.routes.js  # Health endpoints
│   ├── controllers/
│   │   ├── timer.controller.js
│   │   └── health.controller.js
│   ├── services/
│   │   ├── generator.service.js  # GIF generation
│   │   └── cache.service.js      # LRU cache
│   ├── middleware/
│   │   ├── error-handler.js  # Error handling
│   │   ├── validator.js      # Input validation
│   │   └── rate-limiter.js   # Rate limiting
│   ├── utils/
│   │   ├── date-parser.js    # Date utilities
│   │   ├── logger.js         # Logging
│   │   └── themes.js         # Theme definitions
│   └── views/
│       └── index.html        # Web UI
├── package.json
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── .gitignore
├── LICENSE
├── README.md
└── CONTRIBUTING.md
```

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Request                          │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Middleware Layer                           │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────────────────┐│
│  │ Rate Limiter │ │  Validator   │ │    Error Handler         ││
│  └──────────────┘ └──────────────┘ └──────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                       Routes Layer                              │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────────────────┐│
│  │ /timer/*     │ │ /preview/*   │ │    /health               ││
│  └──────────────┘ └──────────────┘ └──────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Controllers Layer                           │
│  ┌──────────────────────────┐ ┌────────────────────────────────┐│
│  │   Timer Controller       │ │    Health Controller           ││
│  └──────────────────────────┘ └────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Services Layer                             │
│  ┌──────────────────────────┐ ┌────────────────────────────────┐│
│  │  Generator Service       │ │    Cache Service (LRU)         ││
│  │  • Canvas rendering      │ │    • In-memory cache           ││
│  │  • GIF encoding          │ │    • TTL expiration            ││
│  └──────────────────────────┘ └────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

## Email Client Compatibility

| Client | Animated GIF | Static Fallback |
|--------|--------------|-----------------|
| Gmail | ✅ Yes | - |
| Apple Mail | ✅ Yes | - |
| Yahoo Mail | ✅ Yes | - |
| Outlook.com | ✅ Yes | - |
| Outlook 2007-2019 | ❌ No | Shows first frame |
| Thunderbird | ✅ Yes | - |

## Deployment

### Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/narthanaj/Email-Countdown-Timer-Generator)

### Railway

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/template)

### Render

1. Connect your GitHub repository
2. Select "Web Service"
3. Set build command: `npm install`
4. Set start command: `npm start`

### DigitalOcean App Platform

1. Connect your GitHub repository
2. Select Node.js environment
3. Deploy

## Performance

- **GIF generation**: ~200-500ms per request
- **Built-in caching**: Reduces repeated generations
- **Rate limiting**: Protects against abuse
- **Recommended**: Use CDN for production

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Inspired by [MailerLite](https://www.mailerlite.com/) countdown timers
- Built with [@napi-rs/canvas](https://github.com/Brooooooklyn/canvas) and [gif-encoder-2](https://github.com/benjaminadk/gif-encoder-2)

## Support

- Create an [issue](https://github.com/narthanaj/Email-Countdown-Timer-Generator/issues) for bug reports
- Star the repository if you find it useful! ⭐

---

Made with ❤️ by [narthanaj](https://github.com/narthanaj)
