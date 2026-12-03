# Full-Stack Web Development — Daily Learning Log

**Learning period:** November 24 – December 4, 2026  
**Focus:** Full-stack web development  
**Approach:** Practical learning, hands-on exercises, and technical concepts

This repository records the daily learning activities and exercises, and includes a working student-management application that brings the frontend, REST API, uploads, and authentication concepts together.

## Daily development activities

### Day 01 — November 24, 2026: HTML, CSS & JavaScript fundamentals

- Studied HTML document structure, tags, and elements.
- Practiced creating web page layouts and developed a basic resume webpage.
- Applied CSS for styling, colours, spacing, and alignment.
- Explored basic JavaScript functionality.
- **Exercise:** [Day 01 — Resume webpage](learning-days/Day-01/README.md).

### Day 02 — November 25, 2026: React.js fundamentals

- Learned React application structure, JSX, and functional components.
- Practiced component creation and reusability.
- Studied props and state and communication between components.
- **Exercise:** [Day 02 — Components, props, and state](learning-days/Day-02/README.md).

### Day 03 — November 26, 2026: React Context API & state management

- Studied the React Context API, `useContext`, providers, and consumers.
- Practiced global state management and explored the limits of prop drilling.
- **Exercise:** [Day 03 — Context API](learning-days/Day-03/README.md).

### Day 04 — November 27, 2026: React Router & navigation

- Learned client-side routing and practiced `BrowserRouter`, `Routes`, `Route`, and `Link`.
- Studied nested routes, `Outlet`, protected routes, and HTTP status codes.
- **Exercise:** [Day 04 — Routing and protected pages](learning-days/Day-04/README.md).

### Day 05 — November 28, 2026: Website hosting & deployment

- Studied domain names, web hosting, deployment, and GitHub repository hosting.
- Learned website maintenance, continuous availability, and monetization concepts.
- **Exercise:** [Day 05 — Deployment checklist](learning-days/Day-05/README.md).

### Day 06 — November 30, 2026: Node.js & Express.js backend development

- Studied Node.js fundamentals and created an Express.js REST API.
- Practiced GET, POST, PUT, and DELETE and JSON handling with `express.json()`.
- Configured environment variables with dotenv, CORS, and Helmet.
- Reviewed API testing with Postman.
- **Exercise:** [Day 06 — Express API](learning-days/Day-06/README.md).

### Day 07 — December 01, 2026: MongoDB & database integration

- Studied MongoDB databases, collections, documents, and connection strings.
- Practiced CRUD operations and connected a frontend to backend APIs.
- **Exercise:** [Day 07 — MongoDB and API integration](learning-days/Day-07/README.md).

### Day 08 — December 02, 2026: Authentication & authorization

- Studied authentication, authorization, bcrypt hashing, salt rounds, and password comparison.
- Explored JWT header, payload, and signature, as well as cookies versus localStorage.
- Learned the security purpose of HttpOnly cookies.
- **Exercise:** [Day 08 — Authentication concepts](learning-days/Day-08/README.md).

### Day 09 — December 03, 2026: JWT authentication & access control

- Practiced user registration and login workflows, JWT signing and verification, and protected routes.
- Studied authentication middleware, role-based access control (RBAC), and logout.
- Reviewed secure password storage practices.
- **Implemented in:** the API authentication routes, cookie middleware, and role-protected student endpoints described below.

### Day 10 — December 04, 2026: Backend architecture & file uploads

- Planned a review of the authentication workflow, MVC structure, models, controllers, routes, and middleware.
- Studied Multer uploads, Cloudinary concepts, frontend/backend integration, and Postman testing.
- **Status:** scheduled learning activity; December 4 is after the repository's November 24–December 3 work period.
- **Implemented exercise:** this project accepts validated profile images using Multer and stores them locally. Cloudinary is a future extension, not configured in this project.

## Learning outcomes

- Built a working React frontend and an Express REST API.
- Practiced request validation, CORS, Helmet, and HTTP status codes.
- Integrated a MongoDB user model with bcrypt password hashing.
- Implemented JWT authentication in an HttpOnly cookie and role-based API access.
- Added profile-image upload and display with Multer.
- Organized practical exercises with setup, API, and Postman instructions.

## Technologies and tools

| Category | Technologies |
| --- | --- |
| Frontend | HTML5, CSS3, JavaScript, React, Axios |
| React concepts | JSX, props, state, Context API, React Router |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | bcrypt, JWT, HttpOnly cookies |
| File upload | Multer; Cloudinary covered as a learning concept |
| API testing | Postman, Node.js test runner |
| Development and hosting | VS Code, Git, GitHub, website deployment concepts |

## Run the Student Management System

### Requirements

- Node.js 20 or newer and npm.
- MongoDB Community Server or a MongoDB Atlas connection string.

### Install and configure

From the project directory:

```powershell
npm install
Copy-Item .env.example .env
```

Set `MONGO_URI` and a private `JWT_SECRET` of at least 32 characters in `.env`. Never commit `.env` or database credentials.

Create the initial admin account from a private terminal. Use a unique password with 12–72 characters:

```powershell
$env:ADMIN_EMAIL = "admin@example.com"
$env:ADMIN_PASSWORD = "use-a-unique-strong-password"
npm run create-admin
Remove-Item Env:ADMIN_EMAIL
Remove-Item Env:ADMIN_PASSWORD
```

The setup command creates or promotes that account and resets its password. Public registration always creates a student account.

In the first terminal, start MongoDB and the API:

```powershell
npm run dev
```

In a second terminal:

```powershell
Set-Location client
npm install
npm run dev
```

Open the Vite URL, normally `http://localhost:5173`, and sign in. Set `FRONTEND_URL` to the frontend origin. The client defaults to `http://localhost:5000/api`; set `VITE_API_URL` to override it. Use HTTPS and set `NODE_ENV=production` in production.

### Application behavior

- Student records are stored in an in-memory array as required by the CRUD exercise; they reset when the API restarts.
- User accounts are stored separately in MongoDB. Passwords are bcrypt-hashed and excluded from normal queries and API responses.
- Student users can view the directory. Admins can add, edit, and delete records.
- JPG, PNG, and WebP profile images up to 5 MB are stored locally under `server/uploads/`.
- Helmet adds security headers and credentialed CORS is restricted to the configured frontend origin.

## API reference

All student endpoints require the `student_session` HttpOnly cookie. Students may read; only admins may write.

### Authentication

| Method | Endpoint | Purpose | Success |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Register `{ "fullName", "email", "password" }` | `201` |
| `POST` | `/api/auth/login` | Sign in with `{ "email", "password" }` | `200` |
| `GET` | `/api/auth/me` | Return the signed-in user | `200` |
| `POST` | `/api/auth/logout` | Clear the session cookie | `204` |

Passwords must be between 8 and 72 characters. Duplicate email returns `409`; incorrect login credentials return `401`.

### Students

| Method | Endpoint | Purpose | Success |
| --- | --- | --- | --- |
| `GET` | `/api/students` | List students | `200` |
| `GET` | `/api/students/:id` | Get a student | `200` |
| `POST` | `/api/students` | Create a student | `201` |
| `PUT` | `/api/students/:id` | Update a student's details and optional image | `200` |
| `DELETE` | `/api/students/:id` | Delete a student and uploaded image | `200` |

Student fields are `name`, `email`, `age`, and `course`. Create and update accept `multipart/form-data` with an optional file field named `image`. Common error statuses: `400` invalid input, `401` no valid session, `403` insufficient role, `404` unknown student, `413` image too large, and `415` unsupported image type.

### Test with Postman

1. Sign in as the admin using `POST /api/auth/login`; keep Postman's cookie jar enabled.
2. Verify `GET /api/auth/me` and `GET /api/students`.
3. Use **Body → form-data** with text fields `name`, `email`, `age`, `course` and an optional file field named `image` for `POST /api/students`.
4. Test `GET`, `PUT`, and `DELETE /api/students/:id` with the returned student `id`.
5. Sign in as a student: listing works, while write requests return `403`.
6. Log out with `POST /api/auth/logout`; protected student requests then return `401`.

## Tests and build

```powershell
npm test
Set-Location client
npm run build
```

The API tests cover CRUD, input validation, authentication/role gates, and profile-image handling without a MongoDB connection. Registration/login requires MongoDB.

## Project layout

```text
learning-days/             Day 01–08 exercises and notes
client/                    React + Axios application
server.js                  API startup and MongoDB connection
server/app.js              Express, CORS, Helmet, and route setup
server/models/User.js      MongoDB account model
server/middleware/auth.js  JWT cookie authentication and role checks
server/routes/             Authentication and student CRUD
scripts/create-admin.js    Private initial-admin setup
test/                      API behavior tests
.gitignore                 Root-level generated-file and secret exclusions
```

## GitHub and deployment

Repository: [jagetheswaren/student-management-system](https://github.com/jagetheswaren/student-management-system). This is a source repository, not a hosted production app. Deploy the API and frontend to a hosting provider of your choice, configure environment variables there, provision MongoDB, and use HTTPS. Never publish `.env`, passwords, signing keys, or database credentials.
