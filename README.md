# 🌿 Heng Coding Academy — Full-Stack Web Application

Full-stack web application for **Heng Coding Academy** (វិទ្យាស្ថានសរសេរកូដ ហេង), built with **Angular 22** (standalone components, signals, `httpResource`, reactive forms) and **Node.js + Express 5 + TypeScript + Prisma + SQLite**.

The original static HTML/CSS/JS landing page is preserved under `legacy/`.

---

## 📁 Project Structure

```text
heng-coding-academy/
├── frontend/                   # Angular 22 SPA (zoneless, standalone, signals)
│   ├── public/                 # Favicons, webmanifest, brand images
│   ├── proxy.conf.json         # Dev proxy: /api -> http://localhost:3000
│   └── src/app/
│       ├── core/               # Models, AuthService, ApiService, HTTP interceptor, guards
│       ├── layout/             # Responsive Header & Footer
│       ├── shared/             # CourseCard, CourseIcon, LeafLogo
│       └── pages/
│           ├── home/           # Migrated Khmer landing page (live courses from API)
│           ├── courses/        # Searchable course catalog + dynamic course detail page
│           ├── enroll/         # Free-trial enrollment & contact form
│           ├── auth/           # Student/Admin login & registration
│           ├── account/        # Student account & enrollment request tracker
│           └── admin/          # Admin dashboard, courses CRUD, enrollment pipeline
├── backend/                    # Express 5 + TypeScript REST API
│   ├── prisma/
│   │   ├── schema.prisma       # SQLite schema (User, Course, Enrollment)
│   │   └── seed.ts             # Seeds 6 initial courses + default admin account
│   └── src/
│       ├── app.ts              # Express app factory (Helmet, CORS, routes)
│       ├── server.ts           # HTTP server entrypoint
│       ├── auth.ts             # JWT signing & auth/admin middleware
│       ├── db.ts               # Prisma client
│       └── routes/             # auth, courses, enrollments, admin endpoints
└── legacy/                     # Original static HTML/CSS/JS landing page
```

---

## 🚀 Getting Started

### 1. Backend Setup

```bash
cd backend
cp .env.example .env      # already created for local dev
npm install
npm run db:setup          # generates Prisma client, pushes SQLite schema, seeds data
npm run dev               # starts API at http://localhost:3000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm start                 # starts Angular dev server at http://localhost:4200
```

Requests to `/api/*` are automatically proxied to `http://localhost:3000` via `frontend/proxy.conf.json`.

---

## 🔐 Default Admin Account (Local Dev)

Seeded by `npm run db:seed` (configured in `backend/.env`):

- **Email:** `admin@hengcoding.edu.kh`
- **Password:** `AdminPassword123!`
- **Admin Dashboard:** `http://localhost:4200/admin`

> Change `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` before deploying to production.

---

## 🔌 REST API Endpoints

### Public
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/courses` | List published courses |
| `GET` | `/api/courses/:slug` | Get course details by slug |
| `POST` | `/api/enrollments` | Submit free-trial enrollment or contact message |
| `POST` | `/api/auth/register` | Register a new student account |
| `POST` | `/api/auth/login` | Log in (student or admin) |

### Authenticated (`Bearer <token>`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/auth/me` | Get current user profile |
| `GET` | `/api/enrollments/mine` | List logged-in user's requests |

### Admin Only (`role === 'ADMIN'`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/admin/stats` | Dashboard metrics & recent requests |
| `GET/POST` | `/api/admin/courses` | List all courses / create course |
| `GET/PUT/DELETE` | `/api/admin/courses/:id` | Get / update / delete course |
| `GET` | `/api/admin/enrollments` | Paginated & filterable enrollment requests |
| `PATCH/DELETE` | `/api/admin/enrollments/:id` | Update status (`NEW`, `CONTACTED`, `ENROLLED`, `CANCELLED`) or delete |

---

## 🧪 Build & Test

```bash
# Backend build & API integration tests (Vitest + Supertest)
cd backend
npm run build
npm test

# Frontend production build
cd frontend
npm run build
```

---

## 🗄️ Switching Database Later

Because the backend uses Prisma, switching from SQLite to PostgreSQL or MySQL only requires updating `provider` in `backend/prisma/schema.prisma` and `DATABASE_URL` in `backend/.env`, then running `npx prisma migrate dev`.
