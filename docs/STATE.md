# STATE — AuthSecure (User Authentication System)

- **Last Updated**: 2026-12-14
- **Current Phase**: Phase 2 — Planning architecture and initializing workspace
- **Workspace**: `D:\Quad AI\Semester 3rd\FullStack\Assignment 6`
- **Project Name**: AuthSecure ("Secure Access. Seamless Experience.")
- **Database Status**: Local MongoDB v8.2.5 verified running on `127.0.0.1:27017`

## Architecture Decisions
- **Auth Transport**: HttpOnly cookie (`auth_token`) with `SameSite=Lax`, `httpOnly: true`, `secure` toggled by `NODE_ENV === 'production'`.
- **CSRF Protection**: Double-submit cookie (`csrf_token`) + `X-CSRF-Token` header + `Origin` validation for state-changing requests.
- **Password Hashing**: `bcrypt` with work factor 12; password field has `select: false` in Mongoose and is stripped in `toJSON`.
- **RBAC**: `role` enum `['user', 'admin']`, always hardcoded to `'user'` on public registration. Admin seeded via env-configured script (`server/utils/seedAdmin.js`).
- **Frontend Stack**: React 19 / Vite + React Router DOM + Axios + Context API + Lucide React + custom CSS tokens (Navy `#0F1B33`, White `#FFFFFF`, Indigo `#4338CA`).

## Next Actions
1. Initialize Git repository.
2. Scaffold root, `server/`, and `client/` packages and install dependencies.
3. Implement backend models, middleware, controllers, and routes.
