# Viva Preparation Guide — AuthSecure (User Authentication System)

**Student Name:** Nitin Kumar | **Roll Number:** 251810700330

---

### 1. What is the MERN stack and how is each layer used in AuthSecure?
**Answer:** MERN stands for **MongoDB** (NoSQL database storing user documents), **Express.js** (Node.js backend REST API framework handling routes and middleware), **React.js** (frontend SPA built with Vite), and **Node.js** (JavaScript runtime executing the server).

### 2. What is the difference between Authentication and Authorization?
**Answer:** **Authentication** verifies *who* a user is (e.g., logging in with email and password or verifying a JWT). **Authorization** determines *what* an authenticated user is allowed to access (e.g., checking `req.user.role === 'admin'` before granting access to `/api/admin/users`).

### 3. Why is HTTP `401 Unauthorized` different from HTTP `403 Forbidden`?
**Answer:** `401` means the client is **unauthenticated** (missing, invalid, or expired token). `403` means the server knows who the client is, but the client lacks **permission** (e.g., a standard `user` requesting an `admin` route, or a failed CSRF check).

### 4. Why should we never store plaintext passwords in MongoDB?
**Answer:** If the database is leaked or queried by an unauthorized party, plaintext passwords would immediately compromise user accounts—including accounts where users reused passwords on other services.

### 5. How does `bcrypt` work, and what is a salt and work factor (cost factor)?
**Answer:** `bcrypt` is an adaptive cryptographic password hashing function based on the Blowfish cipher. A **salt** is a unique random string added before hashing so identical passwords produce completely different hashes (defeating rainbow tables). The **work factor** (`12` in AuthSecure) performs $2^{12} = 4096$ key-expansion rounds, intentionally slowing down brute-force attacks.

### 6. Why do we use `bcrypt` instead of SHA-256 for passwords?
**Answer:** SHA-256 is designed to be fast for file integrity checks, allowing GPUs to test billions of guesses per second. `bcrypt` is deliberately slow and memory-hard, making brute-force cracking orders of magnitude harder.

### 7. How does AuthSecure prevent password hashes from leaking in API responses?
**Answer:** Three layers: (1) `password` has `select: false` in `server/models/User.js`, (2) the schema's `toJSON` transform and `toSafeObject()` method delete `password` and `__v`, and (3) controllers only return `user.toSafeObject()`.

### 8. What is a JSON Web Token (JWT) and what are its three parts?
**Answer:** A JWT is a compact, URL-safe token formatted as `Header.Payload.Signature`. The **Header** states the algorithm (`HS256`), the **Payload** contains claims (`sub`, `role`, `iat`, `exp`), and the **Signature** is an HMAC-SHA256 hash created using `JWT_SECRET` so any tampering invalidates the token.

### 9. Are JWT payloads encrypted? What should never be put in a JWT?
**Answer:** Standard JWTs are **signed (Base64URL-encoded), not encrypted**—anyone with the token can decode the payload. Therefore, we never store passwords, secrets, or sensitive PII in the payload; AuthSecure stores only `sub` (user ID) and `role`.

### 10. Why did AuthSecure store the JWT in an `HttpOnly` cookie instead of `localStorage`?
**Answer:** JavaScript running on the page can read `localStorage`, so an XSS vulnerability could steal a token stored there. An `HttpOnly` cookie cannot be read by `document.cookie` or client scripts, protecting the JWT from XSS exfiltration.

### 11. What is CSRF, and how does AuthSecure protect cookie-based auth against it?
**Answer:** Cross-Site Request Forgery (CSRF) tricks a victim's browser into sending cookies automatically from a malicious third-party site. AuthSecure blocks CSRF using `SameSite=Lax` cookies, `Origin` header allowlist verification, and a double-submit `csrf_token` cookie compared with an `X-CSRF-Token` header via `crypto.timingSafeEqual`.

### 12. What is CORS and why must `credentials: true` match an explicit origin?
**Answer:** Cross-Origin Resource Sharing (CORS) controls which frontend origins can read responses from the backend (`http://localhost:5173` -> `http://localhost:5000`). When `credentials: true` is enabled for cookies, browsers forbid `Access-Control-Allow-Origin: *` and require an explicit origin (`CLIENT_URL`).

### 13. How does the JWT middleware (`protect`) work step by step?
**Answer:** It extracts `req.cookies.auth_token`, returns `401` if missing, verifies the signature and expiration using `jwt.verify(token, JWT_SECRET)`, fetches the user from MongoDB by `decoded.sub`, attaches `req.user`, and calls `next()`.

### 14. How is JWT token expiration implemented and handled?
**Answer:** `jwt.sign` sets `expiresIn: env.JWT_EXPIRES_IN` (default `'1h'`). When expired, `jwt.verify` throws `TokenExpiredError`, the server returns `401` with `code: 'TOKEN_EXPIRED'`, and the frontend Axios interceptor clears `AuthContext` and redirects to `/login` with an expiration notice.

### 15. How does logout work, and what is its limitation with stateless JWTs?
**Answer:** `POST /api/auth/logout` clears the `auth_token` cookie using matching cookie attributes (`httpOnly`, `sameSite`, `secure`, `path`). This immediately ends the browser session, though a raw JWT string copied before logout remains valid until natural expiration unless a server-side revocation list is added.

### 16. How does React maintain login state across page refreshes?
**Answer:** On initial mount, `AuthProvider` calls `GET /api/auth/me` (`withCredentials: true`). Because the browser automatically includes the `HttpOnly` `auth_token` cookie, the server verifies it and restores the user object into React state.

### 17. Why is frontend route protection (`ProtectedRoute`) not enough on its own?
**Answer:** Frontend JavaScript runs in the user's browser and can be bypassed using DevTools, `curl`, or Postman. Every protected API endpoint (`/api/dashboard`, `/api/auth/me`, `/api/admin/users`) must independently enforce `protect` and `authorizeRoles` on the backend.

### 18. How does AuthSecure prevent privilege escalation during registration?
**Answer:** The `register` controller extracts only `{ name, email, password }` and explicitly hardcodes `role: 'user'` when calling `User.create(...)`, ignoring any `role: 'admin'` supplied by the client.

### 19. How is an admin account created safely without hardcoded passwords?
**Answer:** Using `server/utils/seedAdmin.js`, which reads `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` from runtime environment variables, validates password strength, hashes with `bcrypt`, and creates/promotes the admin account.

### 20. What is NoSQL injection and how do you defend against it?
**Answer:** In MongoDB/Mongoose, an attacker sending JSON like `{ "email": { "$gt": "" } }` could bypass naive queries. AuthSecure prevents this with `sanitizeMiddleware` (stripping `$` and `.` keys) and strict `typeof value === 'string'` type checks in `validators.js`.

### 21. What does `helmet` do in Express?
**Answer:** `helmet` sets secure HTTP response headers (such as `X-Content-Type-Options: nosniff`, `X-Frame-Options`, and `Content-Security-Policy` defaults) to mitigate clickjacking, MIME-sniffing, and common header vulnerabilities.

### 22. Why do we apply `express-rate-limit` to `/api/auth/login` and `/api/auth/register`?
**Answer:** Rate limiting caps repeated requests from an IP within a 15-minute window, mitigating brute-force password guessing, credential stuffing, and automated account spam.

### 23. Why do login failures return `"Invalid email or password."` instead of `"Email not found"`?
**Answer:** Revealing whether an email exists enables user enumeration attacks. Returning a uniform generic message prevents attackers from harvesting registered email addresses.

### 24. What is the difference between `React Context API` and `Axios interceptors` in this project?
**Answer:** `AuthContext` holds the global React authentication state (`user`, `session`, `loading`, `login`, `logout`), while Axios (`api.js`) handles HTTP transport, attaches `X-CSRF-Token`, and intercepts `401 TOKEN_EXPIRED` responses globally.

### 25. What is Mongoose and why use a Schema?
**Answer:** Mongoose is an Object Data Modeling (ODM) library for MongoDB. Its Schema enforces structure, required fields, `unique` indexes, email normalization (`lowercase: true, trim: true`), enum values (`['user', 'admin']`), and automatic `createdAt`/`updatedAt` timestamps.

### 26. What does `GET /api/health` do when MongoDB goes down?
**Answer:** It checks `mongoose.connection.readyState`. When connected it returns HTTP `200` (`status: 'ok'`); when disconnected it returns HTTP `503 Service Unavailable` (`status: 'degraded'`) without exposing database URIs or credentials.
