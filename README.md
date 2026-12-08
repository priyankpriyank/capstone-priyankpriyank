# NexTo – Local Peer-to-Peer E-Commerce Marketplace

**Capstone Project** — Priyank Vora (Student ID: `000922930`)

NexTo is a full-stack peer-to-peer e-commerce web application built with **React (Vite)**, **Node.js / Express**, and **PostgreSQL (Supabase)**, deployed live on **Render**.

---

## 🌐 Live Deployment

- **Frontend (Render Static Site)**: [https://nexto-client.onrender.com](https://nexto-client.onrender.com)
- **Backend API (Render Web Service)**: [https://nexto-api.onrender.com](https://nexto-api.onrender.com)
  - Health Check: `GET /api/health`
  - Database Health Check: `GET /api/health/db`
- **Default Administrator Account** (seeded automatically on startup):
  - **Email**: `admin@nexto.com`
  - **Password**: `P@ssw0rd1!`
  - **Admin Panel**: `/admin`

---

## ✨ Key Features Implemented (Weeks 1–13)

1. **Authentication & Security (`Req 1.1–1.5`)**: Registration with password complexity rules, bcrypt hashing (`12` rounds), JWT + HttpOnly cookie / Bearer token authentication, forgot/reset password flow, and RBAC (`Admin` vs `User`).
2. **User Profiles (`Req 2.1–2.3`)**: View profile with live active/sold listing stats, edit full name & email, and change password with current-password verification.
3. **Listings CRUD & Media (`Req 3.1–3.6`, `4.1–4.6`)**: Create listings with multi-photo upload (`multer`, min 1 photo required), browse active listings, view listing details, edit own listings, mark as sold/active, and delete own listings.
4. **Private Messaging (`Req 5.1–5.5`, `6.9`)**: Listing-anchored buyer-to-seller messaging with automatic **thread reuse** (`Req 5.2`), inbox view, thread replies, **AES-256-GCM encryption at rest**, and strict participant-only access control (admins blocked with `403 Forbidden`).
5. **Admin Moderation & Category Management (`Req 6.1–6.8`)**: View all users, deactivate/ban/reactivate accounts, view and delete any listing, and create/rename/deactivate marketplace categories (deactivated categories cannot be used for new listings).
6. **Search, Filter & Sort (`Req 7.1–7.3`)**: Parameterized server-side title search (`?search=`), category filter (`?category=`), and sorting (`?sort=price_asc|price_desc|newest|oldest`).
7. **Hardening & Accessibility (`NFR 1.1–4.2`)**: OWASP security headers, hidden `X-Powered-By`, sanitized error responses with no stack-trace leaks, responsive Vanilla CSS, and WCAG 1.4.3 contrast compliance.

---

## 🚀 Local Setup Instructions

### Prerequisites
- **Node.js** v18+ and **npm**
- **PostgreSQL** database (Supabase PostgreSQL connection string)

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/priyankpriyank/capstone-priyankpriyank.git
cd capstone-priyankpriyank

npm install
npm --prefix server install
npm --prefix client install
```

### 2. Configure Environment Variables

Create `server/.env`:
```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://<user>:<password>@<host>:5432/postgres
JWT_SECRET=your_super_secret_jwt_key
MESSAGE_ENCRYPTION_KEY=your_32_byte_or_passphrase_secret
CLIENT_URL=http://localhost:5173
```

Create `client/.env` (optional for local dev; defaults to `http://localhost:5000`):
```env
VITE_API_URL=http://localhost:5000
```

### 3. Run Development Servers
In two terminals:
```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm --prefix server run dev

# Terminal 2 — Frontend Client (http://localhost:5173)
npm --prefix client run dev
```

---

## 🧪 How to Run All Automated Tests

### 1. Backend Unit & API Integration Tests (Jest + Supertest)
```bash
npm test
```
Runs all **13 test suites** covering validators, security middleware, authentication, profiles, listings, search/filter/sort queries, encrypted messaging, admin moderation, and category administration.

### 2. Postman / Newman Automated API Collection (36 Requests)
```bash
npx newman run postman/NexTo_API_Collection.json
```
*(Configured by default to run against the live deployed API at `https://nexto-api.onrender.com`. Pass `--env-var baseUrl=http://localhost:5000` to target localhost).*

### 3. Frontend Automated E2E Tests (Katalon Recorder — 9 Flows)
Open **Katalon Recorder** in Chrome/Edge and load:
- `client/tests/katalon/NexTo_Katalon_Suite.json` (`FE-01` through `FE-09`)

See [docs/KATALON_TESTING_GUIDE.md](docs/KATALON_TESTING_GUIDE.md) for step-by-step instructions.

---

## 📚 Additional Documentation
- [Deployment Guide (Render + Supabase)](docs/DEPLOYMENT_GUIDE.md)
- [Katalon Frontend Testing Guide](docs/KATALON_TESTING_GUIDE.md)
- [Requirements Traceability Matrix](docs/REQUIREMENTS_TRACEABILITY_MATRIX.md)
- [Security & Accessibility Audit Report](docs/SECURITY_AND_ACCESSIBILITY_REPORT.md)
