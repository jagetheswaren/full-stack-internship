# Full-Stack :internship

## Daily Learning & Development Log

**Duration:** November 24 – December 4, 2026  
**Focus:** Full-Stack Web Development  
**Learning Approach:** Practical Learning | Hands-on Exercises | Technical Concepts

This repository contains the existing Day 1–Day 8 exercise folders, a full-stack Student Management System, and the learning log below. Each day folder remains separate and has its own `.gitignore`; a root `.gitignore` also protects the application and all nested day folders.

## 📅 Daily Development Activities

### Day 01 – November 24, 2026
**HTML, CSS & JavaScript Fundamentals**

- Studied HTML document structure, tags and elements.
- Practiced creating web page layouts using HTML.
- Developed a basic resume webpage.
- Applied CSS for styling, colours, spacing and alignment.
- Explored basic JavaScript functionality.
- Existing exercise files: [`Day1/`](Day1/).

### Day 02 – November 25, 2026
**React.js Fundamentals**

- Learned React application structure.
- Understood JSX syntax and functional components.
- Practiced component creation and reusability.
- Studied Props and State.
- Understood communication between React components.
- Existing exercise files: [`Day2/`](Day2/).

### Day 03 – November 26, 2026
**React Context API & State Management**

- Studied the React Context API.
- Practiced implementing the `useContext` hook.
- Learned Context Provider and Consumer concepts.
- Understood global state management.
- Explored prop drilling and its limitations.
- Existing exercise files: [`Day3/`](Day3/).

### Day 04 – November 27, 2026
**React Router & Navigation**

- Learned client-side routing.
- Practiced BrowserRouter, Routes and Route.
- Implemented navigation using Link.
- Studied nested routing and Outlet.
- Understood protected routes and HTTP status codes.
- Existing exercise files: [`Day4/`](Day4/).

### Day 05 – November 28, 2026
**Website Hosting & Deployment**

- Studied domain names and web hosting.
- Explored website deployment processes.
- Learned GitHub repository hosting.
- Studied website monetization concepts.
- Understood website maintenance and continuous availability.
- Existing exercise files: [`Day5/`](Day5/).

### Day 06 – November 30, 2026
**Node.js & Express.js Backend Development**

- Studied Node.js fundamentals.
- Created an Express.js server.
- Learned REST API architecture.
- Practiced GET, POST, PUT and DELETE methods.
- Implemented JSON request handling using `express.json()`.
- Configured environment variables using dotenv.
- Studied CORS and Helmet middleware.
- Tested API endpoints using Postman.
- Existing exercise files: [`Day6/`](Day6/).

### Day 07 – December 01, 2026
**MongoDB & Database Integration**

- Studied MongoDB database architecture.
- Connected MongoDB Compass with the local database.
- Learned databases, collections and documents.
- Practiced CRUD operations.
- Understood MongoDB connection strings.
- Integrated frontend and backend APIs.
- Practiced creating, retrieving and deleting user records.
- Existing exercise files and integration example: [`Day7/`](Day7/).

### Day 08 – December 02, 2026
**Authentication & Authorization**

- Studied authentication and authorization concepts.
- Implemented password hashing concepts using bcrypt.
- Learned password comparison and salt rounds.
- Explored JWT-based authentication.
- Understood JWT Header, Payload and Signature.
- Compared cookies and localStorage.
- Studied HttpOnly cookie security.
- Existing exercise files: [`Day8/`](Day8/).

### Day 09 – December 03, 2026
**JWT Authentication & Access Control**

- Studied user registration and login workflows.
- Learned JWT token generation and verification.
- Explored protected routes.
- Understood authentication middleware.
- Studied role-based access control (RBAC).
- Learned secure logout implementation.
- Revised secure password storage practices.
- Implemented these concepts in the Student Management System below.

### Day 10 – December 04, 2026
**Backend Architecture & File Upload Concepts**

- Revised the complete authentication workflow.
- Studied MVC architecture and folder organization.
- Understood Models, Controllers and Routes.
- Learned middleware implementation.
- Explored Multer for file upload handling.
- Studied Cloudinary for cloud-based image storage.
- Understood frontend and backend integration.
- Practiced API testing using Postman.

**Status:** Scheduled learning activities. December 4 is after the current work date (December 3, 2026). The project already demonstrates local Multer uploads; Cloudinary is a learning topic and is not configured in this application.

## 🛠️ Technologies & Tools

| Category | Technologies |
| --- | --- |
| Frontend | HTML5, CSS3, JavaScript, React.js, Axios |
| React Concepts | JSX, Props, State, Context API, React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB, MongoDB Compass, Mongoose |
| Authentication | bcrypt, JWT, Cookies |
| API Testing | Postman, Node.js test runner |
| File Upload | Multer, Cloudinary concepts |
| Development Tools | VS Code, Git, GitHub |
| Deployment | Web hosting, domain management |

## 🎯 Learning Outcomes

- Developed an understanding of frontend development using React.js.
- Learned backend application development using Node.js and Express.js.
- Gained practical knowledge of REST API development.
- Understood database integration using MongoDB.
- Learned user authentication and authorization mechanisms.
- Explored secure password handling and JWT authentication.
- Understood file upload and cloud storage concepts.
- Improved understanding of full-stack application architecture.

**Learning Focus:** Continuous improvement through practical exercises, technical implementation and hands-on full-stack development.  
**Status:** Ongoing Learning & Development 🚀

## Student Management System

The root application combines the Express REST API, React/Axios frontend, MongoDB authentication, and student image upload.

### Features

- Student CRUD API with JSON parsing, CORS, Helmet, input validation, and appropriate HTTP status codes.
- React interface to list, add, edit, and delete students; Axios sends credentialed requests.
- Optional JPG, PNG, or WebP profile-image uploads (up to 5 MB), stored locally using Multer.
- MongoDB user accounts with bcrypt-hashed passwords.
- JWT session in an HttpOnly cookie, protected API routes, and admin/student role checks.
- Public registration creates student accounts. Use the private setup script to create the first administrator.
- Student records are kept in an in-memory array as requested for the CRUD exercise; they reset when the API restarts. User accounts are stored in MongoDB.
- Cloudinary is not configured; uploaded images are stored on the API server.

### Requirements

- Node.js 20 or newer and npm.
- MongoDB Community Server or a MongoDB Atlas connection string.

### Run locally

From the repository root:

```powershell
npm install
Copy-Item .env.example .env
```

Set `MONGO_URI` and a private `JWT_SECRET` of at least 32 characters in `.env`. Never commit `.env` or database credentials.

Create the initial admin account from a private terminal, using a unique password with 12–72 characters:

```powershell
$env:ADMIN_EMAIL = "admin@example.com"
$env:ADMIN_PASSWORD = "use-a-unique-strong-password"
npm run create-admin
Remove-Item Env:ADMIN_EMAIL
Remove-Item Env:ADMIN_PASSWORD
```

Start the API:

```powershell
npm run dev
```

In another terminal, start the React frontend:

```powershell
Set-Location client
npm install
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`) and sign in with the admin account. Other users can register from the frontend. Set `FRONTEND_URL` to the exact frontend origin. The client API defaults to `http://localhost:5000/api`; set `VITE_API_URL` to override it.

For production, deploy the frontend and API to hosting providers, provision MongoDB, configure environment variables in the hosts, use HTTPS, and set `NODE_ENV=production` so the session cookie is marked `Secure`.

### API reference

All student endpoints require the `student_session` HttpOnly cookie. Students may read records; only admins may write.

| Method | Endpoint | Purpose | Success |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Register `{ "fullName", "email", "password" }` | `201` |
| `POST` | `/api/auth/login` | Sign in with `{ "email", "password" }` | `200` |
| `GET` | `/api/auth/me` | Identify the authenticated user | `200` |
| `POST` | `/api/auth/logout` | Clear the session cookie | `204` |
| `GET` | `/api/students` | List students | `200` |
| `GET` | `/api/students/:id` | Get a student by ID | `200` |
| `POST` | `/api/students` | Create a student (admin) | `201` |
| `PUT` | `/api/students/:id` | Update a student (admin) | `200` |
| `DELETE` | `/api/students/:id` | Delete a student (admin) | `200` |

Student fields are `name`, `email`, `age`, and `course`. Create and update accept `multipart/form-data` with an optional file field named `image`. Common error statuses: `400` invalid input, `401` missing/invalid session, `403` insufficient role, `404` unknown student, `413` image too large, and `415` unsupported image type.

### Test with Postman

1. Sign in as the admin using `POST /api/auth/login`; keep Postman's cookie jar enabled.
2. Verify `GET /api/auth/me` and `GET /api/students`.
3. Use **Body → form-data** with text fields `name`, `email`, `age`, `course` and an optional file field named `image` for `POST /api/students`.
4. Use the returned student `id` to test `GET`, `PUT`, and `DELETE /api/students/:id`.
5. Sign in as a student: listing works, while write requests return `403`.
6. Call `POST /api/auth/logout`; protected student requests should then return `401`.

### Tests and production build

```powershell
npm test
Set-Location client
npm run build
```

The API tests cover CRUD, input validation, authentication/role gates, and image uploads without requiring MongoDB. Registration and login require MongoDB.

## Repository layout

```text
Day1/–Day8/              Separate daily exercise folders; each has a .gitignore
client/                  React + Axios application
server.js                API startup and MongoDB connection
server/                  Express routes, models, and auth middleware
scripts/create-admin.js  Private initial-admin setup
test/                    API behavior tests
.gitignore               Root-level generated-file and secret exclusions
```

## GitHub

Source repository: [jagetheswaren/full-stack-internship](https://github.com/jagetheswaren/full-stack-internship). Keep `.env`, passwords, signing keys, and database credentials private.

---

## PulseWorks AI — Live Project & Public Launch

The full-stack **PulseWorks AI** MERN collaboration platform is included in [`pulseworks-ai/`](pulseworks-ai/) and mirrored in [jagetheswaren/pulseworks-ai](https://github.com/jagetheswaren/pulseworks-ai).

| Service | Public URL |
|---|---|
| **Live Web App (Vercel)** | https://pulseworks-ai-eight.vercel.app |
| **Live Frontend (GitHub Pages — `pulseworks-ai`)** | https://jagetheswaren.github.io/pulseworks-ai/ |
| **Live Frontend (GitHub Pages — `full-stack-internship`)** | https://jagetheswaren.github.io/full-stack-internship/ |
| **Backend API & Socket.IO (Render)** | https://pulseworks-ai-backend-btjl.onrender.com |
| **API Health Check** | https://pulseworks-ai-backend-btjl.onrender.com/api/v1/health |
| **GHCR Backend Image** | `ghcr.io/jagetheswaren/pulseworks-ai-backend:latest` |
| **GHCR Frontend Image** | `ghcr.io/jagetheswaren/pulseworks-ai-frontend:latest` |
