
# Children Creative Art Showcase & Parent Community Portal

A full-stack MERN-style internship project with a React/Vite frontend, Express API, MongoDB, JWT authentication, artwork uploads, likes/comments, parent forum, reporting, and admin moderation.

## Requirements
- Node.js 18+
- MongoDB local instance or MongoDB Atlas connection string

## Run locally

### 1. Backend
```bash
cd server
cp .env.example .env
# Edit .env and set MONGO_URI and JWT_SECRET
npm install
npm run dev
```
API runs at http://localhost:5000

### 2. Frontend
Open another terminal:
```bash
cd client
npm install
npm run dev
```
Open the Vite URL (normally http://localhost:5173).

The Vite dev server proxies `/api` and `/uploads` to the backend.

## Create an admin account
1. Register a normal account in the app.
2. In MongoDB, find that user's document in the `users` collection.
3. Change its `role` field from `parent` to `admin`.
4. Sign out and sign in again.

Do not expose admin registration publicly.

## Main features
- Parent registration/login with hashed passwords and JWT
- Parent-managed child profiles
- Artwork upload with title, description, category and age group
- Artwork gallery (only approved artwork is public)
- Like/unlike and comments
- Parent discussion forum and comments
- Report artwork or discussions
- Admin dashboard to approve/reject artwork, review reports, and manage moderation
- Responsive layout

## Safety and production notes
This is an educational starter implementation, not a certified child-safety or production-ready service. Use parent-managed accounts and fictional data for demos. Do not collect children's full names, precise location, school, contact details, or photos that reveal identifying information. The sample app stores child display names and age groups; consider using nicknames and broad age bands only.

Before public deployment:
- Add email verification, password reset, rate limiting, CSRF protection where applicable, secure cookie-based sessions, audit logs, and stronger abuse detection.
- Configure HTTPS, secure storage, backups, file-size/type scanning, and moderation workflows.
- Review applicable child privacy laws and obtain appropriate verifiable parental consent.
- Restrict CORS and configure trusted origins.
- Move uploads to private cloud object storage and serve approved media through controlled URLs.
- Add automated tests and accessibility review.

## API overview
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET/POST /api/children`, `DELETE /api/children/:id`
- `GET/POST /api/artworks`, `GET /api/artworks/:id`, `POST /api/artworks/:id/like`, `POST /api/artworks/:id/comments`, `POST /api/artworks/:id/report`
- `GET/POST /api/discussions`, `POST /api/discussions/:id/comments`, `POST /api/discussions/:id/report`
- `GET /api/admin/stats`, `GET /api/admin/artworks`, `PATCH /api/admin/artworks/:id`, `GET /api/admin/reports`, `PATCH /api/admin/reports/:id`
