# Test Report — AuthSecure

**Execution Date:** 2026-12-15  
**Local Environment:** Windows 11, Node.js v26.13.1, MongoDB v8.2.5 (`127.0.0.1:27017`), Vite v6.4.6, Chromium (Playwright)  
**Production Environment:** Render Free Web Service (`https://authsecure-mern.onrender.com`) + MongoDB Atlas `M0` Cloud Cluster

## Summary

- **Automated Backend API & Security Suite (`npm test`):** **20 / 20 Passed**, 0 Failed, 0 Skipped (1899.24 ms)
- **Frontend Production Build (`npm run build`):** **Passed** (exit code `0`, `dist/` generated in 4.17 s)
- **Local & Live Production Browser End-to-End Verification:** **Passed** on both `http://localhost:5173` and `https://authsecure-mern.onrender.com` across `/api/health`, Registration, Login, Protected Dashboard, Refresh Persistence, Normal User `403` Redirect, `404`, Logout, Admin Console (zero password hashes in `GET /api/admin/users`), and Mobile (`375×812`) responsiveness.

---

## Mandatory 25 Test Cases Matrix

| ID | Test Case | Method | Observed Result | Status |
|---|---|---|---|---|
| TC-01 | Successful user registration | Automated API + Browser | `POST /api/auth/register` returned `201`, created user in MongoDB, UI redirected to `/login` with banner | **Passed** |
| TC-02 | Registration with missing fields | Automated API (`node --test`) | Returned `400 VALIDATION_ERROR` with field errors for `name`, `email`, `password` | **Passed** |
| TC-03 | Invalid email registration | Automated API (`node --test`) | Returned `400` with `errors.email` | **Passed** |
| TC-04 | Weak password registration | Automated API (`node --test`) | Returned `400` with `errors.password`; UI password meter also flags unmet rules | **Passed** |
| TC-05 | Duplicate email registration | Automated API (`node --test`) | Returned `409 DUPLICATE_EMAIL` | **Passed** |
| TC-06 | Password stored as bcrypt hash | Automated API (`User.findOne`) | Hash starts with `$2b$12$`, `bcrypt.compare` verified `true`, excluded from default queries | **Passed** |
| TC-07 | Successful login | Automated API + Browser | `POST /api/auth/login` returned `200`, updated `lastLogin`, navigated to `/dashboard` | **Passed** |
| TC-08 | Incorrect password rejection | Automated API (`node --test`) | Returned `401` with generic `"Invalid email or password."` | **Passed** |
| TC-09 | Unregistered email rejection | Automated API (`node --test`) | Returned `401` with identical generic `"Invalid email or password."` | **Passed** |
| TC-10 | JWT generation after login | Automated API (`node --test`) | `Set-Cookie` contained `auth_token` (`HttpOnly`, `SameSite=Lax`) verified via `jwt.verify` | **Passed** |
| TC-11 | Dashboard access with valid JWT | Automated API + Browser | `GET /api/dashboard` returned `200` with profile and session metadata | **Passed** |
| TC-12 | Dashboard access without JWT | Automated API + Browser | `GET /api/dashboard` returned `401 NO_TOKEN`; browser redirected to `/login` | **Passed** |
| TC-13 | Invalid JWT rejection | Automated API (`node --test`) | Tampered cookie returned `401 INVALID_TOKEN` | **Passed** |
| TC-14 | Expired JWT rejection | Automated API (`node --test`) | Token signed with `expiresIn: -10` returned `401 TOKEN_EXPIRED` | **Passed** |
| TC-15 | User info displayed correctly | Browser E2E (`Playwright`) | Displayed Name, Email, User ID, Role, Created At, Last Login, and Authenticated status | **Passed** |
| TC-16 | Auth maintained after refresh | Browser E2E (`page.goto`) | Reloading `/dashboard` called `GET /api/auth/me` and kept user signed in | **Passed** |
| TC-17 | Successful logout | Automated API + Browser | `POST /api/auth/logout` returned `200`, cleared `auth_token`, UI redirected to `/login` | **Passed** |
| TC-18 | Dashboard inaccessible after logout | Automated API + Browser | Subsequent `/api/dashboard` returned `401`; browser `/dashboard` redirected to `/login` | **Passed** |
| TC-19 | Normal user denied admin API/page | Automated API + Browser | `GET /api/admin/users` returned `403 FORBIDDEN`; browser `/admin` redirected to `/unauthorized` | **Passed** |
| TC-20 | Admin user granted authorized access | Automated API + Browser | `GET /api/admin/users` returned `200` with user list (zero password hashes); `/admin` rendered directory | **Passed** |
| TC-21 | Registration cannot assign admin role | Automated API (`node --test`) | Sending `role: "admin"` in register payload still persisted `role: "user"` | **Passed** |
| TC-22 | Responsive mobile layout | Browser E2E (`375×812`) | `06-mobile-dashboard.png` verified clean vertical stacking with no clipping | **Passed** |
| TC-23 | Production frontend build | `npm run build` | `vite build` exited `0`, bundling `dist/index.html`, CSS (`14.98 kB`), JS (`368.25 kB`) | **Passed** |
| TC-24 | Database connection failure handling | Automated API (`node --test`) | `GET /api/health` returned `200` when connected and `503` (`degraded`) when disconnected | **Passed** |
| TC-25 | Cross-origin, CSRF & NoSQL injection checks | Automated API (`node --test`) | Disallowed `Origin` blocked (`403`), missing CSRF header on logout blocked (`403`), `$gt`/`$ne` payload rejected (`400`) | **Passed** |

## Minor Issue Found & Fixed During Browser Testing
- Initial browser load reported a `404` for `/favicon.ico`. Fixed by adding an inline SVG shield favicon in `client/index.html`, verified clear on subsequent page loads.
