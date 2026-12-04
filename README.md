# LittleCanvas – Children Creative Art Showcase & Parent Community Portal

A full-stack MERN-style internship project built using React, Vite, Node.js, Express, MongoDB, and Cloudinary.

LittleCanvas allows parents to manage child profiles, upload and showcase children's artwork, encourage creativity through likes and comments, participate in parent discussions, and report inappropriate content. Administrators can manage artwork and review reports.

## Technologies Used

- **Frontend:** React, Vite, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT and bcrypt
- **Image Storage:** Cloudinary
- **API Communication:** Axios

## Requirements

- Node.js 18 or later
- MongoDB Atlas account or local MongoDB instance
- Cloudinary account for artwork image storage
- Git (optional, for version control)

## Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/eshwariarumugam/Littlecanvas.git
cd Littlecanvas
```

### 2. Configure the Backend

Open a terminal:

```bash
cd server
```

Create your environment file:

```bash
copy .env.example .env
```

Open `server/.env` and configure the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret

ADMIN_NAME=Admin
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Install backend dependencies:

```bash
npm install
```

Start the backend:

```bash
npm run dev
```

The backend API normally runs at:

http://localhost:5000

### 3. Configure the Frontend

Open another terminal from the project root:

```bash
cd client
npm install
npm run dev
```

Open the Vite development URL:

http://localhost:5173

The Vite development server proxies `/api` requests to the backend.

## Admin Account Setup

The application creates the administrator account automatically using the admin environment variables configured in the backend.

The backend checks whether the configured admin account already exists in MongoDB.

- If the account does not exist, it is created.
- The password is hashed using bcrypt before storage.
- If the account already exists with the admin role, it is reused.

Use the configured admin email and password to sign in through the admin login page.

**Security:** Never upload your `.env` file or share admin credentials publicly. The actual environment file is excluded from GitHub.

## Main Features

### Parent Features

- Parent registration and login
- Secure authentication using JWT
- Create and manage child profiles
- Upload children's artwork
- Add artwork titles, descriptions, categories, and age groups
- View the artwork gallery
- Like and unlike artwork
- Comment on artwork
- Participate in the parent discussion forum
- Report artwork or discussions
- View and manage personal artwork submissions

### Admin Features

- Admin login
- Admin dashboard
- View artwork submissions
- Manage artwork moderation
- Review reported artwork and discussions
- Mark reports as reviewed or dismissed
- Remove inappropriate artwork

### Additional Features

- Cloudinary image storage
- Responsive user interface
- Password hashing
- Parent-managed child profiles

## Safety and Privacy

LittleCanvas is an educational project and is not a certified child-safety or production-ready service.

- Use parent-managed accounts.
- Use fictional information for demonstrations.
- Avoid collecting children's full names, precise locations, school details, or contact information.
- Use nicknames and broad age groups.
- Do not upload identifiable or sensitive photographs.

Before public deployment, additional security and privacy measures should be considered, including email verification, password recovery, rate limiting, secure session management, audit logs, backups, file validation, and appropriate parental consent.

Review applicable child privacy laws before collecting real children's information.

## Environment Variables for Deployment

For production deployment, configure environment variables through the hosting provider rather than uploading `.env` files.

The backend requires:

- `PORT`
- `MONGO_URI`
- `JWT_SECRET`
- `ADMIN_NAME`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `CLIENT_URL`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

The frontend must be configured with the deployed backend API URL if required by its API configuration.

## API Overview

### Authentication

- `POST /api/auth/register` – Register a parent
- `POST /api/auth/login` – Parent or admin login
- `GET /api/auth/me` – Get authenticated user information

### Child Profiles

- `GET /api/children` – Get child profiles
- `POST /api/children` – Create a child profile
- `DELETE /api/children/:id` – Delete a child profile

### Artwork

- `GET /api/artworks` – Get public artwork
- `POST /api/artworks` – Upload artwork
- `GET /api/artworks/mine` – Get the parent's artwork
- `GET /api/artworks/:id` – Get artwork details
- `DELETE /api/artworks/:id` – Delete personal artwork
- `POST /api/artworks/:id/like` – Like or unlike artwork
- `POST /api/artworks/:id/comments` – Add a comment
- `POST /api/artworks/:id/report` – Report artwork

### Parent Discussions

- `GET /api/discussions` – Get discussions
- `POST /api/discussions` – Create a discussion
- `POST /api/discussions/:id/comments` – Add a discussion comment
- `POST /api/discussions/:id/report` – Report a discussion

### Admin

- `GET /api/admin/stats` – Get dashboard statistics
- `GET /api/admin/artworks` – View artwork submissions
- `PATCH /api/admin/artworks/:id` – Update artwork moderation status
- `GET /api/admin/reports` – View submitted reports
- `PATCH /api/admin/reports/:id` – Update report status

### Health Check

- `GET /api/health` – Check backend availability

## Deployment

The project can be deployed using:

- **GitHub:** Source code repository
- **Render:** Backend hosting
- **Vercel:** Frontend hosting
- **MongoDB Atlas:** Cloud database
- **Cloudinary:** Artwork image storage

Configure all production environment variables securely through the hosting providers.

---

**Project:** LittleCanvas – Children Creative Art Showcase & Parent Community Portal
