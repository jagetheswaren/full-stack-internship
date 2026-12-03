# Student Management System

A full-stack learning project combining the three task days:

- **Day 1 — Express REST API:** student CRUD, JSON middleware, CORS, Helmet, and meaningful HTTP status codes.
- **Day 2 — React frontend:** Axios requests, student directory, create/edit/delete controls, and profile image upload/display.
- **Day 3 — Authentication:** MongoDB accounts, bcrypt password hashes, JWT in an HttpOnly cookie, protected routes, role checks, and logout.

## Features

- Student records are held in a server-side **in-memory array** as requested. They are cleared when the API process restarts.
- User accounts are stored separately in MongoDB. Passwords are bcrypt-hashed and never returned by the API.
- Public registration always creates a `student` account; only the private admin setup command can assign the `admin` role.
- Signed-in users can view student records. Only administrators can create, edit, or delete them.
- Student profile images are stored locally in `server/uploads/`. JPG, PNG, and WebP files up to 5 MB are accepted.
- Helmet adds security headers, CORS is restricted to the configured frontend origin, and JSON request bodies are size-limited.

## Requirements

- Node.js 20 or newer
- npm
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## Run locally

From this directory:

```powershell
npm install
Copy-Item .env.example .env
```

Edit `.env` and set a unique `JWT_SECRET` (at least 32 characters) and the MongoDB URI. Do not commit `.env`.

Create the initial admin account from a private terminal by setting `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` (12–72 characters), then run:

```powershell
$env:ADMIN_EMAIL = "admin@example.com"
$env:ADMIN_PASSWORD = "use-a-unique-strong-password"
npm run create-admin
Remove-Item Env:ADMIN_EMAIL
Remove-Item Env:ADMIN_PASSWORD
```

The setup command creates or promotes that account and resets its password to the supplied value. Never use public registration to create an administrator.

Install and start the frontend in a second terminal:

```powershell
Set-Location client
npm install
npm run dev
```

Start the API in the first terminal:

```powershell
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`) and sign in with the admin account. Other accounts can use public registration. For production, use HTTPS and set `NODE_ENV=production` so the authentication cookie is marked `Secure`.

The client uses `http://localhost:5000/api` by default. Override it with `VITE_API_URL` when deploying the frontend elsewhere. Set `FRONTEND_URL` in the API environment to the exact frontend origin.

## API reference

All error responses use JSON in the form `{ "message": "..." }`.

### Authentication

| Method | Endpoint | Purpose | Success |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Register `{ "fullName", "email", "password" }`; sets the session cookie | `201` |
| `POST` | `/api/auth/login` | Sign in with `{ "email", "password" }`; sets the session cookie | `200` |
| `GET` | `/api/auth/me` | Return the current authenticated account | `200` |
| `POST` | `/api/auth/logout` | Clear the session cookie | `204` |

Passwords must be between 8 and 72 characters. Duplicate email addresses return `409`; invalid login credentials return `401`.

### Students

Every student endpoint requires the `student_session` cookie. List and detail endpoints are available to both roles; create, update, and delete require `admin`.

| Method | Endpoint | Purpose | Success |
| --- | --- | --- | --- |
| `GET` | `/api/students` | List students | `200` |
| `GET` | `/api/students/:id` | Get a student | `200` |
| `POST` | `/api/students` | Create a student | `201` |
| `PUT` | `/api/students/:id` | Replace a student's details; image is optional | `200` |
| `DELETE` | `/api/students/:id` | Delete a student and its uploaded image | `200` |

Student fields are `name`, `email`, `age`, and `course`. Create and update accept `multipart/form-data` so an optional `image` file can be sent with the fields. The returned `imageUrl` can be loaded from the API origin, for example `http://localhost:5000/uploads/<file>`.

Common statuses: `400` invalid input, `401` missing/invalid session, `403` insufficient role, `404` unknown student, `413` image too large, and `415` unsupported image type.

## Test with Postman

1. Register the configured admin email at `POST /api/auth/register`. Keep cookies enabled in Postman; the API sets `student_session` as HttpOnly.
2. Verify `GET /api/auth/me` and `GET /api/students`.
3. Use `POST /api/students` with **Body → form-data**: add text fields `name`, `email`, `age`, `course` and an optional file field named `image`.
4. Copy the returned `id` and test `GET /api/students/:id`, `PUT /api/students/:id`, and `DELETE /api/students/:id`.
5. Register/login with a different email and verify that student reads work while writes return `403`.
6. Call `POST /api/auth/logout`, then verify that protected student requests return `401`.

## Run tests and build

```powershell
npm test
Set-Location client
npm install
npm run build
```

The API tests exercise student CRUD, validation, authentication/role gates, and image uploads without requiring a MongoDB connection. Registration/login integration requires MongoDB.

## Repository layout

```text
server.js                 API startup and MongoDB connection
server/app.js             Express app, CORS, Helmet, routes
server/models/User.js     MongoDB account model
server/middleware/auth.js Cookie JWT authentication and roles
server/routes/            Authentication and in-memory student CRUD
client/                   React + Axios frontend
test/                     Node.js API tests
```

## GitHub

Keep `.env`, MongoDB credentials, and production secrets private. Commit `.env.example`, not `.env`. To publish, create a GitHub repository and push this project directory as its own repository; the frontend and API can be deployed separately using the environment variables above.
