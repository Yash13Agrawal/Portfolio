# Yash Agrawal — Full-Stack Portfolio & Admin CMS

A modern full-stack developer portfolio featuring a **Glassmorphism UI**, end-to-end **Pure PostgreSQL (Neon / Local Postgres)** persistence, a password-authenticated **Admin Control Center**, **Visitor Traffic Analytics**, database-persisted **PDF Resume streaming**, and automated **Email Notifications**.

---

## Features

- **Modern Glassmorphism UI**: Dark aurora theme, floating icon-pill navbar, interactive project filters, project case-study modal, and responsive mobile navigation.
- **Pure PostgreSQL Persistence**: 100% database-driven content (`profile`, `skills`, `experience`, `projects`, `certs`, `resume`, `messages`, `page_views`) using standard `pg` (compatible with **Neon.tech** free permanent PostgreSQL and local PostgreSQL).
- **Admin System Control Center (`/admin`)**:
  - Single-field password authentication secured with **Bcrypt.js** and **JWT** tokens.
  - Live CRUD management for Profile, Skills, Work Experience (with structured system cards), Education, Personal Projects, and Certifications.
- **Database-Persisted PDF Resume**: Uploaded PDF resumes are stored directly in PostgreSQL (`pdf_data`) and streamed via `GET /api/resume/file`, surviving serverless deployments and rebuilds.
- **Public Visitor Analytics**: Tracks visits (`POST /api/analytics/track`) across both Vercel Edge CDN and Node.js servers.
- **Email Notifications**: Sends contact form alerts via **Resend / Brevo HTTPS API (Port 443)** or **Nodemailer SMTP**.

---

## Technology Stack

| Layer | Technologies Used |
|---|---|
| **Frontend** | HTML5, Vanilla CSS3, JavaScript (ES6+) |
| **Backend** | Node.js, Express.js (`server.js`, `api/index.js`) |
| **Database** | Pure PostgreSQL (`pg` Pool — Neon.tech or Local Postgres) |
| **Auth & Security** | Bcrypt.js, JSON Web Tokens (`jsonwebtoken`), CORS |
| **Email Delivery** | Resend / Brevo HTTPS API or Nodemailer SMTP |
| **File Uploads** | Multer (Memory Storage -> PostgreSQL base64 stream) |
| **Hosting** | Vercel (Serverless + Edge CDN) + Neon.tech (Free Permanent PostgreSQL) |

---

## Repository Structure

```text
portfolio-website/
├── api/
│   └── index.js             # Vercel serverless entrypoint exporting Express app
├── routes/
│   └── api.js               # RESTful APIs (content, auth, CRUD, resume stream, analytics)
├── uploads/                 # Gitkeep directory (resumes persist in PostgreSQL)
├── admin.html               # Admin Dashboard UI
├── admin.css                # Admin Dashboard styles
├── admin.js                 # Admin Dashboard client logic
├── index.html               # Public portfolio landing page
├── style.css                # Portfolio stylesheet & responsive rules
├── script.js                # Dynamic PostgreSQL hydration, filters & case-study modal
├── server.js                # Express app, static hosting & serverless/local startup
├── db.js                    # PostgreSQL schema creation, auto-seeding & migrations
├── mailer.js                # HTTPS email API & SMTP dispatch helper
├── vercel.json              # Vercel rewrites & serverless bundle configuration
├── .env.example             # Environment variable template
└── Yash_Agrawal_Resume.pdf  # Default fallback PDF resume tracked in Git
```

---

## Environment Variables

Copy `.env.example` to `.env` for local development (never commit `.env`):

```env
PORT=3000

# Pure PostgreSQL (Local or Neon.tech)
DATABASE_URL=postgresql://username:password@ep-your-project.region.aws.neon.tech/neondb?sslmode=require

JWT_SECRET=replace_with_a_strong_random_jwt_secret
ADMIN_USERNAME=Yash_Agrawal
ADMIN_PASSWORD=replace_with_strong_admin_password

ADMIN_EMAIL=your_email@gmail.com
RESEND_API_KEY=re_your_resend_api_key
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_gmail_email@gmail.com
SMTP_PASS=your_gmail_app_password
```

---

## Quick Start (Local Development)

1. Install dependencies:
   ```bash
   cd portfolio-website
   npm install
   ```
2. Configure `.env` from `.env.example` with your local PostgreSQL or Neon.tech `DATABASE_URL`.
3. Start the server:
   ```bash
   npm start
   ```
4. Open:
   - Public Portfolio: `http://localhost:3000/`
   - Admin Dashboard: `http://localhost:3000/admin`

---

## 100% Free Permanent Deployment (Vercel + Neon.tech)

### 1. Create a Free Permanent PostgreSQL Database on Neon.tech
1. Sign up free at **[neon.tech](https://neon.tech)** (no credit card required, does not expire).
2. Create a new project (e.g., `portfolio-db`) and copy the **Connection String** (`postgresql://...?sslmode=require`).

### 2. Deploy to Vercel
1. Sign in at **[vercel.com](https://vercel.com)** with GitHub and import your `Portfolio` repository.
2. Set **Root Directory** to `portfolio-website`.
3. Under **Environment Variables**, add `DATABASE_URL`, `JWT_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_EMAIL`, and `RESEND_API_KEY` (or SMTP vars).
4. Click **Deploy**. On the first API request, `db.js` will automatically create all PostgreSQL tables and seed your portfolio data.

---

## REST API Reference

### Public Endpoints
- `GET /api/content` — Returns profile, personal projects, experience, education, skills, certifications, and resume metadata.
- `GET /api/resume` — Returns resume metadata.
- `GET /api/resume/file` — Streams the uploaded PDF resume directly from PostgreSQL (falls back to `Yash_Agrawal_Resume.pdf`).
- `POST /api/contact` — Saves visitor inquiry in PostgreSQL and sends email notification.
- `POST /api/analytics/track` — Logs anonymous page view into `page_views`.

### Admin Endpoints (`Authorization: Bearer <token>`)
- `POST /api/auth/login`, `GET /api/auth/verify`, `PUT /api/auth/password`
- `PUT /api/content/profile`
- `POST /api/projects`, `PUT /api/projects/:id`, `DELETE /api/projects/:id`
- `POST /api/experience`, `PUT /api/experience/:id`, `DELETE /api/experience/:id`
- `POST /api/skills`, `PUT /api/skills/:id`, `DELETE /api/skills/:id`
- `POST /api/certs`, `PUT /api/certs/:id`, `DELETE /api/certs/:id`
- `PUT /api/resume`, `POST /api/resume/upload`
- `GET /api/messages`, `PUT /api/messages/:id/read`, `DELETE /api/messages/:id`
- `GET /api/analytics`
