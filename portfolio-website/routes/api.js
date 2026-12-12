const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { pool, getIsConnected } = require('../db');
const { sendContactNotification } = require('../mailer');

const JWT_SECRET = process.env.JWT_SECRET;

// File Upload Configuration (Multer) using Memory Storage
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

function requireAdminService(req, res, next) {
  if (!JWT_SECRET) {
    return res.status(503).json({ error: 'Admin authentication is unavailable.' });
  }
  if ((process.env.DATABASE_URL || process.env.NODE_ENV === 'production') && !getIsConnected()) {
    return res.status(503).json({ error: 'PostgreSQL is unavailable. Admin changes require a database connection.' });
  }
  next();
}

// Middleware for Authenticating Admin JWT
function verifyAdminToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return res.status(401).json({ error: 'Access denied. No authentication token provided.' });
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Access denied. Invalid token format.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token.' });
  }
}

const authenticateAdmin = [requireAdminService, verifyAdminToken];

/* ============================================================
   PUBLIC ENDPOINTS (No Login / Sign-up Required for Visitors)
   ============================================================ */

// GET /api/content — Fetch complete portfolio content for frontend
router.get('/content', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    const profileRes = await pool.query('SELECT * FROM profile WHERE id = 1');
    const projectsRes = await pool.query('SELECT * FROM projects ORDER BY sort_order ASC, id DESC');
    const expRes = await pool.query('SELECT * FROM experience ORDER BY sort_order ASC, id DESC');
    const skillsRes = await pool.query('SELECT * FROM skills ORDER BY sort_order ASC, id ASC');
    const certsRes = await pool.query('SELECT * FROM certs ORDER BY sort_order ASC, id ASC');
    const resumeRes = await pool.query('SELECT * FROM resume WHERE id = 1');

    res.json({
      contentVersion: 1,
      profile: profileRes.rows[0] || {},
      projects: projectsRes.rows || [],
      experience: expRes.rows || [],
      skills: skillsRes.rows || [],
      certs: certsRes.rows || [],
      resume: resumeRes.rows[0] || {}
    });
  } catch (err) {
    console.error('Error fetching public content:', err);
    res.status(500).json({ error: 'Failed to retrieve portfolio content' });
  }
});

// GET /api/resume — Fetch structured resume & PDF link
router.get('/resume', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM resume WHERE id = 1');
    res.json(result.rows[0] || {});
  } catch (err) {
    res.status(500).json({ error: 'Failed to load resume details' });
  }
});

// Simple per-IP rate limiter for contact form submissions (max 5 requests per 15 min window)
const contactRateLimitMap = new Map();
function isContactRateLimited(ip) {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxRequests = 5;
  const recent = (contactRateLimitMap.get(ip) || []).filter(ts => now - ts < windowMs);
  if (recent.length >= maxRequests) {
    contactRateLimitMap.set(ip, recent);
    return true;
  }
  recent.push(now);
  contactRateLimitMap.set(ip, recent);
  return false;
}

// POST /api/contact — Public contact form submission
router.post('/contact', async (req, res) => {
  try {
    // Honeypot anti-spam trap: silently accept bot submissions without storing or emailing
    if (String(req.body?.website ?? '').trim()) {
      return res.status(201).json({
        success: true,
        message: 'Your message has been sent successfully!'
      });
    }

    const clientIp = (req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress || req.ip || '127.0.0.1').replace(/^::ffff:/, '');
    if (isContactRateLimited(clientIp)) {
      return res.status(429).json({ error: 'Too many requests. Please wait a few minutes and try again.' });
    }

    const rawName = String(req.body?.name ?? '').trim();
    const rawEmail = String(req.body?.email ?? '').trim();
    const rawSubject = String(req.body?.subject ?? '').trim();
    const rawMessage = String(req.body?.message ?? '').trim();

    if (!rawEmail || !rawMessage) {
      return res.status(400).json({ error: 'Email and message content are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (rawName.length > 100 || rawEmail.length > 200 || rawSubject.length > 200 || rawMessage.length > 5000) {
      return res.status(400).json({ error: 'One or more fields exceed the allowed character limit.' });
    }

    const name = rawName || 'Anonymous Visitor';
    const email = rawEmail;
    const subject = rawSubject || 'Portfolio Contact Form';
    const message = rawMessage;

    const result = await pool.query(
      `INSERT INTO messages (name, email, subject, message)
       VALUES ($1, $2, $3, $4) RETURNING id, created_at`,
      [name || 'Anonymous Visitor', email, subject || 'Portfolio Contact Form', message]
    );

    // Await email notification before responding so serverless runtimes (Vercel) do not freeze mid-send
    let emailResult = { success: false };
    try {
      emailResult = await sendContactNotification({
        name: name || 'Anonymous Visitor',
        email,
        subject: subject || 'Portfolio Contact Form',
        message
      });
    } catch (err) {
      console.warn('Email notification error:', err.message);
      emailResult = { success: false, error: err.message };
    }

    res.status(201).json({
      success: true,
      message: 'Your message has been sent successfully!',
      id: result.rows[0].id,
      emailSent: Boolean(emailResult && emailResult.success),
      ...(emailResult && !emailResult.success ? { emailDetail: emailResult.error || emailResult.message } : {})
    });
  } catch (err) {
    console.error('Error saving contact message:', err);
    res.status(500).json({ error: 'Could not send message. Please try again.' });
  }
});

/* ============================================================
   ADMIN AUTHENTICATION ENDPOINTS
   ============================================================ */

// POST /api/auth/login
router.post('/auth/login', requireAdminService, async (req, res) => {
  try {
    const { username, password } = req.body;
    const targetUsername = username || process.env.ADMIN_USERNAME || 'Yash_Agrawal';
    if (!password) {
      return res.status(400).json({ error: 'Password is required.' });
    }

    const userRes = await pool.query('SELECT * FROM users WHERE username = $1', [targetUsername]);
    if (userRes.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid password.' });
    }

    const user = userRes.rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid password.' });
    }

    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      success: true,
      token,
      username: user.username
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Authentication failed.' });
  }
});

// GET /api/auth/me
router.get('/auth/me', authenticateAdmin, (req, res) => {
  res.json({ success: true, user: req.user });
});

// POST /api/auth/change-password
router.post('/auth/change-password', authenticateAdmin, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new password are required.' });
    }

    const userRes = await pool.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
    const user = userRes.rows[0];

    const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [newHash, req.user.id]);

    res.json({ success: true, message: 'Password updated successfully!' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update password.' });
  }
});

/* ============================================================
   ADMIN PROTECTED CRUD ENDPOINTS
   ============================================================ */

// PUT /api/content/profile — Update Profile & Hero info
router.put('/content/profile', authenticateAdmin, async (req, res) => {
  try {
    const {
      name, role, hero_desc, rotator, location, email, phone, github, linkedin, metrics, about_lede, about_body
    } = req.body;

    await pool.query(`
      INSERT INTO profile (id, name, role, hero_desc, rotator, location, email, phone, github, linkedin, metrics, about_lede, about_body)
      VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      ON CONFLICT (id) DO UPDATE SET
        name = COALESCE(EXCLUDED.name, profile.name),
        role = COALESCE(EXCLUDED.role, profile.role),
        hero_desc = COALESCE(EXCLUDED.hero_desc, profile.hero_desc),
        rotator = COALESCE(EXCLUDED.rotator, profile.rotator),
        location = COALESCE(EXCLUDED.location, profile.location),
        email = COALESCE(EXCLUDED.email, profile.email),
        phone = COALESCE(EXCLUDED.phone, profile.phone),
        github = COALESCE(EXCLUDED.github, profile.github),
        linkedin = COALESCE(EXCLUDED.linkedin, profile.linkedin),
        metrics = COALESCE(EXCLUDED.metrics, profile.metrics),
        about_lede = COALESCE(EXCLUDED.about_lede, profile.about_lede),
        about_body = COALESCE(EXCLUDED.about_body, profile.about_body),
        updated_at = CURRENT_TIMESTAMP
    `, [
      name, role, hero_desc,
      rotator ? JSON.stringify(rotator) : null,
      location, email, phone, github, linkedin,
      metrics ? JSON.stringify(metrics) : null,
      about_lede, about_body
    ]);

    res.json({ success: true, message: 'Profile updated successfully!' });
  } catch (err) {
    console.error('Error updating profile:', err);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

// --- PROJECTS CRUD ---

// POST /api/projects — Add new project
router.post('/projects', authenticateAdmin, async (req, res) => {
  try {
    const {
      title, year_org, description, tags, arch_nodes, link_url, link_label, card_gradient, glyph, is_feature, sort_order
    } = req.body;

    const result = await pool.query(`
      INSERT INTO projects (title, year_org, description, tags, arch_nodes, link_url, link_label, card_gradient, glyph, is_feature, sort_order)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *
    `, [
      title, year_org, description,
      JSON.stringify(tags || []),
      JSON.stringify(arch_nodes || []),
      link_url || '', link_label || 'github ↗',
      card_gradient || 'linear-gradient(135deg, #8df5ed, #54d8f4)',
      glyph || 'layout', is_feature || false, sort_order || 0
    ]);

    res.status(201).json({ success: true, project: result.rows[0] });
  } catch (err) {
    console.error('Error adding project:', err);
    res.status(500).json({ error: 'Failed to create project.' });
  }
});

// PUT /api/projects/:id — Update project
router.put('/projects/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title, year_org, description, tags, arch_nodes, link_url, link_label, card_gradient, glyph, is_feature, sort_order
    } = req.body;

    const result = await pool.query(`
      UPDATE projects SET
        title = $1, year_org = $2, description = $3,
        tags = $4, arch_nodes = $5, link_url = $6, link_label = $7,
        card_gradient = $8, glyph = $9, is_feature = $10, sort_order = $11
      WHERE id = $12 RETURNING *
    `, [
      title, year_org, description,
      JSON.stringify(tags || []),
      JSON.stringify(arch_nodes || []),
      link_url, link_label, card_gradient, glyph, is_feature, sort_order, id
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    res.json({ success: true, project: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update project.' });
  }
});

// DELETE /api/projects/:id — Delete project
router.delete('/projects/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM projects WHERE id = $1', [id]);
    res.json({ success: true, message: 'Project deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete project.' });
  }
});

// --- EXPERIENCE & EDUCATION CRUD ---

router.post('/experience', authenticateAdmin, async (req, res) => {
  try {
    const { title, org, period, bullets, type, sort_order } = req.body;
    const result = await pool.query(`
      INSERT INTO experience (title, org, period, bullets, type, sort_order)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING *
    `, [title, org, period, JSON.stringify(bullets || []), type || 'work', sort_order || 0]);

    res.status(201).json({ success: true, item: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create experience entry.' });
  }
});

router.put('/experience/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, org, period, bullets, type, sort_order } = req.body;
    const result = await pool.query(`
      UPDATE experience SET
        title = $1, org = $2, period = $3, bullets = $4, type = $5, sort_order = $6
      WHERE id = $7 RETURNING *
    `, [title, org, period, JSON.stringify(bullets || []), type, sort_order, id]);

    res.json({ success: true, item: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update experience entry.' });
  }
});

router.delete('/experience/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM experience WHERE id = $1', [id]);
    res.json({ success: true, message: 'Experience item deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete experience entry.' });
  }
});

// --- CERTIFICATIONS CRUD ---

router.post('/certs', authenticateAdmin, async (req, res) => {
  try {
    const { title, period_badge, verify_url, sort_order } = req.body;
    const result = await pool.query(`
      INSERT INTO certs (title, period_badge, verify_url, sort_order)
      VALUES ($1, $2, $3, $4) RETURNING *
    `, [title, period_badge || 'Verify', verify_url || '', sort_order || 0]);

    res.status(201).json({ success: true, cert: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add certification.' });
  }
});

router.put('/certs/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, period_badge, verify_url, sort_order } = req.body;
    const result = await pool.query(`
      UPDATE certs SET title = $1, period_badge = $2, verify_url = $3, sort_order = $4
      WHERE id = $5 RETURNING *
    `, [title, period_badge, verify_url, sort_order, id]);

    res.json({ success: true, cert: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update certification.' });
  }
});

router.delete('/certs/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM certs WHERE id = $1', [id]);
    res.json({ success: true, message: 'Certification deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete certification.' });
  }
});

// --- SKILLS CRUD ---

router.post('/skills', authenticateAdmin, async (req, res) => {
  try {
    const { category, icon, skills, is_wide, sort_order } = req.body;
    const result = await pool.query(`
      INSERT INTO skills (category, icon, skills, is_wide, sort_order)
      VALUES ($1, $2, $3, $4, $5) RETURNING *
    `, [category, icon || 'server', JSON.stringify(skills || []), is_wide || false, sort_order || 0]);

    res.status(201).json({ success: true, skill: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create skill group.' });
  }
});

router.put('/skills/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { category, icon, skills, is_wide, sort_order } = req.body;
    const result = await pool.query(`
      UPDATE skills SET category = $1, icon = $2, skills = $3, is_wide = $4, sort_order = $5
      WHERE id = $6 RETURNING *
    `, [category, icon, JSON.stringify(skills || []), is_wide, sort_order, id]);

    res.json({ success: true, skill: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update skill group.' });
  }
});

router.delete('/skills/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM skills WHERE id = $1', [id]);
    res.json({ success: true, message: 'Skill group deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete skill group.' });
  }
});

// --- RESUME & PDF UPLOAD ---

// PUT /api/resume — Update structured resume JSON
router.put('/resume', authenticateAdmin, async (req, res) => {
  try {
    const { summary, sections, pdf_url } = req.body;
    await pool.query(`
      INSERT INTO resume (id, summary, sections, pdf_url)
      VALUES (1, $1, $2, $3)
      ON CONFLICT (id) DO UPDATE SET
        summary = COALESCE(EXCLUDED.summary, resume.summary),
        sections = COALESCE(EXCLUDED.sections, resume.sections),
        pdf_url = COALESCE(EXCLUDED.pdf_url, resume.pdf_url),
        updated_at = CURRENT_TIMESTAMP
    `, [summary, sections ? JSON.stringify(sections) : null, pdf_url]);

    res.json({ success: true, message: 'Resume details updated successfully.' });
  } catch (err) {
    console.error('Error updating resume:', err);
    res.status(500).json({ error: 'Failed to update resume details.' });
  }
});

// GET /api/resume/file — Stream uploaded PDF directly from PostgreSQL database
router.get('/resume/file', async (req, res) => {
  const trackedResume = path.join(__dirname, '..', 'Yash_Agrawal_Resume.pdf');
  try {
    const result = await pool.query('SELECT pdf_data FROM resume WHERE id = 1');
    if (result.rows.length > 0 && result.rows[0].pdf_data) {
      const pdfBuffer = Buffer.from(result.rows[0].pdf_data, 'base64');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="Yash_Agrawal_Resume.pdf"');
      return res.send(pdfBuffer);
    }
    if (fs.existsSync(trackedResume)) {
      return res.sendFile(trackedResume);
    }
    return res.redirect('/Yash_Agrawal_Resume.pdf');
  } catch (err) {
    if (fs.existsSync(trackedResume)) {
      return res.sendFile(trackedResume);
    }
    return res.redirect('/Yash_Agrawal_Resume.pdf');
  }
});

// POST /api/resume/upload — Upload new Resume PDF file and persist into PostgreSQL DB
router.post('/resume/upload', authenticateAdmin, upload.single('resume_file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded.' });
    }

    const base64Pdf = req.file.buffer.toString('base64');
    const publicUrl = '/api/resume/file';

    await pool.query(`
      UPDATE resume
      SET pdf_url = $1, pdf_data = $2, updated_at = CURRENT_TIMESTAMP
      WHERE id = 1
    `, [publicUrl, base64Pdf]);

    res.json({
      success: true,
      message: 'Resume PDF uploaded and saved in database successfully!',
      pdf_url: publicUrl
    });
  } catch (err) {
    console.error('File upload error:', err);
    res.status(500).json({ error: 'Failed to upload PDF file.' });
  }
});

// --- MESSAGES INBOX ---

// GET /api/messages — Fetch contact form submissions
router.get('/messages', authenticateAdmin, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM messages ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch messages.' });
  }
});

// PUT /api/messages/:id/read — Toggle read state
router.put('/messages/:id/read', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { is_read } = req.body;
    await pool.query('UPDATE messages SET is_read = $1 WHERE id = $2', [is_read, id]);
    res.json({ success: true, message: 'Message state updated.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update message status.' });
  }
});

// DELETE /api/messages/:id — Delete message
router.delete('/messages/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM messages WHERE id = $1', [id]);
    res.json({ success: true, message: 'Message deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete message.' });
  }
});

// POST /api/analytics/track — Log public visitor page view (works on Vercel CDN & local Node)
router.post('/analytics/track', async (req, res) => {
  try {
    const rawIp = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress || req.ip || '127.0.0.1';
    const ip = rawIp.replace(/^::ffff:/, '');
    const userAgent = req.headers['user-agent'] || 'Unknown Browser';
    const pagePath = (req.body && req.body.page_path) || '/';
    const referrer = (req.body && req.body.referrer) || req.headers['referer'] || req.headers['referrer'] || 'Direct Visit';

    await pool.query(
      `INSERT INTO page_views (ip_address, user_agent, page_path, referrer) VALUES ($1, $2, $3, $4)`,
      [ip, userAgent, pagePath, referrer]
    );
    res.status(201).json({ success: true });
  } catch (err) {
    res.status(200).json({ success: false });
  }
});

// GET /api/analytics — Visitor Analytics summary & recent traffic logs for Admin Panel
router.get('/analytics', authenticateAdmin, async (req, res) => {
  try {
    const totalVisitsRes = await pool.query('SELECT COUNT(*) FROM page_views');
    const uniqueVisitorsRes = await pool.query('SELECT COUNT(DISTINCT ip_address) FROM page_views');
    const recentVisitsRes = await pool.query('SELECT * FROM page_views ORDER BY created_at DESC LIMIT 50');
    const topPagesRes = await pool.query(
      'SELECT page_path, COUNT(*) as visit_count FROM page_views GROUP BY page_path ORDER BY visit_count DESC LIMIT 5'
    );

    res.json({
      totalVisits: parseInt(totalVisitsRes.rows[0].count) || 0,
      uniqueVisitors: parseInt(uniqueVisitorsRes.rows[0].count) || 0,
      topPages: topPagesRes.rows || [],
      recentVisits: recentVisitsRes.rows || []
    });
  } catch (err) {
    console.error('Error fetching analytics:', err);
    res.status(500).json({ error: 'Failed to fetch analytics data.' });
  }
});

module.exports = router;
