# STATE — AuthSecure (User Authentication System)

- **Last Updated**: 2026-12-15
- **Current Phase**: Deployed Live & Ready for Final Assignment Submission
- **Workspace**: `D:\Quad AI\Semester 3rd\FullStack\Assignment 6`
- **Project Name**: AuthSecure ("Secure Access. Seamless Experience.")
- **Live URL**: `https://authsecure-mern.onrender.com`
- **GitHub Repository**: `https://github.com/nitinkr21nv/AuthSecure-MERN`
- **Cloud Database**: MongoDB Atlas `M0` cluster (`authsecure` database) connected and verified via `/api/health`
- **Hosting**: Render Free Web Service (`authsecure-mern`, unified Express + Vite production build)

## Verification Summary
- **Backend Automated Tests (`npm test`)**: 20/20 passed against MongoDB (`authsecure_test`).
- **Frontend Production Build (`npm run build`)**: Exited 0 (`client/dist/` built cleanly).
- **Live Production Verification (`https://authsecure-mern.onrender.com`)**: Verified `/api/health` (`200`), registration, login, dashboard, refresh persistence, normal user `/admin` `403` block, logout, and Admin Console (`200`, zero password hashes).
- **Deliverables**: Full MERN source in `server/` and `client/`, `render.yaml`, comprehensive `README.md`, 8 docs in `docs/`, plus college reports (`SUBMISSION_REPORT.md`, `.docx`, `.pdf`).
