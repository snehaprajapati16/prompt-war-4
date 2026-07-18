/**
 * FIFA Aura-OS REST Backend Server
 * Sets up Express with secure headers, rate limits, compression, and route handlers.
 */
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const config = require('./src/config/security');

// Middlewares & Routers
const { apiLimiter } = require('./src/middlewares/rateLimiter');
const apiRouter = require('./src/routes/api');

const app = express();
const PORT = config.port;

// 1. Enable Compression (GZIP) for performance optimization
app.use(compression());

// 2. Configure Strict Security Headers (Helmet)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", 'https://cdnjs.cloudflare.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://cdnjs.cloudflare.com', 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://cdnjs.cloudflare.com', 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'", 'http://localhost:8080', 'ws://localhost:8080', 'http://127.0.0.1:8080', 'ws://127.0.0.1:8080']
      }
    }
  })
);

// 3. Configure CORS policies securely
app.use(
  cors({
    origin: config.corsOrigin,
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// 4. Request Body Parsers
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// 5. Serve static assets with caching headers for performance
const oneDay = 86400000;
app.use(
  express.static(__dirname, {
    maxAge: config.env === 'production' ? oneDay : 0
  })
);

// 6. Bind API Routes with rate limiting
app.use('/api/v1', apiLimiter, apiRouter);

// Health check endpoint (exempt from complex validations)
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', uptime: process.uptime() });
});

// Fallback Route Handler
app.use((req, res) => {
  res.status(404).json({ error: 'Resource not found' });
});

// Global Error Handler boundary
app.use((err, req, res, next) => {
  // Avoid logging detailed stack traces in production to prevent information disclosure
  if (config.env !== 'test') {
    console.error(`[Error Boundary] Uncaught Exception: ${err.message}`);
  }
  res.status(500).json({ error: 'An unexpected internal error occurred.' });
});

// Start listening if main module
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`FIFA Aura-OS server running securely on port ${PORT} in ${config.env} mode`);
  });
}

module.exports = app; // Export for unit tests
