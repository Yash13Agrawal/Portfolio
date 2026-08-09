const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const rawConnectionString = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/portfolio_db';
const isCloudOrSsl = rawConnectionString.includes('supabase') || rawConnectionString.includes('sslmode') || rawConnectionString.includes('neon') || rawConnectionString.includes('.co') || rawConnectionString.includes('.tech');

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
    name: 'YASH AGRAWAL',
    role: 'Data Scientist & ML Engineer',
    hero_desc: 'I turn messy, hostile, large-scale data into systems that think for themselves — 21+ microservices running in production right now.',
    rotator: ["autonomous ML pipelines", "distributed data platforms", "web-scale scraping engines", "LLM-powered systems"],
    location: 'Noida, India',
    email: 'yashagrawal13032004@gmail.com',
    phone: '+91 91930 65160',
    github: 'https://github.com/Yash13Agrawal',
    linkedin: 'https://linkedin.com/in/yash4grawal',
    metrics: [
      { count: 21, suffix: "+", label: "Microservices in production" },
      { count: 100, suffix: "K+", label: "Records under management" },
      { count: 97.8, suffix: "%", decimal: 1, label: "Best model accuracy" },
      { count: 5, suffix: "", label: "Industry certifications" }
    ],
    about_lede: 'Most people clean data. I build the machines that clean, understand and act on it — end to end, in production.',
    about_body: 'At Nervesparks I own multi-tenant PostgreSQL infrastructure with 100,000+ records and have shipped two platform-scale systems: a 14-microservice distributed scraping engine and a 21-microservice autonomous ML pipeline. Before that, I trained deep learning models that read CT scans and caught phishing sites.'
  };

  memoryStore.projects = [
    {
      id: 1,
      title: "NexusScrape",
      year_org: "2026 · Nervesparks",
      description: "A production-grade distributed scraping platform I architected and led at Nervesparks — 14 microservices behind an Nginx gateway, wired together with Kafka and Redis. Jobs escalate through a 3-tier fetch ladder with weighted proxy rotation and TLS fingerprint spoofing to defeat DataDome, Imperva & Cloudflare. An optional Google Gemini AutoParse layer extracts goal-templated JSON with JSON-LD fast-path.",
      tags: ["Kafka", "Redis", "Nginx", "FastAPI", "PostgreSQL", "Docker", "Gemini AI"],
      arch_nodes: ["api", "kafka + redis", "3-tier fetch", "gemini (opt-in)", "structured data"],
      link_url: "",
      link_label: "",
      card_gradient: "linear-gradient(135deg, #a78bfa, #22d3ee)",
      glyph: "⛁",
      is_feature: true,
      sort_order: 1
    },
    {
      id: 2,
      title: "ML Pipeline",
      year_org: "2026 · Nervesparks",
      description: "A production-style automated machine learning and analytics platform I designed to turn raw tabular data into standard business calculations, trained models, and grounded answers with minimal human input. Built as a FastAPI modular monolith, it runs a 6-layer pipeline for ingestion, semantic understanding, preparation, Standard Calculation, ML planning/training, and chat inference across CSV, Excel, JSON, and Parquet datasets.",
      tags: ["FastAPI", "Python", "PostgreSQL", "Redis", "scikit-learn", "Google Gemini", "Docker"],
      arch_nodes: ["upload + profiling", "semantic inference", "data prep", "5-model ML training", "chat + inference"],
      link_url: "",
      link_label: "",
      card_gradient: "linear-gradient(135deg, #0f766e, #38bdf8)",
      glyph: "▦",
      is_feature: true,
      sort_order: 2
    },
    {
      id: 3,
      title: "Lung Cancer Detection",
      year_org: "2024",
      description: "NASNet deep learning model reading 10,000+ CT scans at 95%+ accuracy, deployed with a real-time diagnosis UI.",
      tags: ["NASNet", "TensorFlow", "Keras", "Medical AI"],
      arch_nodes: [],
      link_url: "https://github.com/Yash13Agrawal",
      link_label: "github ↗",
      card_gradient: "linear-gradient(135deg, #22d3ee, #34d399)",
      glyph: "⌬",
      is_feature: false,
      sort_order: 3
    },
    {
      id: 4,
      title: "Phishing Detection",
      year_org: "2024",
      description: "ML pipeline flagging phishing sites from 30 URL features — XGBoost + GridSearchCV at 97.8% accuracy, shipped with Flask & Docker.",
      tags: ["XGBoost", "MongoDB", "Flask", "Docker"],
      arch_nodes: [],
      link_url: "https://github.com/Yash13Agrawal/Phishing-Website-Detection-Using-Machine-Learning",
      link_label: "github ↗",
      card_gradient: "linear-gradient(135deg, #f87171, #f472b6)",
      glyph: "⛨",
      is_feature: false,
      sort_order: 4
    },
    {
      id: 5,
      title: "Myntra Review Scraper",
      year_org: "2024",
      description: "Full-stack review extraction + sentiment analysis — Selenium scrapes live reviews into MongoDB Atlas, Plotly dashboards tell the sentiment story.",
      tags: ["Selenium", "MongoDB", "Plotly", "Streamlit"],
      arch_nodes: [],
      link_url: "https://github.com/Yash13Agrawal/Myntra-Review-Scraper",
      link_label: "github ↗",
      card_gradient: "linear-gradient(135deg, #fbbf24, #f87171)",
      glyph: "⌘",
      is_feature: false,
      sort_order: 5
    },
    {
      id: 6,
      title: "Admission Predictor",
      year_org: "2024",
      description: "Regression model predicting admission probability at 88% accuracy, with an interactive trends dashboard.",
      tags: ["Python", "scikit-learn", "Regression"],
      arch_nodes: [],
      link_url: "",
      link_label: "",
      card_gradient: "linear-gradient(135deg, #34d399, #22d3ee)",
      glyph: "✦",
      is_feature: false,
      sort_order: 6
    }
  ];

  memoryStore.experience = [
    {
      id: 1,
      title: "Data Administrator",
      org: "@ Nervesparks, Delhi",
      period: "Jan 2026 — Present",
      bullets: [
        "Own multi-tenant PostgreSQL infrastructure — 100K+ records, tuned for integrity, security and query speed.",
        "Architected & led NexusScrape: a 14-microservice distributed scraping platform (FastAPI, Kafka, Redis, Nginx) with a 3-tier fetch ladder, weighted proxy rotation, DataDome / Imperva / Cloudflare bypass, and an optional Gemini AutoParse layer — live pages in ~1.2s.",
        "Built the Auto ML Agent: 21-microservice, 6-layer autonomous ML pipeline — LLM-assisted profiling → type-aware cleaning → anomaly/RFM/drift scoring → multi-model training (XGBoost, CatBoost, Prophet, KMeans) — fronted by LLM query routing with sub-200ms analytics chat.",
        "Designed the event-driven backbone (Kafka + Redis) that keeps both platforms fast and fault-tolerant under load."
      ],
      type: "work",
      sort_order: 1
    },
    {
      id: 2,
      title: "MCA, Data Science",
      org: "@ Bennett University",
      period: "Oct 2024 — Apr 2026",
      bullets: ["Advanced ML, predictive modelling, big-data tooling and statistical analysis."],
      type: "education",
      sort_order: 2
    },
    {
      id: 3,
      title: "BCA, Computer Science",
      org: "@ RMPS State University, Aligarh",
      period: "2021 — 2024",
      bullets: ["Foundations: software development, databases, algorithms."],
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
      icon: "⌨",
      skills: ["Python", "SQL", "Java"],
      is_wide: false,
      sort_order: 1
    },
    {
      id: 2,
      category: "ML / Deep Learning",
      icon: "🧠",
      skills: ["TensorFlow", "Keras", "scikit-learn", "XGBoost", "CatBoost", "Prophet", "NASNet", "Pandas", "NumPy"],
      is_wide: false,
      sort_order: 2
    },
    {
      id: 3,
      category: "Backend / Data Infra",
      icon: "⛁",
      skills: ["FastAPI", "PostgreSQL", "MongoDB", "MySQL", "Redis", "Kafka", "REST APIs", "ETL / ELT", "Databricks"],
      is_wide: false,
      sort_order: 3
    },
    {
      id: 4,
      category: "Scraping / BI",
      icon: "🕸",
      skills: ["Selenium", "BeautifulSoup", "Scrapling", "Power BI", "Tableau", "Plotly"],
      is_wide: false,
      sort_order: 4
    },
    {
      id: 5,
      category: "DevOps / Cloud",
      icon: "🚀",
      skills: ["Docker", "Docker Compose", "Nginx", "Git / GitHub", "Oracle Cloud Infrastructure"],
      is_wide: true,
      sort_order: 5
    }
  ];

  memoryStore.resume = {
    id: 1,
    pdf_url: "Yash_Agrawal_Resume.pdf",
    summary: "Data Scientist & ML Engineer specializing in distributed data platforms, autonomous machine learning pipelines, and scale scraping platforms."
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
        icon VARCHAR(20) DEFAULT '⚡',
        skills JSONB NOT NULL,
        is_wide BOOLEAN DEFAULT FALSE,
        sort_order INT DEFAULT 0
      );
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS certs (
        id SERIAL PRIMARY KEY,
        title VARCHAR(250) NOT NULL,
        period_badge VARCHAR(50) DEFAULT '✓',
        verify_url TEXT,
        sort_order INT DEFAULT 0
      );
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS resume (
        id INT PRIMARY KEY DEFAULT 1,
        pdf_url TEXT DEFAULT '/uploads/Yash_Agrawal_Resume.pdf',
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

    // 2. Seed profile
    const profileCount = await client.query('SELECT COUNT(*) FROM profile');
    if (parseInt(profileCount.rows[0].count) === 0) {
      const p = memoryStore.profile;
      await client.query(`
        INSERT INTO profile (id, name, role, hero_desc, rotator, location, email, phone, github, linkedin, metrics, about_lede, about_body)
        VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      `, [
        p.name, p.role, p.hero_desc, JSON.stringify(p.rotator), p.location, p.email, p.phone, p.github, p.linkedin, JSON.stringify(p.metrics), p.about_lede, p.about_body
      ]);
      console.log('🌱 Seeded default profile in PostgreSQL.');
    }

    // 3. Seed projects (let PostgreSQL auto-generate serial ids to avoid duplicate key issues)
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

    // 4. Seed experience (let PostgreSQL auto-generate serial ids to avoid duplicate key issues)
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
    }

    // 5. Seed skills (let PostgreSQL auto-generate serial ids to avoid duplicate key issues)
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
    const resumeRes = await client.query('SELECT pdf_url FROM resume WHERE id = 1');
    if (resumeRes.rows.length === 0) {
      const r = memoryStore.resume;
      await client.query(`
        INSERT INTO resume (id, pdf_url, summary, sections)
        VALUES (1, '/uploads/Yash_Agrawal_Resume.pdf', $1, $2)
      `, [r.summary, JSON.stringify(r.sections || null)]);
      console.log('🌱 Seeded default resume in PostgreSQL.');
    } else {
      const currentUrl = resumeRes.rows[0].pdf_url;
      if (currentUrl.includes('resume_1786') || currentUrl === 'Yash_Agrawal_Resume.pdf') {
        await client.query("UPDATE resume SET pdf_url = '/uploads/Yash_Agrawal_Resume.pdf' WHERE id = 1");
        console.log('📄 Reset resume pdf_url to default Git-backed PDF /uploads/Yash_Agrawal_Resume.pdf');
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
