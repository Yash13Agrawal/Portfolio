# ⚡ Yash Agrawal — Full-Stack Portfolio & Admin System Control Center

A state-of-the-art, high-performance full-stack developer portfolio featuring a **Cyberpunk Glassmorphism UI**, dynamic **Supabase PostgreSQL** data persistence, password-authenticated **Admin Control Center**, real-time **Public Visitor Traffic Tracking**, and automated **Email Notifications**.

---

## ✨ Features

- 🎨 **Cyberpunk Glassmorphism UI**: Curated dark theme, vibrant neon gradients, smooth micro-interactions, responsive typography, and mobile-optimized layouts.
- 🗄️ **Supabase PostgreSQL Integration**: Fully persistent storage for all portfolio data (Profile, Projects, Experience, Skills, Certifications, Resume details, Contact Messages, Visitor Traffic Logs).
- 🔒 **Admin System Control Center**:
  - Simplified single-field password authentication.
  - Secured with **Bcrypt.js** password hashing & 7-day **JSON Web Tokens (JWT)**.
  - Interactive **Show/Hide Password** toggles (`👁️` / `🙈`).
- 📈 **Public Visitor Traffic Analytics**: Automatically logs visitor IP addresses, User-Agent (browser/device), visited paths, referrer sources, and timestamps.
- 📩 **Automated Contact Form Notifications**: Instant email notification delivered to `yashagrawal13032004@gmail.com` on contact inquiry submission using **Resend HTTPS API (Port 443)** or **Nodemailer SMTP**.
- 📄 **PDF Resume Manager**: Downloadable PDF resume support with automatic cloud fallback to Git-backed resume PDF (`/uploads/Yash_Agrawal_Resume.pdf`).
- 🔄 **Automatic Database Seeding & Sequence Sync**: On startup, PostgreSQL automatically initializes missing tables, seeds default data, and aligns primary key serial sequences (`setval`) to prevent duplicate key constraint collisions.

---

## 🛠️ Technology Stack

| Layer | Technologies Used |
|---|---|
| **Frontend** | HTML5, Vanilla CSS3 (Custom Design System), JavaScript (ES6+ Modules) |
| **Backend Engine** | Node.js, Express.js |
| **Database** | Supabase PostgreSQL (`node-postgres` pooler adapter with SSL) |
| **Security & Auth** | Bcrypt.js, JSON Web Tokens (`jsonwebtoken`), CORS |
| **Email Delivery** | Resend HTTPS API (Port 443) / Nodemailer SMTP |
| **File Handling** | Multer (PDF Resume Uploads) |
| **Cloud Hosting** | Render.com (Web Service) + Supabase (Cloud Database) |

---

## 📁 Repository Structure

```text
portfolio-website/
├── admin.html               # Admin Dashboard Control Center UI
├── admin.css                # Admin Panel styling & glassmorphism components
├── admin.js                 # Admin Panel logic, tab management & CRUD API calls
├── index.html               # Main public portfolio landing page
├── style.css                # Global portfolio stylesheet & design tokens
├── script.js                # Public portfolio dynamic rendering & contact form handler
├── server.js                # Express server, static middleware, visitor tracking & routing
├── db.js                    # PostgreSQL pool, schema initialization, auto-seeding & sequence sync
├── mailer.js                # Resend HTTPS API & Nodemailer email dispatch helper
├── routes/
│   └── api.js               # RESTful API endpoints for authentication, content CRUD & analytics
├── uploads/                 # Storage directory for downloadable & uploaded PDF resumes
│   └── Yash_Agrawal_Resume.pdf
├── .env.example             # Template for required environment variables
└── README.md                # System documentation
```

---

## 🔑 Environment Variables

Create a `.env` file in the project root directory using the template below:

```env
PORT=3000

# Supabase PostgreSQL IPv4 Pooler Connection String
DATABASE_URL=postgresql://postgres.ussskapkvhhzriqroeos:C3bjFdVWRteXeYU9@aws-0-ap-south-1.pooler.supabase.com:5432/postgres

# Security & Admin Authentication
JWT_SECRET=yash_portfolio_super_secret_jwt_key_2026
ADMIN_USERNAME=Yash_Agrawal
ADMIN_PASSWORD=admin123

# Target Recipient Email
ADMIN_EMAIL=yashagrawal13032004@gmail.com

# Recommended HTTPS Email API (Bypasses Render outbound SMTP blocks)
RESEND_API_KEY=re_your_resend_api_key

# Standard SMTP Options (Fallback for Local Host)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=yashagrawal13032004@gmail.com
SMTP_PASS=your_gmail_app_password
```

---

## 🚀 Quick Start (Local Development)

### 1. Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)

### 2. Installation
Clone the repository and install dependencies:

```bash
git clone https://github.com/Yash13Agrawal/Portfolio.git
cd Portfolio/portfolio-website
npm install
```

### 3. Environment Configuration
Copy `.env.example` to `.env` and fill in your Supabase connection string and email credentials:

```bash
cp .env.example .env
```

### 4. Start the Application
Run the application server:

```bash
npm start
```

Open your browser:
- 🌐 **Public Portfolio**: `http://localhost:3000/`
- 🔒 **Admin Control Center**: `http://localhost:3000/admin.html`

---

## ☁️ Free Cloud Deployment Guide

### Step 1: Push Code to GitHub
Ensure all your project files are committed and pushed to your GitHub repository:

```bash
git add .
git commit -m "feat: complete portfolio & admin panel deployment setup"
git push origin main
```

### Step 2: Deploy Backend & Web App on Render.com
1. Log in to **[Render.com](https://render.com)** using your GitHub account.
2. Click **New +** > **Web Service**.
3. Connect your **Portfolio** repository.
4. Set the build parameters:
   - **Name**: `yash-portfolio`
   - **Root Directory**: `portfolio-website`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Instance Type**: `Free`
5. Under **Environment Variables**, add the environment variables specified in `.env`.
6. Click **Create Web Service**.

Your portfolio will be live at `https://yash-portfolio.onrender.com` with HTTPS encryption!

---

## 📡 REST API Reference

### Public Endpoints
- `GET /api/content` — Fetches complete portfolio content (Profile, Projects, Experience, Skills, Certs, Resume).
- `POST /api/contact` — Submits visitor contact form inquiry and triggers email notification.

### Authentication Endpoints
- `POST /api/auth/login` — Authenticates admin via password and returns JWT token.
- `GET /api/auth/me` — Validates current JWT session.
- `POST /api/auth/change-password` — Updates admin password hash.

### Protected Admin CRUD Endpoints (Requires `Authorization: Bearer <token>`)
- `PUT /api/content/profile` — Update Profile & Hero information.
- `POST /api/projects` \| `PUT /api/projects/:id` \| `DELETE /api/projects/:id` — Manage Projects.
- `POST /api/experience` \| `PUT /api/experience/:id` \| `DELETE /api/experience/:id` — Manage Work & Education.
- `POST /api/skills` \| `PUT /api/skills/:id` \| `DELETE /api/skills/:id` — Manage Skills Arsenal.
- `POST /api/certs` \| `PUT /api/certs/:id` \| `DELETE /api/certs/:id` — Manage Certifications.
- `PUT /api/resume` \| `POST /api/resume/upload` — Update Resume details and upload PDF file.
- `GET /api/messages` \| `PUT /api/messages/:id/read` \| `DELETE /api/messages/:id` — Manage Contact Inbox.
- `GET /api/analytics` — Fetch Visitor Traffic statistics and real-time page view logs.

---

## 📜 License

This project is open-source and available under the **MIT License**.
