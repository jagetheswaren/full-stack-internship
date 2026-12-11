# Full-Stack Internship

Daily hands-on projects and learning notes covering frontend development, backend APIs, databases, authentication, testing, deployment, and AI-powered applications.

> **Current focus:** building practical full-stack applications with React, Node.js, Express, MongoDB, and modern AI services.

[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-API-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)

## What’s in this repository

- **Daily exercises:** focused practice from HTML and React fundamentals through Docker, CI, and retrieval-augmented generation.
- **Student Management System:** a React and Express application with student CRUD, MongoDB-backed accounts, and role-based access.
- **PulseWorks AI:** a full-stack collaboration platform with a public live deployment.
- **PulseWorks RAG:** a compact Gemini and Pinecone API that answers questions from uploaded TXT documents.

## Learning roadmap

| Day | Topic | Project or notes |
| --- | --- | --- |
| 01 | HTML, CSS, and JavaScript fundamentals | [Day 1 exercises](Day1/) |
| 02 | React fundamentals, JSX, components, props, and state | [Day 2 exercises](Day2/) |
| 03 | Context API and shared state | [Day 3 exercises](Day3/) |
| 04 | React Router and navigation | [Day 4 exercises](Day4/) |
| 05 | Hosting, domains, and deployment concepts | [Day 5 exercises](Day5/) |
| 06 | Node.js, Express, REST APIs, and middleware | [Day 6 exercises](Day6/) |
| 07 | MongoDB and CRUD integration | [Day 7 exercises](Day7/) |
| 08 | Password hashing, JWTs, cookies, and authorization | [Day 8 exercises](Day8/) |
| 09 | Authentication and access control in the student app | [Day 9 project](Day9/) |
| 10 | JWT login, file uploads, and live announcements | [Day 10 project](Day10/) |
| 11 | PulseWorks AI full-stack application | [Project overview](pulseworks-ai/README.md) · [Day 11 notes](Day11/README.md) |
| 12 | API testing and security review | [Day 12 notes](Day12/README.md) |
| 13 | Docker Compose exercise | [Day 13 notes](Day13/README.md) |
| 14 | Jest tests and GitHub Actions CI | [Day 14 project](Day14/pulseworks-ci-cd/) |
| 15 | Gemini embeddings, Pinecone search, and RAG | [Day 15 project](Day15/pulseworks-rag/) |

## Featured projects

### Student Management System

The root application combines a React frontend with an Express REST API.

**Features**

- List, create, update, and delete student records.
- Register and sign in with MongoDB-backed accounts and bcrypt password hashing.
- Protect API routes with JWTs in HttpOnly cookies and enforce student/admin roles.
- Upload optional JPG, PNG, or WebP profile images with Multer.
- Validate request data and return clear HTTP error codes.

**Run locally**

Requirements: Node.js 20 or newer, npm, and MongoDB Community Server or MongoDB Atlas.

```powershell
npm install
Copy-Item .env.example .env
```

Set `MONGO_URI` and a private `JWT_SECRET` of at least 32 characters in `.env`. Create the first admin account from a private terminal:

```powershell
$env:ADMIN_EMAIL = "admin@example.com"
$env:ADMIN_PASSWORD = "use-a-unique-strong-password"
npm run create-admin
Remove-Item Env:ADMIN_EMAIL
Remove-Item Env:ADMIN_PASSWORD
```

Start the API from the repository root:

```powershell
npm run dev
```

In another terminal, start the frontend:

```powershell
Set-Location client
npm install
npm run dev
```

Open the Vite URL, normally `http://localhost:5173`. Set `FRONTEND_URL` to the exact frontend origin. The client API defaults to `http://localhost:5000/api`; set `VITE_API_URL` to override it.

**API routes**

All student routes require the `student_session` HttpOnly cookie. Students can read records; only admins can write.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register a student account |
| `POST` | `/api/auth/login` | Sign in |
| `GET` | `/api/auth/me` | Get the signed-in user |
| `POST` | `/api/auth/logout` | Clear the session |
| `GET` | `/api/students` | List students |
| `GET` | `/api/students/:id` | Get a student |
| `POST` | `/api/students` | Create a student (admin) |
| `PUT` | `/api/students/:id` | Update a student (admin) |
| `DELETE` | `/api/students/:id` | Delete a student (admin) |

Student records use an in-memory array for the CRUD exercise and reset when the API restarts. User accounts are stored in MongoDB. Uploaded profile images are stored on the API server; Cloudinary is not configured.

### PulseWorks AI

A full-stack MERN collaboration platform. See the [project documentation](pulseworks-ai/README.md) for features, architecture, and setup.

| Service | Link |
| --- | --- |
| Live web app | [pulseworks-ai-eight.vercel.app](https://pulseworks-ai-eight.vercel.app) |
| GitHub Pages frontend | [jagetheswaren.github.io/pulseworks-ai](https://jagetheswaren.github.io/pulseworks-ai/) |
| Backend API | [pulseworks-ai-backend-btjl.onrender.com](https://pulseworks-ai-backend-btjl.onrender.com) |
| API health check | [Check API status](https://pulseworks-ai-backend-btjl.onrender.com/api/v1/health) |

Container images: `ghcr.io/jagetheswaren/pulseworks-ai-backend:latest` and `ghcr.io/jagetheswaren/pulseworks-ai-frontend:latest`.

### Day 15 — PulseWorks RAG

Upload a `.txt` document, split it into chunks, embed those chunks with Gemini, and store them in Pinecone. Ask a question to retrieve the three most relevant chunks and generate an answer grounded in their text.

**Run the API**

1. Create a Pinecone dense index named `pulseworks-docs` with **1536 dimensions** and **cosine** metric.
2. Open [`Day15/pulseworks-rag/`](Day15/pulseworks-rag/), copy `.env.example` to `.env`, and set `PINECONE_API_KEY` and `GEMINI_API_KEY`.
3. Install dependencies and start the server:

```bash
npm install
npm start
```

The API listens on `http://localhost:5000`.

| Method | Endpoint | Request |
| --- | --- | --- |
| `POST` | `/api/documents/upload` | `multipart/form-data`, TXT file in the `document` field |
| `POST` | `/api/documents/ask` | JSON body: `{ "question": "What is Artificial Intelligence?" }` |

See the [Day 15 README](Day15/pulseworks-rag/README.md) for the complete quick start.

## Repository layout

```text
Day1/–Day10/                 Daily learning exercises and projects
Day11/–Day14/                Project notes, security/testing, Docker, and CI
Day15/pulseworks-rag/        Gemini + Pinecone document question-answering API
client/                      Student app React frontend
server.js                    Student app API entry point
server/                      Express routes, models, and middleware
scripts/create-admin.js      Initial administrator setup
test/                        Student app API tests
pulseworks-ai/               Full-stack collaboration platform
```

## Tools and technologies

| Area | Tools |
| --- | --- |
| Frontend | HTML, CSS, JavaScript, React, Axios, React Router |
| Backend | Node.js, Express, REST APIs, Multer, Socket.IO |
| Data and security | MongoDB, Mongoose, bcrypt, JWT, HttpOnly cookies |
| AI and search | Gemini, embeddings, Pinecone |
| Quality and delivery | Postman, Jest, GitHub Actions, Docker, Git, GitHub |

## GitHub project details

These links provide the repository’s release history, deployment activity, package links, contributor graph, and language breakdown.

| Section | Details |
| --- | --- |
| [About](https://github.com/jagetheswaren/full-stack-internship) | A full-stack learning portfolio with React, Node.js, MongoDB, PulseWorks AI, and Gemini + Pinecone RAG projects. The repository topics identify the main tools and areas. |
| [Releases](https://github.com/jagetheswaren/full-stack-internship/releases) | No formal GitHub release has been published yet. Project code and changes are available from the `main` branch and the day-specific folders. |
| [Deployments](https://github.com/jagetheswaren/full-stack-internship/deployments) | GitHub Pages deployment history is available here. The live PulseWorks AI frontend and API are listed in the [PulseWorks AI section](#pulseworks-ai). |
| [Packages](https://github.com/users/jagetheswaren/packages?repo_name=full-stack-internship) | The PulseWorks AI backend and frontend container image names are listed in the [PulseWorks AI section](#pulseworks-ai). Package availability depends on GitHub Packages access. |
| [Contributors](https://github.com/jagetheswaren/full-stack-internship/graphs/contributors) | GitHub’s contributor graph currently lists `jagetheswaren` as the repository contributor. The graph is calculated from commits on the default branch. |
| [Languages](https://github.com/jagetheswaren/full-stack-internship) | GitHub detects languages from tracked source files. Current breakdown: JavaScript 92.6%, CSS 6.3%, HTML 1.0%, and Dockerfile 0.1%. This changes as the repository code changes. |

## Security notes

- Keep `.env`, API keys, database credentials, passwords, and signing secrets private.
- Use `.env.example` as a template; never commit a populated `.env` file.
- The Day 15 app uses a Pinecone index with 1536-dimensional vectors. The index configuration must match the embedding output size.

## About

This repository documents an ongoing full-stack internship learning journey through practical projects and incremental development. Browse the day folders for the code and notes associated with each topic.

**Repository:** [github.com/jagetheswaren/full-stack-internship](https://github.com/jagetheswaren/full-stack-internship)
