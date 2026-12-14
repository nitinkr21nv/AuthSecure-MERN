# API Documentation — AuthSecure

Base URL (Development): `http://localhost:5000/api`

All authenticated requests rely on the `auth_token` **HttpOnly** cookie set by `POST /api/auth/login`. State-changing requests when authenticated also require the `X-CSRF-Token` header matching the `csrf_token` cookie.

## Endpoints Summary

| Method | Endpoint | Auth Required | Role Required | Description |
|---|---|---|---|---|
| `GET` | `/api/health` | No | — | Server and MongoDB readiness check |
| `GET` | `/api/auth/csrf` | No | — | Issues double-submit `csrf_token` cookie |
| `POST` | `/api/auth/register` | No | — | Register a new standard user account |
| `POST` | `/api/auth/login` | No | — | Authenticate user and set HttpOnly JWT cookie |
| `GET` | `/api/auth/me` | Yes (JWT) | Any | Fetch current authenticated user profile |
| `POST` | `/api/auth/logout` | CSRF | Any | Clear `auth_token` HttpOnly cookie |
| `GET` | `/api/dashboard` | Yes (JWT) | Any | Retrieve protected dashboard profile & session metadata |
| `GET` | `/api/admin/users` | Yes (JWT) | `admin` | List all registered users (password hashes excluded) |

---

## 1. `GET /api/health`
Returns server and database readiness without exposing connection URIs or credentials.
- **200 OK** (when MongoDB connected):
```json
{
  "success": true,
  "status": "ok",
  "server": "running",
  "database": "connected",
  "timestamp": "2026-12-14T16:30:00.000Z"
}
```
- **503 Service Unavailable** (when MongoDB disconnected): `status: "degraded"`, `database: "disconnected"`.

## 2. `GET /api/auth/csrf`
Generates a 32-byte random hex CSRF token, sets `csrf_token` cookie (`SameSite=Lax`), and returns `{ "success": true, "csrfToken": "..." }`.

## 3. `POST /api/auth/register`
Creates a new user account with `role: "user"` (server-enforced). Password is hashed using `bcrypt` with work factor 12.
- **Request Body:**
```json
{
  "name": "Nitin Kumar",
  "email": "nitin@example.com",
  "password": "StrongPassword#2026",
  "confirmPassword": "StrongPassword#2026"
}
```
- **201 Created:**
```json
{
  "success": true,
  "message": "Registration successful. You can now sign in with your credentials.",
  "user": {
    "id": "675d...",
    "name": "Nitin Kumar",
    "email": "nitin@example.com",
    "role": "user",
    "lastLogin": null,
    "createdAt": "2026-12-14T16:30:00.000Z",
    "updatedAt": "2026-12-14T16:30:00.000Z"
  }
}
```
- **400 Bad Request:** Invalid/missing fields or weak password (`VALIDATION_ERROR`).
- **409 Conflict:** Email already registered (`DUPLICATE_EMAIL`).

## 4. `POST /api/auth/login`
Verifies email and password using `bcrypt.compare`, updates `lastLogin`, signs JWT (`JWT_EXPIRES_IN`, default `1h`), and sets `auth_token` HttpOnly cookie.
- **Request Body:** `{ "email": "nitin@example.com", "password": "StrongPassword#2026" }`
- **200 OK:** Returns `{ success, message, user, csrfToken, session: { iat, exp } }` + `Set-Cookie: auth_token=...; HttpOnly; SameSite=Lax`.
- **401 Unauthorized:** Generic `{ "success": false, "message": "Invalid email or password.", "code": "INVALID_CREDENTIALS" }`.

## 5. `GET /api/auth/me`
Protected by `protect` JWT middleware.
- **200 OK:** `{ success: true, user, session: { iat, exp }, csrfToken }`.
- **401 Unauthorized:** `NO_TOKEN`, `INVALID_TOKEN`, or `TOKEN_EXPIRED`.

## 6. `POST /api/auth/logout`
Requires matching `csrf_token` cookie and `X-CSRF-Token` header when `auth_token` cookie is present. Clears `auth_token` cookie using matching attributes (`httpOnly: true`, `sameSite: 'lax'`, `secure`, `path: '/'`).
- **200 OK:** `{ "success": true, "message": "Logged out successfully." }`.
- **403 Forbidden:** `CSRF_INVALID` or `ORIGIN_MISMATCH`.

## 7. `GET /api/dashboard`
Protected by `protect` JWT middleware.
- **200 OK:**
```json
{
  "success": true,
  "authenticationStatus": "Authenticated",
  "user": { "id": "...", "name": "...", "email": "...", "role": "user", "lastLogin": "...", "createdAt": "...", "updatedAt": "..." },
  "session": {
    "method": "HttpOnly JWT Cookie",
    "issuedAt": "2026-12-14T16:30:00.000Z",
    "expiresAt": "2026-12-14T17:30:00.000Z"
  }
}
```

## 8. `GET /api/admin/users`
Protected by `protect` + `authorizeRoles('admin')`.
- **200 OK:** Returns `{ success: true, stats: { totalUsers, adminCount, standardUserCount }, users: [...] }` without password hashes.
- **401 Unauthorized:** Missing/invalid/expired JWT.
- **403 Forbidden:** Authenticated user with `role !== 'admin'` (`FORBIDDEN`).
