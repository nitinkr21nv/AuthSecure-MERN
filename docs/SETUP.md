# Setup & Run Guide — AuthSecure

## Prerequisites
- **Node.js** v18+ (verified on v26.13.1) and **npm** (verified on v11.20.0)
- **MongoDB** Community Server (verified on v8.2.5) running locally on `127.0.0.1:27017` OR a MongoDB Atlas connection string

## 1. Install Dependencies
From the project root:
```powershell
npm install
npm install --prefix server
npm install --prefix client
```

## 2. Configure Environment Variables
Copy `server/.env.example` to `server/.env`:
```powershell
Copy-Item server\.env.example server\.env
```
Update `server/.env`:
- `MONGODB_URI`: `mongodb://127.0.0.1:27017/authsecure` (or your MongoDB Atlas URI)
- `JWT_SECRET`: Generate a strong random secret locally:
  ```powershell
  node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
  ```
- `JWT_EXPIRES_IN`: `1h` (default)
- `CLIENT_URL`: `http://localhost:5173`

Optional frontend env (`client/.env` from `client/.env.example`):
- `VITE_API_URL=http://localhost:5000/api`

## 3. (Optional) Seed an Admin Account
Never hardcode admin passwords. Pass credentials via environment variables when running the seed script:
```powershell
$env:ADMIN_NAME="System Administrator"
$env:ADMIN_EMAIL="admin@authsecure.local"
$env:ADMIN_PASSWORD="YourStrongAdminPassword#2026"
npm run seed:admin
```

## 4. Run the Application
Start both backend and frontend concurrently from the root:
```powershell
npm run dev
```
Or run them separately:
```powershell
npm run server
npm run client
```
- **Frontend URL:** `http://localhost:5173`
- **Backend API URL:** `http://localhost:5000/api`
- **Health Check URL:** `http://localhost:5000/api/health`

## 5. Run Tests & Production Build
```powershell
npm test
npm run build
```
