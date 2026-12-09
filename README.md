
# 🎓 CampusIQ
### AI Powered Campus Management System

An intelligent campus management platform built with **React, Node.js, and PostgreSQL**, including AI features for academic administration, student management, attendance, assignments, analytics, and communication.

![React](https://img.shields.io/badge/React-19-blue?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-API-green?logo=node.js)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-4.x-38BDF8?logo=tailwindcss)
![License](https://img.shields.io/badge/License-MIT-yellow)

</div>

---

# 📖 Overview

CampusIQ is a modern AI-powered Campus Management System designed to digitize academic operations and improve communication between students, faculty, and administrators.

The platform combines traditional campus management features with AI assistance, analytics dashboards, real-time notifications, and secure authentication.

---

# ✨ Features

## 👨‍🎓 Student Portal

- Student Dashboard
- Attendance Tracking
- Assignment Upload
- Notice Board
- Events
- Complaints
- AI Chatbot
- Analytics
- Profile Management
- Security Settings
- Notifications

---

## 👨‍🏫 Faculty Portal

- Faculty Dashboard
- Attendance Management
- Assignment Management
- Student Management
- Events
- Notice Management
- Analytics
- AI Assistant
- Profile & Settings

---

## 👨‍💼 Admin Portal

- Dashboard
- Student Management
- Faculty Management
- Course Management
- Department Management
- Registration Approval
- Attendance Analytics
- Complaint Resolution
- Notice Management
- Event Management
- Reports
- Database Information
- Backup Management
- System Configuration

---

# 🤖 AI Features

- AI Chat Assistant
- Smart Campus Queries
- AI Powered Analytics
- Intelligent Dashboard
- Automated Notifications
- AI Ready Architecture

---

# 🔐 Authentication

- JWT Authentication
- Role Based Access Control
- Student Login
- Faculty Login
- Admin Login
- Registration Approval Workflow
- Authenticated Password Change
- Profile Management

---

# 📊 Modules

- Authentication
- Dashboard
- Student Management
- Faculty Management
- Attendance
- Assignment Management
- Notice Board
- Events
- Complaints
- Notifications
- Settings
- Reports
- Analytics
- AI Chatbot

---

# 🏗 Tech Stack

## Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- React Router
- Lucide Icons

---

## Backend

- Node.js
- PostgreSQL (Neon)
- JWT Authentication
- Multer
- bcrypt
- REST APIs

---

## Database

The backend stores the existing collection-shaped records as JSONB in a
PostgreSQL table named `campusiq_records`. The table and indexes are created
automatically on first database access. Collections include users, students,
faculty, courses, attendance, complaints, notices, events, departments, and
registration requests.

---

# 📂 Project Structure

```
CampusIQ
│
├── public
├── server
│   ├── config
│   ├── middleware
│   ├── routes
│   ├── services
│   └── uploads
│
├── src
│   ├── components
│   ├── pages
│   ├── hooks
│   ├── contexts
│   ├── integrations
│   ├── layouts
│   ├── modules
│   └── utils
│
├── uploads
├── package.json
└── README.md
```

---

# 🚀 Installation

Clone the repository

```bash
git clone https://github.com/adhikarisoumyajit8-star/CampuAi.git
```

Go into the project

```bash
cd CampuAi
```

Install dependencies

```bash
npm ci
```

Create `.env` by copying `.env.example`. Set `DATABASE_URL` to the connection
string from your Neon dashboard. Keep this value private and do not commit `.env`.
Generate a unique auth secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Put the generated value in `AUTH_SECRET` in `.env`.

Initialize the PostgreSQL schema, seed demo accounts, and start the app:

```bash
npm run seed:demo
npm run dev
```

Open [http://localhost:8080](http://localhost:8080).

### Local demo accounts

Use these credentials only with a local development database:

| Role | Email |
| --- | --- |
| Student | `demo.student@campusiq.demo` |
| Faculty | `demo.faculty@campusiq.demo` |
| Admin | `demo.admin@campusiq.demo` |

**Password for all three accounts:** `CampusIQ@Demo2026`

Production login rejects `@campusiq.demo` accounts, and the demo seeder refuses
to run in production. Create real user accounts for a deployed environment.
New student and faculty registrations remain pending until an administrator
approves them. Self-service password recovery is disabled until verified email
delivery is configured; users should contact a campus administrator.

---

# ☁️ Production Deployment

The frontend is deployed to Vercel and the Node.js API to Render. Neon remains
the PostgreSQL provider, and Cloudflare R2 stores uploaded files in a private
bucket.

1. Create a private R2 bucket and an API token with object read/write access.
2. Deploy the Vite app to Vercel once to obtain its production origin. The API
   will not work until the Render service is configured in the next steps.
3. Create a Render Web Service from `render.yaml`. Set `DATABASE_URL` to the
   Neon connection string, `CLIENT_ORIGINS` to the exact Vercel origin(s), and
   the four `R2_*` values from Cloudflare. Render generates `AUTH_SECRET`.
   Set `GEMINI_API_KEY` if you intend to enable the AI endpoint.
4. Copy the Render service URL, set Vercel's `VITE_API_BASE_URL` to
   `https://<render-service>.onrender.com/api`, and redeploy the frontend.
5. To enable the AI assistant, set `GEMINI_API_KEY` in the Render service's
   environment. Keep it server-side; never add it to Vercel or frontend `.env`.
   Redeploy the API after changing the value.
6. Bootstrap a real admin from the project directory using PowerShell. Set
   `ADMIN_EMAIL`, `ADMIN_PASSWORD` (at least 12 characters), and optionally
   `ADMIN_NAME` in the shell, run `npm run seed:admin`, then remove those
   temporary environment variables.
7. Confirm the Render health endpoint at
   `https://<render-service>.onrender.com/api/health`.

Do not run `npm run seed:demo` against the production database. The database
already used for local testing may contain demo records; demo logins are
blocked in production, but remove test records before using that database for
real campus data. Keep all database, auth, and R2 credentials in Render's
environment settings, never in Vercel or frontend variables.

Uploads are stored in a private R2 bucket and download URLs expire after one
hour. Render's free service may sleep when idle; choose an always-on plan if
the production app requires uninterrupted availability.

The AI endpoint sends role-scoped campus context to Gemini when
`GEMINI_API_KEY` is configured. Confirm your institution's data-sharing
requirements before enabling it with real student data.

---

# 🔒 Security

- Password Hashing (scrypt)
- JWT Authentication
- Protected APIs
- Role Based Authorization
- Input Validation
- Secure Password Update

---

# 📸 Screenshots

## Login

> Add screenshot here

```
docs/screenshots/login.png
```

---

## Dashboard

> Add screenshot here

```
docs/screenshots/dashboard.png
```

---

## Attendance

> Add screenshot here

```
docs/screenshots/attendance.png
```

---

## Settings

> Add screenshot here

```
docs/screenshots/settings.png
```

---

# 🛣 Roadmap

- AI Attendance Prediction
- AI Result Analytics
- Smart Timetable Generator
- Parent Portal
- Mobile Application
- Email Notifications
- Push Notifications
- Cloud Deployment
- Docker Support

---

---


