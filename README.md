# AuthSecure - User Authentication System

**Secure Access. Seamless Experience.**

- **Live Website:** https://authsecure-mern.onrender.com
- **GitHub Repository:** https://github.com/nitinkr21nv/AuthSecure-MERN

AuthSecure is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) user authentication and role-based authorization application built for college full-stack coursework. It implements secure signup, login, `bcrypt` password hashing, JSON Web Token (JWT) authentication via `HttpOnly` cookies, token expiration, logout, protected user dashboards, and an admin authorization console—deployed live on Render with MongoDB Atlas cloud persistence.

---

## Live Deployment Architecture

- **Hosting Platform:** Render Web Service (`Free` plan) serving both the compiled Vite React frontend (`client/dist`) and the Express.js REST API (`/api/*`) from a single HTTPS origin (`https://authsecure-mern.onrender.com`).
- **Cloud Database:** MongoDB Atlas (`M0` free shared cluster) connected via `MONGODB_URI` so registration, login, and user records persist independently of any local machine.
- **Production Security Configuration:**
  - `app.set('trust proxy', 1)` for Render reverse-proxy IP resolution and rate limiting.
  - Same-origin `HttpOnly`, `Secure`, `SameSite=Lax` JWT cookies (`auth_token`) + double-submit `csrf_token` / `X-CSRF-Token` validation + `Origin` checks.
  - Helmet Content Security Policy (CSP) configured to allow self-hosted assets, Google Fonts, and inline SVG favicon.
  - Blueprint specification documented in [render.yaml](render.yaml).

---

## Assignment Objectives

Implemented from `Auth.docx` primary requirements:

**Mandatory Requirements:**
1. User registration with client-side and server-side validation.
2. Password hashing using `bcrypt` (work factor `12`).
3. Login with email and password verification (`bcrypt.compare`).
4. JWT generation after successful login (stored in `HttpOnly` cookies).
5. Protected dashboard routes enforced by JWT middleware (`protect`) and React route guards.
6. Logout functionality clearing authentication cookies and resetting frontend session state.
7. Protected dashboard displaying real authenticated user information from MongoDB.

**Bonus Requirements:**
1. JWT token expiration (`JWT_EXPIRES_IN=1h`) with automatic expired-session handling and redirect to `/login`.
2. Role-based authorization (`authorizeRoles('admin')`) protecting `/api/admin/users` and the `/admin` Admin Console.

---

## Features

- **Registration (`/register`)**: Full name, normalized email, password strength meter (5-criteria checklist), confirm password, visibility toggles, duplicate email handling (`409 Conflict`), and server-enforced `role: "user"`.
- **Login (`/login`)**: Email/password validation, generic invalid-credentials messaging (`401 Unauthorized`), password visibility toggle, session-expiration notices, and automatic redirect for already-authenticated users.
- **Protected User Dashboard (`/dashboard`)**: Live profile fetched from `GET /api/dashboard` displaying Full Name, Email Address, User ID (with copy action), Account Role, Account Created timestamp, Last Login timestamp, Authentication Status, and JWT session window.
- **Admin Console (`/admin`)**: Accessible only to authenticated `admin` accounts; displays account summary counts and a searchable directory of registered users without exposing password hashes.
- **Error & State Views**: Dedicated `403 Unauthorized` (`/unauthorized`), `404 Not Found` (`*`), loading indicators, empty states, and network error retry handling.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 6, JavaScript (ES Modules), React Router DOM 7, Axios, React Context API, CSS Custom Properties, Lucide React |
| **Backend** | Node.js, Express.js 4, Mongoose 8, MongoDB, `bcrypt`, `jsonwebtoken`, `cookie-parser`, `cors`, `helmet`, `express-rate-limit`, `dotenv` |
| **Testing** | Node.js built-in test runner (`node --test`), native `fetch`, Playwright headless browser E2E verification |

---

## Project Structure

```text
Assignment 6/
├── client/
│   ├── src/
│   │   ├── components/       # AuthLayout, Navbar, PasswordInput, PasswordStrength
│   │   ├── context/          # AuthContext (session hydration, login, register, logout)
│   │   ├── pages/            # LoginPage, RegisterPage, DashboardPage, AdminDashboardPage, UnauthorizedPage, NotFoundPage
│   │   ├── routes/           # ProtectedRoute, AdminRoute, PublicOnlyRoute
│   │   ├── services/         # Axios instance with credentials, CSRF header, 401 expiry interceptor
│   │   ├── styles/           # Navy/White/Indigo design system (index.css)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/               # db.js, env.js
│   ├── controllers/          # authController, dashboardController, adminController, healthController
│   ├── middleware/           # authMiddleware, roleMiddleware, csrfMiddleware, rateLimiter, sanitizeMiddleware, errorMiddleware
│   ├── models/               # User.js
│   ├── routes/               # authRoutes, dashboardRoutes, adminRoutes, healthRoutes
│   ├── tests/                # auth.test.js (20 integration & security tests)
│   ├── utils/                # asyncHandler, jwt, seedAdmin, validators
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
├── docs/
│   ├── screenshots/          # Captured live browser screenshots
│   ├── API_DOCUMENTATION.md
│   ├── ASSIGNMENT_REQUIREMENTS.md
│   ├── ARCHITECTURE.md
│   ├── SETUP.md
│   ├── STATE.md
│   ├── SUBMISSION_REPORT.md
│   ├── TASKS.md
│   ├── TEST_REPORT.md
│   ├── VIVA_PREPARATION.md
│   ├── User_Authentication_System_Report_Nitin_Kumar.docx
│   └── User_Authentication_System_Report_Nitin_Kumar.pdf
├── .gitignore
├── package.json
└── README.md
```

---

## Installation & MongoDB Configuration

1. **Install dependencies:**
   ```powershell
   npm install
   npm install --prefix server
   npm install --prefix client
   ```

2. **Create `server/.env` from `server/.env.example`:**
   ```powershell
   Copy-Item server\.env.example server\.env
   ```

3. **Configure MongoDB (`MONGODB_URI`):**
   - **Local MongoDB:** `MONGODB_URI=mongodb://127.0.0.1:27017/authsecure`
   - **MongoDB Atlas:** `MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/authsecure?retryWrites=true&w=majority`

4. **Generate a strong `JWT_SECRET` locally:**
   ```powershell
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
   Paste the output into `JWT_SECRET` in `server/.env`.

### Environment Variables (`server/.env.example`)

| Variable | Example / Default | Purpose |
|---|---|---|
| `PORT` | `5000` | Express server port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/authsecure` | MongoDB connection string |
| `JWT_SECRET` | *(generated 48+ byte hex)* | Secret key for signing/verifying JWTs |
| `JWT_EXPIRES_IN` | `1h` | Token lifetime (e.g. `1h`, `30m`) |
| `CLIENT_URL` | `http://localhost:5173` | Explicit CORS and Origin allowlist URL |
| `NODE_ENV` | `development` | Sets cookie `Secure` flag in production |
| `BCRYPT_SALT_ROUNDS` | `12` | `bcrypt` cost factor (clamped `10–14`) |

Optional frontend variable (`client/.env.example`):
- `VITE_API_URL=http://localhost:5000/api`

---

## Commands to Run

- **Start both backend and frontend concurrently:**
  ```powershell
  npm run dev
  ```
- **Start backend only:** `npm run server` (runs on `http://localhost:5000`)
- **Start frontend only:** `npm run client` (runs on `http://localhost:5173`)
- **Seed an admin user (via env vars, never hardcoded):**
  ```powershell
  $env:ADMIN_NAME="Admin Nitin"
  $env:ADMIN_EMAIL="admin@authsecure.local"
  $env:ADMIN_PASSWORD="YourStrongPassword#2026"
  npm run seed:admin
  ```
- **Run backend automated tests:** `npm test`
- **Build frontend for production:** `npm run build`

---

## API Endpoints Overview

| Method | Endpoint | Access | Summary |
|---|---|---|---|
| `GET` | `/api/health` | Public | Server & MongoDB readiness (`200` / `503`) |
| `GET` | `/api/auth/csrf` | Public | Issues double-submit CSRF token cookie |
| `POST` | `/api/auth/register` | Public (Rate-limited) | Registers user with `bcrypt` hash & `role: "user"` |
| `POST` | `/api/auth/login` | Public (Rate-limited) | Authenticates user & sets `HttpOnly` JWT cookie |
| `GET` | `/api/auth/me` | Protected (JWT) | Returns authenticated user profile & session info |
| `POST` | `/api/auth/logout` | CSRF Protected | Clears `auth_token` cookie |
| `GET` | `/api/dashboard` | Protected (JWT) | Returns dashboard profile & session metadata |
| `GET` | `/api/admin/users` | Protected (`admin` role) | Returns registered users list without passwords |

Full request/response contracts are in [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md).

---

## Core Authentication Concepts

### Authentication Workflow
1. On app load, `AuthContext` calls `GET /api/auth/me` with `withCredentials: true` so existing `HttpOnly` cookie sessions persist across page refreshes.
2. When logging in, `POST /api/auth/login` verifies credentials with `bcrypt.compare()`, sets `auth_token` as an `HttpOnly`, `SameSite=Lax` cookie, and updates `lastLogin`.
3. Subsequent protected calls automatically transmit `auth_token` via the browser cookie jar; mutating requests attach `X-CSRF-Token`.

### JWT Middleware (`server/middleware/authMiddleware.js`)
`protect` reads `req.cookies.auth_token`, verifies the signature and expiration with `jwt.verify(token, JWT_SECRET)`, loads the current user from MongoDB (`.select('-password')`), and attaches `req.user` and `req.auth`. Missing, tampered, or expired tokens return HTTP `401`.

### `bcrypt` Password Hashing
During registration, `bcrypt.genSalt(12)` creates a unique per-user cryptographic salt and `bcrypt.hash(password, salt)` computes a slow adaptive hash (`$2b$12$...`). Plaintext passwords are never stored, logged, or returned. On the `User` schema, `password` has `select: false` and is stripped in `toJSON` transforms.

### Authentication vs. Authorization & HTTP 401 vs. HTTP 403
- **Authentication (HTTP `401 Unauthorized`):** Verifying *who you are* (validating login credentials or verifying a JWT). Returned when `auth_token` is missing, malformed, or expired.
- **Authorization (HTTP `403 Forbidden`):** Verifying *what you are allowed to do* once authenticated. Returned by `authorizeRoles('admin')` when a valid standard `user` requests `/api/admin/users`, or when a CSRF/Origin check fails.

### Token Expiration & Logout Mechanism
- Tokens expire automatically after `JWT_EXPIRES_IN` (`1h` by default). Expired tokens return `401` (`TOKEN_EXPIRED`), and the Axios interceptor redirects the frontend to `/login`.
- `POST /api/auth/logout` calls `res.clearCookie('auth_token', getAuthCookieOptions())` using the exact same `httpOnly`, `sameSite`, `secure`, and `path` options used when setting the cookie.

---

## Security Considerations

- **No `localStorage` JWTs:** Eliminates direct token theft via XSS.
- **CSRF Defense:** Combines `SameSite=Lax`, `Origin` validation against `CLIENT_URL`, and double-submit `csrf_token` / `X-CSRF-Token` comparison using `crypto.timingSafeEqual`.
- **Privilege Escalation Blocked:** Registration always hardcodes `role: 'user'`.
- **NoSQL Injection Blocked:** `sanitizeMiddleware` recursively strips `$` and `.` keys, and `validators.js` rejects non-string inputs.
- **Hardening:** `helmet` security headers, `16kb` JSON payload limit, `express-rate-limit` on auth endpoints, centralized error handler hiding stack traces.

---

## Testing Instructions

1. Ensure MongoDB is running locally (`127.0.0.1:27017`) or set `TEST_MONGODB_URI`.
2. Run the automated API & security test suite:
   ```powershell
   npm test
   ```
3. Run the production build:
   ```powershell
   npm run build
   ```
See [docs/TEST_REPORT.md](docs/TEST_REPORT.md) for all 25 verified test cases.

---

## Application Screenshots

| Registration Page | Login Page |
|---|---|
| ![Registration Page](docs/screenshots/01-register-page.png) | ![Login Page](docs/screenshots/02-login-page.png) |

| Protected User Dashboard | Admin Console |
|---|---|
| ![User Dashboard](docs/screenshots/03-user-dashboard.png) | ![Admin Console](docs/screenshots/05-admin-console.png) |

| 403 Access Restricted | Mobile Responsive Dashboard (375px) |
|---|---|
| ![Unauthorized Page](docs/screenshots/04-unauthorized-page.png) | ![Mobile Dashboard](docs/screenshots/06-mobile-dashboard.png) |

---

## Known Limitations

- **Stateless Logout Limitation:** Clearing the `HttpOnly` cookie logs the browser session out immediately, but does not maintain a server-side JWT revocation blacklist/denylist. If an attacker extracted a raw JWT string prior to logout, that token would remain cryptographically valid until its `JWT_EXPIRES_IN` expiry (`1h`). Adding a Redis or MongoDB token blocklist (or short-lived access + refresh token rotation) would address this in large-scale production deployments.
- **No Password Reset / Email Verification:** Excluded intentionally to keep scope focused on the assignment requirements without external paid SMTP/email dependencies.
