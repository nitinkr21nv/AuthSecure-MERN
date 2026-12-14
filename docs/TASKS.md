# TASKS — AuthSecure (User Authentication System)

## Phase 1: Inspect Environment and Assignment Requirements
- [x] Read `Auth.docx` primary requirements (7 mandatory + 2 bonus)
- [x] Verify Node.js (v26.13.1), npm (11.20.0), Git (2.55.0), Python (3.13.7), MongoDB (`mongod` v8.2.5, `mongosh` v2.7.0)
- [x] Verify local MongoDB connectivity (`127.0.0.1:27017` -> `{ ok: 1 }`)
- [x] Load UI/UX & security skills and design system tokens

## Phase 2: Plan Architecture & Project Tracking
- [x] Create `.gitignore`, `docs/TASKS.md`, `docs/STATE.md`
- [ ] Initialize Git repository and make initial baseline commit

## Phase 3: Scaffold Frontend & Backend
- [ ] Create root `package.json`, `server/package.json`, `client/package.json`
- [ ] Create `server/.env.example`, `client/.env.example`, and local `server/.env` (with generated random JWT_SECRET)
- [ ] Install npm dependencies cleanly using D: npm cache (`D:\Agent\Cache\npm`)
- [ ] Create clean modular directory structure for `server/` and `client/`

## Phase 4: Implement MongoDB, Registration, Login, JWT & bcrypt
- [ ] Implement `server/config/env.js` and `server/config/db.js`
- [ ] Implement `server/models/User.js` (email normalization, `select: false` password, role enum, `lastLogin`, timestamps)
- [ ] Implement `server/utils/validators.js` and `server/utils/jwt.js`
- [ ] Implement `server/middleware/sanitizeMiddleware.js`, `rateLimiter.js`, `errorMiddleware.js`, `csrfMiddleware.js`
- [ ] Implement `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/csrf`, `GET /api/health`

## Phase 5: Implement Protected Dashboard, Logout, Expiration & Authorization
- [ ] Implement `server/middleware/authMiddleware.js` (HttpOnly cookie JWT verification + expiration handling)
- [ ] Implement `server/middleware/roleMiddleware.js` (`authorizeRoles('admin')`)
- [ ] Implement `GET /api/auth/me`, `POST /api/auth/logout`, `GET /api/dashboard`, `GET /api/admin/users`
- [ ] Implement `server/utils/seedAdmin.js` (env-based admin seeding)

## Phase 6: Build and Refine the Frontend UI
- [ ] Configure `client/src/styles/index.css` with AuthSecure navy/white/indigo design system
- [ ] Implement `client/src/services/api.js` (Axios with `withCredentials`, CSRF token header, 401 expiry redirect)
- [ ] Implement `client/src/context/AuthContext.jsx` (`/api/auth/me` hydration, login, register, logout, session state)
- [ ] Implement `client/src/routes/ProtectedRoute.jsx` and `AdminRoute.jsx`
- [ ] Build `AuthLayout`, `Navbar`, `PasswordInput`, `PasswordStrength` components
- [ ] Build `LoginPage`, `RegisterPage`, `DashboardPage`, `AdminDashboardPage`, `UnauthorizedPage`, `NotFoundPage`

## Phase 7: Security Checks, API Tests & Browser Testing
- [ ] Write automated backend integration test suite (`server/tests/auth.test.js`) covering all 25 test cases
- [ ] Run backend tests against real local MongoDB
- [ ] Run production frontend build (`npm run build`)
- [ ] Start backend & frontend servers and perform live browser end-to-end verification (desktop + mobile)
- [ ] Capture real application screenshots for documentation & report

## Phase 8: Fix Discovered Issues
- [ ] Address any bugs, console errors, layout issues, or failing test assertions found in Phase 7

## Phase 9: Generate Documentation & College Submission Report
- [ ] Create `README.md` with full setup, architecture, security notes, and real screenshots
- [ ] Create `docs/ASSIGNMENT_REQUIREMENTS.md`, `docs/ARCHITECTURE.md`, `docs/API_DOCUMENTATION.md`, `docs/TEST_REPORT.md`, `docs/VIVA_PREPARATION.md`, `docs/SETUP.md`
- [ ] Create college submission report for Nitin Kumar (Roll No: 251810700330) as Markdown, DOCX, and PDF

## Phase 10: Final Compliance Verification & Git Commits
- [ ] Verify all mandatory & bonus requirements, git status (no `.env` or `node_modules`), and final test pass
- [ ] Present final summary, compliance matrix, run commands, and report locations
