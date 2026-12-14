# Assignment Requirements & Compliance Matrix

**Student Name:** Nitin Kumar  
**Roll Number:** 251810700330  
**Project Title:** User Authentication System (**AuthSecure**)  
**Primary Source of Truth:** `Auth.docx`

## 1. Core Assignment Requirements (`Auth.docx`)

| # | Requirement | Type | Implementation Location | Status |
|---|---|---|---|---|
| 1 | User registration | Mandatory | `server/controllers/authController.js` (`register`), `client/src/pages/RegisterPage.jsx` | Implemented & Verified |
| 2 | Hash passwords using bcrypt | Mandatory | `server/controllers/authController.js` (`bcrypt.genSalt(12)` + `bcrypt.hash`), `server/models/User.js` (`select: false`) | Implemented & Verified |
| 3 | Login with email and password | Mandatory | `server/controllers/authController.js` (`login` + `bcrypt.compare`), `client/src/pages/LoginPage.jsx` | Implemented & Verified |
| 4 | Generate JWT after successful login | Mandatory | `server/utils/jwt.js` (`signAuthToken`), stored in HttpOnly cookie `auth_token` | Implemented & Verified |
| 5 | Protect dashboard routes using JWT middleware | Mandatory | `server/middleware/authMiddleware.js` (`protect`), `client/src/routes/ProtectedRoute.jsx` | Implemented & Verified |
| 6 | Implement logout functionality | Mandatory | `server/controllers/authController.js` (`logout` clearing `auth_token` cookie), `client/src/components/Navbar.jsx` | Implemented & Verified |
| 7 | Display user information on the dashboard | Mandatory | `server/controllers/dashboardController.js`, `client/src/pages/DashboardPage.jsx` | Implemented & Verified |
| 8 | Implement token expiration | Bonus | `JWT_EXPIRES_IN=1h` in `server/utils/jwt.js`, `TokenExpiredError` handling in `authMiddleware.js` & `client/src/context/AuthContext.jsx` | Implemented & Verified |
| 9 | Implement role-based authorization | Bonus | `server/middleware/roleMiddleware.js` (`authorizeRoles('admin')`), `server/routes/adminRoutes.js`, `client/src/pages/AdminDashboardPage.jsx` | Implemented & Verified |

## 2. Extended Security & Engineering Requirements

- **HttpOnly Cookies over `localStorage`:** JWTs are stored exclusively in `HttpOnly`, `SameSite=Lax` cookies (`secure: true` in production) so client-side JavaScript cannot read the token via XSS.
- **CSRF Protection:** Double-submit cookie (`csrf_token`) paired with `X-CSRF-Token` request header and `Origin` header allowlist validation on state-changing requests.
- **Privilege Escalation Prevention:** Registration explicitly sets `role: 'user'` server-side and ignores any client-supplied `role` field.
- **NoSQL Injection Prevention:** Strict type checks in `server/utils/validators.js` combined with recursive `$`/`.` key stripping in `server/middleware/sanitizeMiddleware.js`.
- **Rate Limiting & Security Headers:** `helmet` security headers, `cors` locked to `CLIENT_URL` with `credentials: true`, and `express-rate-limit` on `/api/auth/login` and `/api/auth/register`.
- **Controlled Admin Seeding:** `server/utils/seedAdmin.js` reads `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` from environment variables with zero hardcoded credentials.
