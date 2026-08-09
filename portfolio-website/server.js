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

// Visitor Tracking Middleware for Public Portfolio Page Visits
app.use((req, res, next) => {
  if (req.method === 'GET') {
    const p = req.path.toLowerCase();
    const isAsset = p.endsWith('.css') || p.endsWith('.js') || p.endsWith('.png') || p.endsWith('.jpg') || p.endsWith('.svg') || p.endsWith('.ico') || p.endsWith('.pdf') || p.startsWith('/uploads');
    const isAdminOrApi = p.startsWith('/api') || p.startsWith('/admin') || p === '/admin.html';

    if (!isAsset && !isAdminOrApi) {
      const rawIp = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress || req.ip || '127.0.0.1';
      // Clean IPv6 mapped IPv4 address prefix if present (e.g. ::ffff:127.0.0.1 -> 127.0.0.1)
      const ip = rawIp.replace(/^::ffff:/, '');
      const userAgent = req.headers['user-agent'] || 'Unknown Browser';
      const referrer = req.headers['referer'] || req.headers['referrer'] || 'Direct Visit';

      pool.query(
        `INSERT INTO page_views (ip_address, user_agent, page_path, referrer) VALUES ($1, $2, $3, $4)`,
        [ip, userAgent, req.path, referrer]
      ).catch(err => console.warn('Visitor tracking error:', err.message));
    }
  }
  next();
});

// Serve static uploads with fallback to default resume PDF if missing on ephemeral cloud disk
app.use('/uploads/:filename', (req, res) => {
  const filePath = path.join(__dirname, 'uploads', req.params.filename);
  if (fs.existsSync(filePath)) {
    return res.sendFile(filePath);
  }
  const defaultResume = path.join(__dirname, 'uploads', 'Yash_Agrawal_Resume.pdf');
  if (fs.existsSync(defaultResume)) {
    return res.sendFile(defaultResume);
  }
  res.status(404).send('Resume file not found');
});

// Serve static frontend files
app.use(express.static(path.join(__dirname)));

// Mount API Routes
app.use('/api', apiRoutes);

// Explicit routes for Admin and Home
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
    return next();
  }
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err.stack);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

// Initialize DB and start server
initDb().then(() => {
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
