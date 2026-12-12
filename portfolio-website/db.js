const { createHash } = require('crypto');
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
  const defaultPass = process.env.ADMIN_PASSWORD || '';
  memoryStore.users = defaultPass
    ? [{ id: 1, username: defaultUser, password_hash: await bcrypt.hash(defaultPass, 10) }]
    : [];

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
      year_org: "2026 · Full-stack",
      description: "I use an authenticated dashboard to publish projects, upload a résumé and read contact messages. PostgreSQL stores site content and uploaded PDFs.",
      tags: ["PostgreSQL", "JWT", "Vercel"],
      arch_nodes: ["Admin dashboard", "Authenticated API", "PostgreSQL"],
      link_url: "https://github.com/Yash13Agrawal/Portfolio",
      link_label: "github ↗",
      card_gradient: "linear-gradient(135deg, #8df5ed, #54d8f4)",
      glyph: "layout",
      is_feature: true,
      sort_order: 1
    },
    {
      id: 2,
      title: "Lung Cancer Detection",
      year_org: "Computer vision",
      description: "Used transfer learning with NASNetLarge on a dataset of 326 labeled lung CT images. The notebook resizes images with OpenCV and uses 66 images for validation and evaluation.",
      tags: ["NASNetLarge", "TensorFlow", "Keras", "OpenCV"],
      arch_nodes: ["Lung CT images", "OpenCV preprocessing", "NASNetLarge", "Evaluation"],
      link_url: "",
      link_label: "",
      card_gradient: "linear-gradient(135deg, #8df5ed, #54d8f4)",
      glyph: "pulse",
      is_feature: false,
      sort_order: 2
    },
    {
      id: 3,
      title: "Phishing Website Detection",
      year_org: "Machine learning",
      description: "Compared three classifiers on 11,055 website records with 30 URL and page features. A Flask app accepts a CSV and returns a file with a prediction for each row.",
      tags: ["XGBoost", "Flask", "MongoDB", "Docker"],
      arch_nodes: ["CSV upload", "Feature preprocessing", "Classification", "Prediction CSV"],
      link_url: "https://github.com/Yash13Agrawal/Phishing-Website-Detection-Using-Machine-Learning",
      link_label: "github ↗",
      card_gradient: "linear-gradient(135deg, #8df5ed, #54d8f4)",
      glyph: "shield",
      is_feature: false,
      sort_order: 3
    },
    {
      id: 4,
      title: "Myntra Review Scraper",
      year_org: "Data collection",
      description: "Collected prices, ratings and reviews using Selenium and BeautifulSoup. A Streamlit dashboard uses Plotly to compare average prices and ratings across products.",
      tags: ["Selenium", "MongoDB", "Plotly", "Streamlit"],
      arch_nodes: ["Product search", "Review collection", "MongoDB", "Dashboard"],
      link_url: "https://github.com/Yash13Agrawal/Myntra-Review-Scraper",
      link_label: "github ↗",
      card_gradient: "linear-gradient(135deg, #8df5ed, #54d8f4)",
      glyph: "search",
      is_feature: false,
      sort_order: 4
    },
    {
      id: 5,
      title: "Admission Predictor",
      year_org: "Regression",
      description: "Trained and evaluated a linear regression model on a 400-record graduate admission dataset using an 80/20 split. A Flask form estimates admission chance from seven inputs, including GRE, TOEFL, CGPA and research experience.",
      tags: ["Python", "scikit-learn", "Linear Regression", "Flask"],
      arch_nodes: ["Applicant inputs", "Linear regression", "Estimated admission chance"],
      link_url: "",
      link_label: "",
      card_gradient: "linear-gradient(135deg, #8df5ed, #54d8f4)",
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
        "Distributed web data collection :: <p class=\"exp-sys-lead\">Built a distributed platform that collects web data and streams results. Clients can process the first records while the rest of a job runs.</p><ul class=\"exp-sys-bullets\"><li>Used Redis to queue work and Apache Kafka to deliver results to multiple clients.</li><li>Used each domain’s history to choose how to fetch a page. Pages with structured data skip the model extraction step.</li></ul> :: FastAPI, Redis, Apache Kafka, PostgreSQL",
        "Automated machine learning :: <p class=\"exp-sys-lead\">Automated seven machine learning tasks, including forecasting, classification and anomaly detection. Analysts can review column meanings and approve targets before training.</p><ul class=\"exp-sys-bullets\"><li>Used chronological splits for forecasts, tuned models with Optuna and checked results against baselines before export.</li><li>Let analysts ask follow-up questions about the data and model results in plain English.</li></ul> :: Python, FastAPI, Optuna, PostgreSQL",
        "Document and CAD analysis :: <p class=\"exp-sys-lead\">Built an asynchronous pipeline that extracts structured fields from documents and engineering drawings. Reviewers can trace extracted values to the source material.</p><ul class=\"exp-sys-bullets\"><li>Used OpenCV to locate drawing regions and count symbols against the plan legend.</li><li>Saved review decisions so people can resume their work when a file is uploaded again.</li></ul> :: FastAPI, Celery, Redis, OpenCV"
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
      icon: "code",
      skills: ["Python", "SQL", "Java"],
      is_wide: false,
      sort_order: 1
    },
    {
      id: 2,
      category: "Backend & Distributed Systems",
      icon: "server",
      skills: ["FastAPI", "Apache Kafka", "Redis", "Celery", "Nginx", "REST / WebSocket / SSE"],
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

// Compare each field independently so CMS edits survive a content refresh.
async function refreshProjectDefaults(client, defaults) {
  const previous = {
    "Portfolio CMS": {
      year_org: "2026 · Full-Stack",
      description: "Full-stack personal portfolio platform and content management system built with Node.js, Express, and PostgreSQL. Features an end-to-end JWT-protected Admin Dashboard for live CRUD updates, binary PDF resume storage in PostgreSQL, visitor analytics, and email notification routing.",
      tags: ["Node.js", "Express", "PostgreSQL", "JWT", "Vercel", "Full-Stack"],
      arch_nodes: ["frontend ui", "express api", "jwt auth", "postgresql", "admin cms"]
    },
    "Lung Cancer Detection": {
      year_org: "2024 · Deep Learning",
      description: "NASNet deep learning computer-vision pipeline reading 10,000+ lung CT scans at 95%+ accuracy, deployed with a real-time diagnosis UI.",
      arch_nodes: [],
      link_url: "https://github.com/Yash13Agrawal",
      link_label: "github ↗"
    },
    "Phishing Website Detection": {
      year_org: "2024 · ML & Security",
      description: "End-to-end ML pipeline flagging phishing URLs across 30 engineered features using XGBoost + GridSearchCV at 97.8% accuracy, containerized with Flask & Docker.",
      tags: ["XGBoost", "MongoDB", "Flask", "Docker"],
      arch_nodes: []
    },
    "Myntra Review Scraper": {
      year_org: "2024 · Data & NLP",
      description: "Full-stack review extraction + sentiment analysis — Selenium scrapes live product reviews into MongoDB Atlas with interactive Plotly & Streamlit dashboards.",
      arch_nodes: []
    },
    "Admission Predictor": {
      year_org: "2024 · Machine Learning",
      description: "Supervised regression model forecasting graduate admission probability from academic profile metrics, with an interactive trends dashboard.",
      arch_nodes: [],
      link_url: "https://github.com/Yash13Agrawal",
      link_label: "github ↗"
    }
  };
  // The previous refresh also shipped default copy. Migrate either version.
  const recentlyPublished = {
    "Lung Cancer Detection": {
      description: "Trained a NASNet neural network on more than 10,000 lung CT images. An upload interface lets users inspect the model’s classification for a single image.",
      tags: ["NASNet", "TensorFlow", "Keras", "Medical AI"],
      arch_nodes: ["CT image", "Preprocessing", "NASNet", "Classification"]
    },
    "Admission Predictor": {
      description: "Used academic records to estimate a student’s probability of graduate admission. An interactive dashboard shows how predictions vary across academic profiles.",
      tags: ["Python", "scikit-learn", "Regression"],
      arch_nodes: ["Academic records", "Feature preparation", "Regression", "Dashboard"]
    },
    "Phishing Website Detection": {
      description: "Compared three classifiers on 11,055 website records using 30 URL and page features. A Flask app validates uploaded CSV files and returns a prediction for each row.",
      arch_nodes: ["CSV upload", "Validation", "Classification", "Predictions"]
    },
    "Myntra Review Scraper": {
      description: "Collected product prices, ratings and reviews with Selenium and BeautifulSoup. The dashboard compares prices and shows which products received the highest and lowest ratings."
    },
  };
  const reviewedDescriptions = {
    "Portfolio CMS": "I use an authenticated dashboard to publish projects, update my résumé and read contact messages. PostgreSQL stores both the site content and the downloadable PDF.",
    "Lung Cancer Detection": "Used transfer learning with NASNetLarge to classify 326 labeled lung CT images. The research notebook resizes images with OpenCV and evaluates the two-class model on 66 held-out images.",
    "Admission Predictor": "Trained a linear regression model on 400 graduate admission records. A Flask form uses seven inputs, including GRE, TOEFL, CGPA and research experience, to estimate an admission chance.",
  };
  const { rows } = await client.query('SELECT * FROM projects');
  const retiredTitles = new Set(['ai data analyst agent', 'diabetes prediction']);
  const retiredRows = rows.filter(row => retiredTitles.has(row.title.trim().toLowerCase()));
  if (retiredRows.length) {
    previous['Portfolio CMS'].is_feature = false;
    previous['Portfolio CMS'].sort_order = 4;
    previous['Lung Cancer Detection'].sort_order = 5;
    previous['Phishing Website Detection'].sort_order = 2;
    previous['Myntra Review Scraper'].sort_order = 3;
    previous['Admission Predictor'].sort_order = 6;
  }
  for (const row of rows) {
    const next = defaults.find(project => project.title === row.title);
    if (!next || !Object.prototype.hasOwnProperty.call(previous, row.title)) continue;
    const original = previous[row.title];
    original.card_gradient = 'linear-gradient(135deg, #a78bfa, #22d3ee)';
    const changes = [];
    const values = [row.id];
    const recent = recentlyPublished[row.title] || {};
    const fields = new Set([...Object.keys(original), ...Object.keys(recent)]);
    for (const key of fields) {
      const value = JSON.stringify(row[key]);
      const reviewed = key === 'description' && row[key] === reviewedDescriptions[row.title];
      if (!reviewed && value !== JSON.stringify(original[key]) && value !== JSON.stringify(recent[key])) continue;
      if (value === JSON.stringify(next[key])) continue;
      values.push(Array.isArray(next[key]) ? JSON.stringify(next[key]) : next[key]);
      changes.push(`${key} = $${values.length}`);
    }
    if (!changes.length) continue;
    // Recheck the original row in case an editor saved changes during initialization.
    values.push(JSON.stringify(row));
    await client.query(
      `UPDATE projects AS p SET ${changes.join(', ')} WHERE id = $1 AND to_jsonb(p) - 'created_at' = $${values.length}::jsonb - 'created_at'`,
      values
    );
  }

  for (const row of retiredRows) {
    await client.query(
      "DELETE FROM projects AS p WHERE id = $1 AND to_jsonb(p) - 'created_at' = $2::jsonb - 'created_at'",
      [row.id, JSON.stringify(row)]
    );
  }
}

// Test connection and initialize PostgreSQL or Fallback Mode
async function initDb() {
  await seedMemoryData();
  let client;
  try {
    client = await pool.connect();
    await client.query('BEGIN');
    // Serialize schema setup across serverless cold starts.
    await client.query('SELECT pg_advisory_xact_lock(17385129, 1)');
    const { rows: [newTables] } = await client.query(`
      SELECT to_regclass('projects') IS NULL AS projects,
             to_regclass('experience') IS NULL AS experience,
             to_regclass('skills') IS NULL AS skills,
             to_regclass('certs') IS NULL AS certs
    `);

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
        card_gradient VARCHAR(100) DEFAULT 'linear-gradient(135deg, #8df5ed, #54d8f4)',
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

    await client.query('CREATE TABLE IF NOT EXISTS portfolio_migrations (name TEXT PRIMARY KEY)');
    const refresh = await client.query(
      'INSERT INTO portfolio_migrations (name) VALUES ($1) ON CONFLICT DO NOTHING',
      ['portfolio-content-refresh-v1']
    );
    const refreshContent = refresh.rowCount === 1;

    // 1. Seed / Sync users
    const defaultUser = process.env.ADMIN_USERNAME || 'Yash_Agrawal';
    const defaultPass = process.env.ADMIN_PASSWORD || '';
    const usersCount = await client.query('SELECT COUNT(*) FROM users');
    if (usersCount.rows[0].count === '0' && defaultPass) {
      const hash = await bcrypt.hash(defaultPass, 10);
      await client.query('INSERT INTO users (username, password_hash) VALUES ($1, $2)', [defaultUser, hash]);
      console.log(`🌱 Seeded default user "${defaultUser}" in PostgreSQL.`);
    } else if (usersCount.rows[0].count !== '0') {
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

    // Seed defaults while creating a table. An empty existing table is an editor choice.
    if (newTables.projects) {
      for (const p of memoryStore.projects) {
        await client.query(`
          INSERT INTO projects (title, year_org, description, tags, arch_nodes, link_url, link_label, card_gradient, glyph, is_feature, sort_order)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        `, [
          p.title, p.year_org, p.description, JSON.stringify(p.tags), JSON.stringify(p.arch_nodes), p.link_url, p.link_label, p.card_gradient, p.glyph, p.is_feature, p.sort_order
        ]);
        console.log(`🌱 Seeded project "${p.title}" in PostgreSQL.`);
      }
    }

    if (refreshContent) {
      await client.query(`DELETE FROM projects WHERE title IN ('NexusScrape', 'ML Pipeline')`);
      await refreshProjectDefaults(client, memoryStore.projects);
    }

    // 4. Seed / Migrate experience
    if (newTables.experience) {
      for (const e of memoryStore.experience) {
        await client.query(`
          INSERT INTO experience (title, org, period, bullets, type, sort_order)
          VALUES ($1, $2, $3, $4, $5, $6)
        `, [
          e.title, e.org, e.period, JSON.stringify(e.bullets), e.type, e.sort_order
        ]);
      }
      console.log('🌱 Seeded default experience in PostgreSQL.');
    } else if (refreshContent) {
      const legacyNervesparks = await client.query(`SELECT id FROM experience WHERE title = 'Data Administrator' AND org ILIKE '%Nervesparks%'`);
      if (legacyNervesparks.rows.length > 0) {
        const e = memoryStore.experience[0];
        await client.query(`
          UPDATE experience SET title = $1, org = $2, period = $3, bullets = $4 WHERE id = $5
        `, [e.title, e.org, e.period, JSON.stringify(e.bullets), legacyNervesparks.rows[0].id]);
        console.log('🔄 Migrated Nervesparks experience entry to Software Engineer with NDA-safe systems.');
      }
    }

    if (refreshContent) {
      // Refresh the original entry or remove only the retired card from a later work history.
      const work = memoryStore.experience[0];
      const records = await client.query(
        "SELECT id, bullets FROM experience WHERE title = $1 AND org = $2 AND type = 'work'",
        [work.title, work.org]
      );
      const previousWorkHash = '1571b3115e961308380304749cd60ce8d69d457561e24bdd2afdbdddd7898f93';
      for (const row of records.rows) {
        if (!Array.isArray(row.bullets)) continue;
        const original = JSON.stringify(row.bullets);
        const bullets = createHash('sha256').update(original).digest('hex') === previousWorkHash
          ? work.bullets
          : row.bullets.filter(bullet => typeof bullet !== 'string' ||
            bullet.split(' :: ', 1)[0].trim().toLowerCase() !== 'llm fine-tuning and evaluation')
            .map(bullet => typeof bullet === 'string'
              ? bullet.replace('Built a platform with 10 services that collect web data and stream results.',
                'Built a distributed platform that collects web data and streams results.')
              : bullet);
        const updated = JSON.stringify(bullets);
        if (updated !== original) {
          await client.query('UPDATE experience SET bullets = $1 WHERE id = $2 AND bullets = $3::jsonb',
            [updated, row.id, original]);
        }
      }
    }

    // 5. Seed / Migrate skills
    if (newTables.skills) {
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

    if (refreshContent) {
      // Match the original category and list together. A custom CMS row keeps its content.
      const skillHistory = [
        {
          category: "Languages",
          defaults: [
            ["Programming languages", "code", false, ["Python", "SQL", "Java"]],
            ["Languages", "terminal", false, ["Python", "SQL", "Java", "JavaScript"]],
            ["Languages", "terminal", false, ["Python", "SQL", "Java"]]
          ]
        },
        {
          category: "Backend & Distributed Systems",
          defaults: [
            ["Backend & distributed systems", "server", false, ["FastAPI", "Apache Kafka", "Redis", "Celery", "Nginx"]],
            ["Backend / Data Infra", "⛁", false, ["FastAPI", "PostgreSQL", "MongoDB", "MySQL", "Redis", "Kafka", "REST APIs", "ETL / ELT", "Databricks"]]
          ]
        },
        {
          category: "AI, ML & Document Intelligence",
          defaults: [
            ["Applied AI & machine learning", "chip", true, ["Machine learning", "Neural networks", "Computer vision (OpenCV)", "Large language models (LLMs)", "Retrieval-augmented generation (RAG)", "Hyperparameter tuning (Optuna)"]],
            ["ML / Deep Learning", "🧠", false, ["TensorFlow", "Keras", "scikit-learn", "XGBoost", "CatBoost", "Prophet", "NASNet", "Pandas", "NumPy"]]
          ]
        },
        {
          category: "Databases & Scraping",
          defaults: [
            ["Databases & web scraping", "database", false, ["PostgreSQL", "MongoDB", "MySQL", "Selenium"]],
            ["Scraping / BI", "🕸", false, ["Selenium", "BeautifulSoup", "Scrapling", "Power BI", "Tableau", "Plotly"]]
          ]
        },
        {
          category: "DevOps & Cloud",
          defaults: [
            ["Cloud & delivery", "cloud", false, ["Docker", "GitHub Actions", "Google Cloud Storage", "Oracle Cloud Infrastructure"]],
            ["DevOps / Cloud", "🚀", true, ["Docker", "Docker Compose", "Nginx", "Git / GitHub", "Oracle Cloud Infrastructure"]]
          ]
        },
      ];
      for (const group of skillHistory) {
        const next = memoryStore.skills.find(s => s.category === group.category);
        for (const [category, icon, wide, labels] of group.defaults) {
          await client.query(`
            UPDATE skills SET category = $1, skills = $2,
              icon = CASE WHEN icon = $3 OR icon = '⌨' THEN $4 ELSE icon END,
              is_wide = CASE WHEN is_wide = $5 THEN $6 ELSE is_wide END
            WHERE category = $7 AND skills = $8::jsonb
          `, [next.category, JSON.stringify(next.skills), icon, next.icon, wide, next.is_wide,
            category, JSON.stringify(labels)]);
        }
      }
      // Customized groups can also contain retired skill labels.
      await client.query(`
        UPDATE skills AS s
        SET skills = COALESCE((
          SELECT jsonb_agg(label ORDER BY position)
          FROM jsonb_array_elements_text(s.skills) WITH ORDINALITY AS item(label, position)
          WHERE lower(trim(label)) <> ALL($1::text[])
        ), '[]'::jsonb)
        WHERE EXISTS (
          SELECT 1 FROM jsonb_array_elements_text(s.skills) AS item(label)
          WHERE lower(trim(label)) = ANY($1::text[])
        )
      `, [['js', 'javascript', 'node.js', 'nodejs', 'node js', 'express', 'express.js', 'expressjs', 'express js']]);
    }

    // 6. Seed certs (let PostgreSQL auto-generate serial ids to avoid duplicate key issues)
    if (newTables.certs) {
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

    await client.query('COMMIT');
    isPostgresConnected = true;
    console.log('✅ PostgreSQL database tables verified.');
  } catch (err) {
    isPostgresConnected = false;
    if (client) await client.query('ROLLBACK').catch(() => {});
    console.warn('PostgreSQL initialization failed:', err.message);
  } finally {
    client?.release();
  }
}

module.exports = {
  pool: { query },
  initDb,
  getIsConnected: () => isPostgresConnected
};
