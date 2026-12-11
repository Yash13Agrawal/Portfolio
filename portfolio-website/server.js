const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const { initDb, pool } = require('./db');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Security headers (mirrored in vercel.json)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https:; connect-src 'self'; object-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
  );
  next();
});

// Ensure PostgreSQL is initialized before serving API requests (important for Vercel serverless cold starts)
let dbInitPromise = null;
function ensureDbInitialized() {
  if (!dbInitPromise) {
    dbInitPromise = initDb().catch(err => {
      dbInitPromise = null;
      console.error('Database initialization warning:', err.message);
    });
  }
  return dbInitPromise;
}

app.use('/api', async (req, res, next) => {
  await ensureDbInitialized();
  next();
});

// Serve static uploads with fallback to tracked default resume PDF
app.use('/uploads/:filename', (req, res) => {
  const filePath = path.join(__dirname, 'uploads', req.params.filename);
  if (fs.existsSync(filePath)) {
    return res.sendFile(filePath);
  }
  const trackedResume = path.join(__dirname, 'Yash_Agrawal_Resume.pdf');
  if (fs.existsSync(trackedResume)) {
    return res.sendFile(trackedResume);
  }
  res.redirect('/Yash_Agrawal_Resume.pdf');
});

// Explicit static asset routes so Vercel's file tracer always bundles frontend assets into the serverless function
app.get('/style.css', (req, res) => res.sendFile(path.join(__dirname, 'style.css')));
app.get('/script.js', (req, res) => res.sendFile(path.join(__dirname, 'script.js')));
app.get('/icons.js', (req, res) => res.sendFile(path.join(__dirname, 'icons.js')));
app.get('/admin.css', (req, res) => res.sendFile(path.join(__dirname, 'admin.css')));
app.get('/admin.js', (req, res) => res.sendFile(path.join(__dirname, 'admin.js')));
app.get('/assets/logos/bennett.png', (req, res) => res.sendFile(path.join(__dirname, 'assets', 'logos', 'bennett.png')));
app.get('/assets/logos/rmpssu.png', (req, res) => res.sendFile(path.join(__dirname, 'assets', 'logos', 'rmpssu.png')));
app.get('/og-image.png', (req, res) => res.sendFile(path.join(__dirname, 'og-image.png')));
app.get('/robots.txt', (req, res) => res.sendFile(path.join(__dirname, 'robots.txt')));
app.get('/sitemap.xml', (req, res) => res.sendFile(path.join(__dirname, 'sitemap.xml')));
app.get('/Yash_Agrawal_Resume.pdf', (req, res) => res.sendFile(path.join(__dirname, 'Yash_Agrawal_Resume.pdf')));

// Serve static frontend files
app.use(express.static(path.join(__dirname)));

// Mount API Routes
app.use('/api', apiRoutes);

// Explicit routes for Admin and Home
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/uploads') || /\.[a-z0-9]+$/i.test(req.path)) {
    return next();
  }
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err.stack);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

// Start HTTP listener when run directly (local dev / Render / VPS); Vercel imports the exported app
if (require.main === module) {
  ensureDbInitialized().then(() => {
    app.listen(PORT, () => {
      console.log(`====================================================`);
      console.log(`🚀 Portfolio & Admin Server running at http://localhost:${PORT}`);
      console.log(`🌐 Public Portfolio:  http://localhost:${PORT}/`);
      console.log(`🔒 Admin Dashboard:   http://localhost:${PORT}/admin.html`);
      console.log(`====================================================`);
    });
  }).catch(err => {
    console.error('Failed to initialize database:', err);
  });
}

module.exports = app;
