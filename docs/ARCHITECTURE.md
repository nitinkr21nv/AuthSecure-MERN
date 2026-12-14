# System Architecture — AuthSecure

**AuthSecure** (*"Secure Access. Seamless Experience."*) is a full-stack MERN authentication application using React (Vite), Express.js, MongoDB (Mongoose), JSON Web Tokens (JWT) in HttpOnly cookies, and `bcrypt` password hashing.

## 1. System Architecture

```mermaid
flowchart LR
    Browser["React SPA (Vite :5173)\nAuthContext + Axios + Router"]
    API["Express.js API (:5000)\nHelmet + CORS + Sanitizer + CSRF + RateLimit"]
    AuthMW["JWT Middleware (protect)\n+ RBAC Middleware (authorizeRoles)"]
    Ctrl["Controllers\n(auth, dashboard, admin, health)"]
    DB["MongoDB (:27017 / Atlas)\nUsers Collection"]

    Browser -->|"HTTPS/HTTP + Credentials\nHttpOnly auth_token + X-CSRF-Token"| API
    API --> AuthMW
    AuthMW --> Ctrl
    Ctrl -->|"Mongoose ODM"| DB
```

## 2. Registration Sequence

```mermaid
sequenceDiagram
    actor U as User
    participant FE as React RegisterPage
    participant API as Express POST /api/auth/register
    participant DB as MongoDB (User Model)

    U->>FE: Enter name, email, password, confirmPassword
    FE->>FE: Validate fields & password strength
    FE->>API: POST /api/auth/register (with X-CSRF-Token)
    API->>API: Sanitize & validate inputs
    API->>DB: User.findOne({ email })
    alt Email already exists
        DB-->>API: Existing user found
        API-->>FE: 409 Conflict (DUPLICATE_EMAIL)
    else Email available
        API->>API: bcrypt.genSalt(12) + bcrypt.hash(password)
        API->>DB: User.create({ name, email, password, role: "user" })
        DB-->>API: Saved user (password excluded)
        API-->>FE: 201 Created (safe user JSON)
        FE-->>U: Success notification -> Redirect to /login
    end
```

## 3. Login Sequence

```mermaid
sequenceDiagram
    actor U as User
    participant FE as React LoginPage
    participant API as Express POST /api/auth/login
    participant DB as MongoDB (User Model)

    U->>FE: Enter email & password
    FE->>API: POST /api/auth/login (credentials: true)
    API->>DB: User.findOne({ email }).select("+password")
    alt User not found or password mismatch
        API->>API: bcrypt.compare(password, hash) -> false
        API-->>FE: 401 Unauthorized ("Invalid email or password.")
    else Valid credentials
        API->>DB: Update user.lastLogin = now & save
        API->>API: jwt.sign({ sub, role }, JWT_SECRET, { expiresIn })
        API-->>FE: 200 OK + Set-Cookie auth_token (HttpOnly, SameSite=Lax) + csrf_token
        FE->>FE: Store user in AuthContext -> Navigate to /dashboard
    end
```

## 4. JWT Authentication Flow

```mermaid
flowchart TD
    Req["Incoming Protected Request\n(e.g. GET /api/dashboard)"] --> CheckCookie{"auth_token HttpOnly\ncookie present?"}
    CheckCookie -->|No| R401Missing["401 Unauthorized\n(NO_TOKEN)"]
    CheckCookie -->|Yes| Verify["jwt.verify(token, JWT_SECRET)"]
    Verify -->|TokenExpiredError| R401Expired["401 Unauthorized\n(TOKEN_EXPIRED)"]
    Verify -->|JsonWebTokenError| R401Invalid["401 Unauthorized\n(INVALID_TOKEN)"]
    Verify -->|Valid| FetchUser["User.findById(decoded.sub).select('-password')"]
    FetchUser -->|Not found| R401User["401 Unauthorized\n(USER_NOT_FOUND)"]
    FetchUser -->|Found| Attach["Attach req.user & req.auth -> next()"]
```

## 5. Role-Based Authorization Flow

```mermaid
flowchart TD
    AuthReq["Authenticated Request\n(req.user populated by protect)"] --> AdminRoute["GET /api/admin/users\nauthorizeRoles('admin')"]
    AdminRoute --> CheckRole{"req.user.role === 'admin'?"}
    CheckRole -->|No| R403["403 Forbidden\n(FORBIDDEN)\nUI redirects to /unauthorized"]
    CheckRole -->|Yes| Allow["200 OK\nReturn safe user list (no password hashes)"]
```

## 6. Logout Flow

```mermaid
sequenceDiagram
    actor U as User
    participant FE as React Navbar / AuthContext
    participant API as Express POST /api/auth/logout

    U->>FE: Click "Sign out"
    FE->>API: POST /api/auth/logout (Cookie: auth_token, Header: X-CSRF-Token)
    API->>API: csrfProtection verifies Origin & double-submit CSRF token
    API-->>FE: 200 OK + Clear-Cookie auth_token (matching options)
    FE->>FE: Reset user & session state in AuthContext
    FE-->>U: Redirect to /login with sign-out confirmation
```

## 7. Security Boundaries & Design Notes

- **Stateless Logout Trade-off:** Clearing the HttpOnly `auth_token` cookie logs the browser session out immediately. Because JWTs are stateless, a raw JWT string copied before logout remains cryptographically valid until its `exp` timestamp (`JWT_EXPIRES_IN`, default `1h`) unless a server-side token denylist/revocation store is added.
- **Database Schema (`users`):** Enforces lowercase email normalization, unique email index, `select: false` on `password`, `enum: ['user', 'admin']` with default `'user'`, `lastLogin` timestamp, and `timestamps: true` (`createdAt`, `updatedAt`).
