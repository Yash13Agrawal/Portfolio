const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const rawConnectionString = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/portfolio_db';
const isCloudOrSsl = rawConnectionString.includes('sslmode') || rawConnectionString.includes('neon') || rawConnectionString.includes('render') || rawConnectionString.includes('.tech') || rawConnectionString.includes('.com');

// Clean connection string to strip sslmode if it exists, as pg overrides rejectUnauthorized when sslmode is set in URL.
let connectionString = rawConnectionString;
if (connectionString.includes('sslmode=')) {
  try {
    const url = new URL(connectionString);
    url.searchParams.delete('sslmode');
    connectionString = url.toString();
  } catch (err) {
    console.warn('URL parsing failed, falling back to regex replacement:', err.message);
    connectionString = connectionString.replace(/([?&])sslmode=[^&]*(&|$)/, '$1').replace(/[?&]$/, '');
  }
}

const pool = new Pool({
  connectionString: connectionString,
  connectionTimeoutMillis: 15000,
  ssl: isCloudOrSsl || process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

let isPostgresConnected = false;

// Fallback in-memory store if PostgreSQL server is offline locally
const memoryStore = {
  users: [],
  profile: {},
  projects: [],
  experience: [],
  skills: [],
  certs: [],
  resume: {},
  messages: [],
  page_views: []
};

// Seed default fallback memory data
async function seedMemoryData() {
  const defaultUser = process.env.ADMIN_USERNAME || 'Yash_Agrawal';
  const defaultPass = process.env.ADMIN_PASSWORD || 'admin123';
  const hash = await bcrypt.hash(defaultPass, 10);

  memoryStore.users = [{ id: 1, username: defaultUser, password_hash: hash }];

  memoryStore.profile = {
    id: 1,
    name: 'Yash Agrawal',
    role: 'Software Engineer',
    hero_desc: 'I build distributed scraping platforms, document and CAD intelligence pipelines, and automated ML systems, combining backend engineering with applied AI in production.',
    rotator: ["distributed data platforms", "automated ML pipelines", "multimodal AI systems", "scalable backend services"],
    location: 'Delhi, India',
    email: 'yashagrawal13032004@gmail.com',
    phone: '+91 91930 65160',
    github: 'https://github.com/Yash13Agrawal',
    linkedin: 'https://linkedin.com/in/yash4grawal',
    metrics: [],
    about_lede: 'Turning messy real-world data into production systems that hold up.',
    about_body: 'Software Engineer at Nervesparks India Pvt. Ltd. (promoted from Associate Data Administrator in Oct 2026). I build scalable FastAPI backends, distributed scraping platforms, multimodal document intelligence pipelines, and automated ML systems.'
  };

  memoryStore.projects = [
    {
      id: 1,
      title: "Portfolio CMS",
      year_org: "2026 · Full-Stack",
      description: "Full-stack personal portfolio platform and content management system built with Node.js, Express, and PostgreSQL. Features an end-to-end JWT-protected Admin Dashboard for live CRUD updates, binary PDF resume storage in PostgreSQL, visitor analytics, and email notification routing.",
      tags: ["Node.js", "Express", "PostgreSQL", "JWT", "Vercel", "Full-Stack"],
      arch_nodes: ["frontend ui", "express api", "jwt auth", "postgresql", "admin cms"],
      link_url: "https://github.com/Yash13Agrawal/Portfolio",
      link_label: "github ↗",
      card_gradient: "linear-gradient(135deg, #a78bfa, #22d3ee)",
      glyph: "layout",
      is_feature: true,
      sort_order: 1
    },
    {
      id: 2,
      title: "Lung Cancer Detection",
      year_org: "2024 · Deep Learning",
      description: "NASNet deep learning computer-vision pipeline reading 10,000+ lung CT scans at 95%+ accuracy, deployed with a real-time diagnosis UI.",
      tags: ["NASNet", "TensorFlow", "Keras", "Medical AI"],
      arch_nodes: [],
      link_url: "https://github.com/Yash13Agrawal",
      link_label: "github ↗",
      card_gradient: "linear-gradient(135deg, #a78bfa, #22d3ee)",
      glyph: "pulse",
      is_feature: false,
      sort_order: 2
    },
    {
      id: 3,
      title: "Phishing Website Detection",
      year_org: "2024 · ML & Security",
      description: "End-to-end ML pipeline flagging phishing URLs across 30 engineered features using XGBoost + GridSearchCV at 97.8% accuracy, containerized with Flask & Docker.",
      tags: ["XGBoost", "MongoDB", "Flask", "Docker"],
      arch_nodes: [],
      link_url: "https://github.com/Yash13Agrawal/Phishing-Website-Detection-Using-Machine-Learning",
      link_label: "github ↗",
      card_gradient: "linear-gradient(135deg, #a78bfa, #22d3ee)",
      glyph: "shield",
      is_feature: false,
      sort_order: 3
    },
    {
      id: 4,
      title: "Myntra Review Scraper",
      year_org: "2024 · Data & NLP",
      description: "Full-stack review extraction + sentiment analysis — Selenium scrapes live product reviews into MongoDB Atlas with interactive Plotly & Streamlit dashboards.",
      tags: ["Selenium", "MongoDB", "Plotly", "Streamlit"],
      arch_nodes: [],
      link_url: "https://github.com/Yash13Agrawal/Myntra-Review-Scraper",
      link_label: "github ↗",
      card_gradient: "linear-gradient(135deg, #a78bfa, #22d3ee)",
      glyph: "search",
      is_feature: false,
      sort_order: 4
    },
    {
      id: 5,
      title: "Admission Predictor",
      year_org: "2024 · Machine Learning",
      description: "Supervised regression model forecasting graduate admission probability from academic profile metrics, with an interactive trends dashboard.",
      tags: ["Python", "scikit-learn", "Regression"],
      arch_nodes: [],
      link_url: "https://github.com/Yash13Agrawal",
      link_label: "github ↗",
      card_gradient: "linear-gradient(135deg, #a78bfa, #22d3ee)",
      glyph: "trend",
      is_feature: false,
      sort_order: 5
    }
  ];

  memoryStore.experience = [
    {
      id: 1,
      title: "Software Engineer",
      org: "Nervesparks India Pvt. Ltd. · Delhi",
      period: "Oct 2026 — Present · previously Associate Data Administrator (Jan — Sep 2026)",
      bullets: [
        "Adaptive Web Data Acquisition Platform :: <p class=\"exp-sys-lead\">Architected a 10-service scraping platform on <strong>FastAPI</strong> behind an <strong>Nginx</strong> gateway serving REST, gRPC streaming, WebSocket and SSE clients.</p><ul class=\"exp-sys-bullets\"><li>Queued jobs via <strong>arq/Redis</strong> with <strong>Apache Kafka</strong> streaming results to clients in real time.</li><li>Built a 3-tier fetch escalation (curl_cffi HTTP, stealth headless browser, residential-proxy challenge solver) driven by PostgreSQL domain difficulty and weighted proxy routing.</li><li>Added Gemini structured JSON extraction (skipped on JSON-LD pages) and a Rust-to-WebAssembly parsing module offloaded to browser workers.</li></ul> :: FastAPI, Kafka, Redis, PostgreSQL, gRPC, Nginx, Patchright, Rust/WASM, Gemini",
        "Automated ML & Conversational Analytics Platform :: <p class=\"exp-sys-lead\">Engineered a modular <strong>FastAPI AutoML platform</strong> (59 endpoints) on per-tenant PostgreSQL schemas, crash-safe Redis queues with Postgres leases/heartbeats, and MongoDB run logs.</p><ul class=\"exp-sys-bullets\"><li>Implemented rules, statistics, and LLM column understanding with human-in-the-loop approval, salted SHA-256 PII tokenization, and drift detection.</li><li>Automated <strong>7 ML use cases</strong> (forecasting, regression, classification, clustering, anomaly detection, risk scoring, survival analysis) with Optuna tuning, leakage checks, quality gates, and ONNX export.</li><li>Added natural-language chat over data and trained models, backed by ~2,000 automated tests.</li></ul> :: FastAPI, PostgreSQL, Redis, MongoDB, XGBoost, CatBoost, Prophet, Optuna, ONNX",
        "Multimodal Document & CAD Intelligence Pipeline :: <p class=\"exp-sys-lead\">Built an asynchronous <strong>FastAPI + Celery/Redis</strong> pipeline extracting structured data across 20 schema-defined types from PDFs, Office files, EML emails, images, audio/video (<code>ffmpeg</code>), and vector <strong>CAD drawing sheets</strong> (<code>pdfplumber</code>, <code>pypdfium2</code>, OpenCV).</p><ul class=\"exp-sys-bullets\"><li>Grounded every extracted value with a verified source quote (~100% grounded entities on internal evaluation sets) and mapped entity/relationship graphs via 9 industry ontology packs.</li><li>Added CAD zone mapping, legend symbol counting, room-area detection, and line-traced pipe-link checks.</li><li>Persisted reviewer decisions across re-uploads and shipped via GitHub Actions CI/CD to systemd and Nginx.</li></ul> :: FastAPI, Celery, Redis, OpenCV, pdfplumber, Gemini, GCP, React"
      ],
      type: "work",
      sort_order: 1
    },
    {
      id: 2,
      title: "MCA, Data Science",
      org: "Bennett University",
      period: "Oct 2024 — Apr 2026",
      bullets: ["Advanced Machine Learning, Predictive Modelling, Big Data Tooling, and Statistical Analysis."],
      type: "education",
      sort_order: 2
    },
    {
      id: 3,
      title: "BCA, Computer Science",
      org: "RMPS State University, Aligarh",
      period: "2021 — 2024",
      bullets: ["Core foundations in Software Engineering, Database Management Systems, Data Structures, and Algorithms."],
      type: "education",
      sort_order: 3
    }
  ];

  memoryStore.certs = [
    {
      id: 1,
      title: "Oracle Cloud Infrastructure 2025 — Data Science Professional",
      period_badge: "Verify ↗",
      verify_url: "https://catalog-education.oracle.com/pls/certview/sharebadge?id=89B26F75DB9228965A43281901898EF402DF6627B403C11EA70BFD5FBB831B7B",
      sort_order: 1
    },
    {
      id: 2,
      title: "Data Science with Generative AI — PW Skills",
      period_badge: "Verify ↗",
      verify_url: "https://cdn.pwskills.com/learn/certificates/eaeaa19c-6d90-4976-b62c-b2626a1c045f.pdf",
      sort_order: 2
    },
    {
      id: 3,
      title: "Data Analysis and Visualization Foundations — IBM",
      period_badge: "Verify ↗",
      verify_url: "https://www.coursera.org/account/accomplishments/specialization/certificate/U8WABRU40Y4F",
      sort_order: 3
    },
    {
      id: 4,
      title: "Data Visualisation: Empowering Business with Effective Insights — Tata Group",
      period_badge: "Verify ↗",
      verify_url: "https://www.theforage.com/completion-certificates/ifobHAoMjQs9s6bKS/MyXvBcppsW2FkNYCX_ifobHAoMjQs9s6bKS_Bhj6JmFD4LqZYmniT_1750172007286_completion_certificate.pdf",
      sort_order: 4
    },
    {
      id: 5,
      title: "Data Analytics Job Simulation on Forage — Deloitte Australia",
      period_badge: "Verify ↗",
      verify_url: "https://www.theforage.com/completion-certificates/9PBTqmSxAf6zZTseP/io9DzWKe3PTsiS6GG_9PBTqmSxAf6zZTseP_Bhj6JmFD4LqZYmniT_1750180212514_completion_certificate.pdf",
      sort_order: 5
    }
  ];

  memoryStore.skills = [
    {
      id: 1,
      category: "Languages",
      icon: "terminal",
      skills: ["Python", "SQL", "Java", "JavaScript"],
      is_wide: false,
      sort_order: 1
    },
    {
      id: 2,
      category: "Backend & Distributed Systems",
      icon: "server",
      skills: ["FastAPI", "Express.js", "Apache Kafka", "Redis", "Celery", "Nginx", "REST / WebSocket / SSE"],
      is_wide: false,
      sort_order: 2
    },
    {
      id: 3,
      category: "AI, ML & Document Intelligence",
      icon: "chip",
      skills: ["scikit-learn", "XGBoost", "CatBoost", "Prophet", "TensorFlow / Keras", "OpenCV", "Google Gemini API", "Optuna", "ONNX"],
      is_wide: false,
      sort_order: 3
    },
    {
      id: 4,
      category: "Databases & Scraping",
      icon: "database",
      skills: ["PostgreSQL", "MongoDB", "MySQL", "Parquet / PyArrow", "Patchright / Scrapling", "curl_cffi", "Selenium"],
      is_wide: false,
      sort_order: 4
    },
    {
      id: 5,
      category: "DevOps & Cloud",
      icon: "cloud",
      skills: ["Docker", "Docker Compose", "Git / GitHub", "Vercel", "Google Cloud Storage", "Oracle Cloud Infrastructure"],
      is_wide: true,
      sort_order: 5
    }
  ];

  memoryStore.resume = {
    id: 1,
    pdf_url: "/api/resume/file",
    summary: "Software Engineer at Nervesparks specializing in distributed backend systems, multimodal document intelligence, and automated machine learning pipelines."
  };
}

// Unified Query Handler (Uses PostgreSQL when available, fallback memory store when offline)
async function query(text, params = []) {
  if (isPostgresConnected) {
    // When PostgreSQL IS connected, always use it and propagate errors
    // to the API layer — NEVER silently fall back to in-memory mode.
    return await pool.query(text, params);
  }

  // Fallback Query Router — ONLY used when PostgreSQL was not available at startup
  const sql = text.trim();
  
  if (sql.startsWith('SELECT * FROM users WHERE username =')) {
    const user = memoryStore.users.find(u => u.username === params[0]);
    return { rows: user ? [user] : [] };
  }
  if (sql.startsWith('SELECT * FROM users WHERE id =')) {
    const user = memoryStore.users.find(u => u.id == params[0]);
    return { rows: user ? [user] : [] };
  }
  if (sql.startsWith('UPDATE users SET password_hash =')) {
    if (memoryStore.users[0]) memoryStore.users[0].password_hash = params[0];
    return { rows: memoryStore.users };
  }
  if (sql.startsWith('SELECT * FROM profile')) {
    return { rows: [memoryStore.profile] };
  }
  if (sql.startsWith('UPDATE profile SET')) {
    const [name, role, hero_desc, rotatorStr, location, email, phone, github, linkedin, metricsStr, about_lede, about_body] = params;
    if (name) memoryStore.profile.name = name;
    if (role) memoryStore.profile.role = role;
    if (hero_desc) memoryStore.profile.hero_desc = hero_desc;
    if (rotatorStr) memoryStore.profile.rotator = JSON.parse(rotatorStr);
    if (location) memoryStore.profile.location = location;
    if (email) memoryStore.profile.email = email;
    if (phone) memoryStore.profile.phone = phone;
    if (github) memoryStore.profile.github = github;
    if (linkedin) memoryStore.profile.linkedin = linkedin;
    if (metricsStr) memoryStore.profile.metrics = JSON.parse(metricsStr);
    if (about_lede) memoryStore.profile.about_lede = about_lede;
    if (about_body) memoryStore.profile.about_body = about_body;
    return { rows: [memoryStore.profile] };
  }

  if (sql.startsWith('SELECT * FROM projects')) {
    return { rows: [...memoryStore.projects].sort((a,b) => (a.sort_order || 0) - (b.sort_order || 0)) };
  }
  if (sql.startsWith('INSERT INTO projects')) {
    const [title, year_org, description, tagsStr, archStr, link_url, link_label, card_gradient, glyph, is_feature, sort_order] = params;
    const nextId = memoryStore.projects.length > 0 ? Math.max(...memoryStore.projects.map(p => p.id)) + 1 : 1;
    const newItem = {
      id: nextId,
      title, year_org, description,
      tags: JSON.parse(tagsStr || '[]'),
      arch_nodes: JSON.parse(archStr || '[]'),
      link_url, link_label, card_gradient, glyph, is_feature, sort_order
    };
    memoryStore.projects.push(newItem);
    return { rows: [newItem] };
  }
  if (sql.startsWith('UPDATE projects SET')) {
    const [title, year_org, description, tagsStr, archStr, link_url, link_label, card_gradient, glyph, is_feature, sort_order, id] = params;
    const item = memoryStore.projects.find(p => p.id == id);
    if (item) {
      Object.assign(item, {
        title, year_org, description,
        tags: JSON.parse(tagsStr || '[]'),
        arch_nodes: JSON.parse(archStr || '[]'),
        link_url, link_label, card_gradient, glyph, is_feature, sort_order
      });
    }
    return { rows: item ? [item] : [] };
  }
  if (sql.startsWith('DELETE FROM projects WHERE id =')) {
    memoryStore.projects = memoryStore.projects.filter(p => p.id != params[0]);
    return { rows: [] };
  }

  if (sql.startsWith('SELECT * FROM experience')) {
    return { rows: [...memoryStore.experience].sort((a,b) => (a.sort_order || 0) - (b.sort_order || 0)) };
  }
  if (sql.startsWith('INSERT INTO experience')) {
    const [title, org, period, bulletsStr, type, sort_order] = params;
    const nextId = memoryStore.experience.length > 0 ? Math.max(...memoryStore.experience.map(e => e.id)) + 1 : 1;
    const newItem = { id: nextId, title, org, period, bullets: JSON.parse(bulletsStr || '[]'), type, sort_order };
    memoryStore.experience.push(newItem);
    return { rows: [newItem] };
  }
  if (sql.startsWith('UPDATE experience SET')) {
    const [title, org, period, bulletsStr, type, sort_order, id] = params;
    const item = memoryStore.experience.find(e => e.id == id);
    if (item) Object.assign(item, { title, org, period, bullets: JSON.parse(bulletsStr || '[]'), type, sort_order });
    return { rows: item ? [item] : [] };
  }
  if (sql.startsWith('DELETE FROM experience WHERE id =')) {
    memoryStore.experience = memoryStore.experience.filter(e => e.id != params[0]);
    return { rows: [] };
  }

  if (sql.startsWith('SELECT * FROM certs')) {
    return { rows: [...memoryStore.certs].sort((a,b) => (a.sort_order || 0) - (b.sort_order || 0)) };
  }
  if (sql.startsWith('INSERT INTO certs')) {
    const [title, period_badge, verify_url, sort_order] = params;
    const nextId = memoryStore.certs.length > 0 ? Math.max(...memoryStore.certs.map(c => c.id)) + 1 : 1;
    const newItem = { id: nextId, title, period_badge, verify_url, sort_order };
    memoryStore.certs.push(newItem);
    return { rows: [newItem] };
  }
  if (sql.startsWith('UPDATE certs SET')) {
    const [title, period_badge, verify_url, sort_order, id] = params;
    const item = memoryStore.certs.find(c => c.id == id);
    if (item) Object.assign(item, { title, period_badge, verify_url, sort_order });
    return { rows: item ? [item] : [] };
  }
  if (sql.startsWith('DELETE FROM certs WHERE id =')) {
    memoryStore.certs = memoryStore.certs.filter(c => c.id != params[0]);
    return { rows: [] };
  }

  if (sql.startsWith('SELECT * FROM skills')) {
    return { rows: [...memoryStore.skills].sort((a,b) => (a.sort_order || 0) - (b.sort_order || 0)) };
  }
  if (sql.startsWith('INSERT INTO skills')) {
    const [category, icon, skillsStr, is_wide, sort_order] = params;
    const nextId = memoryStore.skills.length > 0 ? Math.max(...memoryStore.skills.map(s => s.id)) + 1 : 1;
    const newItem = { id: nextId, category, icon, skills: JSON.parse(skillsStr || '[]'), is_wide, sort_order };
    memoryStore.skills.push(newItem);
    return { rows: [newItem] };
  }
  if (sql.startsWith('UPDATE skills SET')) {
    const [category, icon, skillsStr, is_wide, sort_order, id] = params;
    const item = memoryStore.skills.find(s => s.id == id);
    if (item) Object.assign(item, { category, icon, skills: JSON.parse(skillsStr || '[]'), is_wide, sort_order });
    return { rows: item ? [item] : [] };
  }
  if (sql.startsWith('DELETE FROM skills WHERE id =')) {
    memoryStore.skills = memoryStore.skills.filter(s => s.id != params[0]);
    return { rows: [] };
  }

  if (sql.startsWith('SELECT * FROM resume')) {
    return { rows: [memoryStore.resume] };
  }
  if (sql.startsWith('UPDATE resume SET pdf_url =')) {
    memoryStore.resume.pdf_url = params[0];
    return { rows: [memoryStore.resume] };
  }
  if (sql.startsWith('UPDATE resume SET')) {
    if (params[0]) memoryStore.resume.summary = params[0];
    if (params[2]) memoryStore.resume.pdf_url = params[2];
    return { rows: [memoryStore.resume] };
  }

  if (sql.startsWith('INSERT INTO messages')) {
    const [name, email, subject, message] = params;
    const nextId = memoryStore.messages.length > 0 ? Math.max(...memoryStore.messages.map(m => m.id)) + 1 : 1;
    const newItem = { id: nextId, name, email, subject, message, is_read: false, created_at: new Date() };
    memoryStore.messages.unshift(newItem);
    return { rows: [newItem] };
  }
  if (sql.startsWith('SELECT * FROM messages')) {
    return { rows: memoryStore.messages };
  }
  if (sql.startsWith('UPDATE messages SET is_read =')) {
    const item = memoryStore.messages.find(m => m.id == params[1]);
    if (item) item.is_read = params[0];
    return { rows: item ? [item] : [] };
  }
  if (sql.startsWith('DELETE FROM messages WHERE id =')) {
    memoryStore.messages = memoryStore.messages.filter(m => m.id != params[0]);
    return { rows: [] };
  }

  if (sql.startsWith('INSERT INTO page_views')) {
    const [ip_address, user_agent, page_path, referrer] = params;
    const nextId = memoryStore.page_views.length > 0 ? Math.max(...memoryStore.page_views.map(v => v.id)) + 1 : 1;
    const newItem = { id: nextId, ip_address, user_agent, page_path, referrer, created_at: new Date() };
    memoryStore.page_views.unshift(newItem);
    return { rows: [newItem] };
  }
  if (sql.startsWith('SELECT * FROM page_views')) {
    return { rows: memoryStore.page_views };
  }

  return { rows: [] };
}

// Test connection and initialize PostgreSQL or Fallback Mode
async function initDb() {
  await seedMemoryData();
  try {
    const client = await pool.connect();
    isPostgresConnected = true;
    console.log('✅ Connected to PostgreSQL database.');
    
    // Auto Migrations
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS profile (
        id INT PRIMARY KEY DEFAULT 1,
        name VARCHAR(100) NOT NULL,
        role VARCHAR(150) NOT NULL,
        hero_desc TEXT,
        rotator JSONB,
        location VARCHAR(100),
        email VARCHAR(100),
        phone VARCHAR(50),
        github VARCHAR(255),
        linkedin VARCHAR(255),
        metrics JSONB,
        about_lede TEXT,
        about_body TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS projects (
        id SERIAL PRIMARY KEY,
        title VARCHAR(150) NOT NULL,
        year_org VARCHAR(100),
        description TEXT NOT NULL,
        tags JSONB,
        arch_nodes JSONB,
        link_url TEXT,
        link_label VARCHAR(50) DEFAULT 'github ↗',
        card_gradient VARCHAR(100) DEFAULT 'linear-gradient(135deg, #a78bfa, #22d3ee)',
        glyph VARCHAR(20) DEFAULT '⛁',
        is_feature BOOLEAN DEFAULT FALSE,
        sort_order INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS experience (
        id SERIAL PRIMARY KEY,
        title VARCHAR(150) NOT NULL,
        org VARCHAR(150) NOT NULL,
        period VARCHAR(100) NOT NULL,
        bullets JSONB NOT NULL,
        type VARCHAR(20) DEFAULT 'work',
        sort_order INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS skills (
        id SERIAL PRIMARY KEY,
        category VARCHAR(100) NOT NULL,
        icon VARCHAR(20) DEFAULT 'server',
        skills JSONB NOT NULL,
        is_wide BOOLEAN DEFAULT FALSE,
        sort_order INT DEFAULT 0
      );
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS certs (
        id SERIAL PRIMARY KEY,
        title VARCHAR(250) NOT NULL,
        period_badge VARCHAR(50) DEFAULT 'Verify',
        verify_url TEXT,
        sort_order INT DEFAULT 0
      );
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS resume (
        id INT PRIMARY KEY DEFAULT 1,
        pdf_url TEXT DEFAULT '/api/resume/file',
        pdf_data TEXT,
        summary TEXT,
        sections JSONB,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100),
        email VARCHAR(100) NOT NULL,
        subject VARCHAR(200),
        message TEXT NOT NULL,
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS page_views (
        id SERIAL PRIMARY KEY,
        ip_address VARCHAR(100),
        user_agent TEXT,
        page_path VARCHAR(255),
        referrer TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Auto Seeding if tables are empty
    console.log('🌱 Checking if database seeding is required...');

    // 1. Seed / Sync users
    const defaultUser = process.env.ADMIN_USERNAME || 'Yash_Agrawal';
    const defaultPass = process.env.ADMIN_PASSWORD || 'admin123';
    const usersCount = await client.query('SELECT COUNT(*) FROM users');
    if (parseInt(usersCount.rows[0].count) === 0) {
      const hash = await bcrypt.hash(defaultPass, 10);
      await client.query('INSERT INTO users (username, password_hash) VALUES ($1, $2)', [defaultUser, hash]);
      console.log(`🌱 Seeded default user "${defaultUser}" in PostgreSQL.`);
    } else {
      await client.query('UPDATE users SET username = $1 WHERE id = (SELECT min(id) FROM users)', [defaultUser]);
      console.log(`👤 Synchronized admin username to "${defaultUser}" in PostgreSQL.`);
    }

    // 2. Seed / Migrate profile
    const profileRes = await client.query('SELECT id, role, hero_desc FROM profile WHERE id = 1');
    if (profileRes.rows.length === 0) {
      const p = memoryStore.profile;
      await client.query(`
        INSERT INTO profile (id, name, role, hero_desc, rotator, location, email, phone, github, linkedin, metrics, about_lede, about_body)
        VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      `, [
        p.name, p.role, p.hero_desc, JSON.stringify(p.rotator), p.location, p.email, p.phone, p.github, p.linkedin, JSON.stringify(p.metrics), p.about_lede, p.about_body
      ]);
      console.log('🌱 Seeded default profile in PostgreSQL.');
    } else if (profileRes.rows[0].role === 'Data Scientist & ML Engineer') {
      const p = memoryStore.profile;
      await client.query(`
        UPDATE profile SET name = $1, role = $2, hero_desc = $3, rotator = $4, metrics = $5, about_lede = $6, about_body = $7, updated_at = CURRENT_TIMESTAMP
        WHERE id = 1
      `, [
        p.name, p.role, p.hero_desc, JSON.stringify(p.rotator), JSON.stringify(p.metrics), p.about_lede, p.about_body
      ]);
      console.log('🔄 Migrated legacy profile to Software Engineer positioning.');
    }

    // 3. Seed projects & remove proprietary company project cards if present from earlier seed
    await client.query(`DELETE FROM projects WHERE title IN ('NexusScrape', 'ML Pipeline')`);
    for (const p of memoryStore.projects) {
      const exists = await client.query('SELECT 1 FROM projects WHERE title = $1', [p.title]);
      if (exists.rows.length === 0) {
        await client.query(`
          INSERT INTO projects (title, year_org, description, tags, arch_nodes, link_url, link_label, card_gradient, glyph, is_feature, sort_order)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        `, [
          p.title, p.year_org, p.description, JSON.stringify(p.tags), JSON.stringify(p.arch_nodes), p.link_url, p.link_label, p.card_gradient, p.glyph, p.is_feature, p.sort_order
        ]);
        console.log(`🌱 Seeded project "${p.title}" in PostgreSQL.`);
      }
    }

    // 4. Seed / Migrate experience
    const expCount = await client.query('SELECT COUNT(*) FROM experience');
    if (parseInt(expCount.rows[0].count) === 0) {
      for (const e of memoryStore.experience) {
        await client.query(`
          INSERT INTO experience (title, org, period, bullets, type, sort_order)
          VALUES ($1, $2, $3, $4, $5, $6)
        `, [
          e.title, e.org, e.period, JSON.stringify(e.bullets), e.type, e.sort_order
        ]);
      }
      console.log('🌱 Seeded default experience in PostgreSQL.');
    } else {
      const legacyNervesparks = await client.query(`SELECT id FROM experience WHERE title = 'Data Administrator' AND org ILIKE '%Nervesparks%'`);
      if (legacyNervesparks.rows.length > 0) {
        const e = memoryStore.experience[0];
        await client.query(`
          UPDATE experience SET title = $1, org = $2, period = $3, bullets = $4 WHERE id = $5
        `, [e.title, e.org, e.period, JSON.stringify(e.bullets), legacyNervesparks.rows[0].id]);
        console.log('🔄 Migrated Nervesparks experience entry to Software Engineer with NDA-safe systems.');
      }
    }

    // 5. Seed / Migrate skills
    const skillsCount = await client.query('SELECT COUNT(*) FROM skills');
    if (parseInt(skillsCount.rows[0].count) === 0) {
      for (const s of memoryStore.skills) {
        await client.query(`
          INSERT INTO skills (category, icon, skills, is_wide, sort_order)
          VALUES ($1, $2, $3, $4, $5)
        `, [
          s.category, s.icon, JSON.stringify(s.skills), s.is_wide, s.sort_order
        ]);
      }
      console.log('🌱 Seeded default skills in PostgreSQL.');
    } else {
      const legacySkills = await client.query(`SELECT 1 FROM skills WHERE category = 'Scraping / BI'`);
      if (legacySkills.rows.length > 0) {
        await client.query('DELETE FROM skills');
        for (const s of memoryStore.skills) {
          await client.query(`
            INSERT INTO skills (category, icon, skills, is_wide, sort_order)
            VALUES ($1, $2, $3, $4, $5)
          `, [
            s.category, s.icon, JSON.stringify(s.skills), s.is_wide, s.sort_order
          ]);
        }
        console.log('🔄 Migrated skills to updated Software Engineer & AI stack.');
      }
    }

    // 6. Seed certs (let PostgreSQL auto-generate serial ids to avoid duplicate key issues)
    const certsCount = await client.query('SELECT COUNT(*) FROM certs');
    if (parseInt(certsCount.rows[0].count) === 0) {
      for (const c of memoryStore.certs) {
        await client.query(`
          INSERT INTO certs (title, period_badge, verify_url, sort_order)
          VALUES ($1, $2, $3, $4)
        `, [
          c.title, c.period_badge, c.verify_url, c.sort_order
        ]);
      }
      console.log('🌱 Seeded default certs in PostgreSQL.');
    }

    // 7. Seed / Check resume
    const resumeRes = await client.query('SELECT pdf_url, pdf_data FROM resume WHERE id = 1');
    if (resumeRes.rows.length === 0) {
      const r = memoryStore.resume;
      await client.query(`
        INSERT INTO resume (id, pdf_url, summary, sections)
        VALUES (1, '/api/resume/file', $1, $2)
      `, [r.summary, JSON.stringify(r.sections || null)]);
      console.log('🌱 Seeded default resume in PostgreSQL.');
    } else {
      const row = resumeRes.rows[0];
      if (!row.pdf_data && (row.pdf_url.includes('resume_1786') || row.pdf_url.includes('uploads'))) {
        await client.query("UPDATE resume SET pdf_url = '/api/resume/file' WHERE id = 1");
        console.log('📄 Pointed resume pdf_url to persistent streaming endpoint /api/resume/file');
      }
    }

    // Reset all serial sequences to avoid duplicate key errors on next INSERT
    const serialTables = ['projects', 'experience', 'skills', 'certs', 'messages', 'users', 'page_views'];
    for (const table of serialTables) {
      await client.query(`SELECT setval(pg_get_serial_sequence('${table}', 'id'), COALESCE((SELECT MAX(id) FROM ${table}), 1))`);
    }

    client.release();
    console.log('✅ PostgreSQL database tables verified.');
  } catch (err) {
    isPostgresConnected = false;
    console.log('⚠️  PostgreSQL connection failed:', err.message);
    console.log('💡  Running with built-in high-performance in-memory engine. All CRUD & Admin APIs active!');
  }
}

module.exports = {
  pool: { query },
  initDb,
  getIsConnected: () => isPostgresConnected
};
