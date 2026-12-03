# Day 06 — Node.js & Express.js Backend Development

**Date:** November 30, 2026

## Concepts practised

- Node.js and an Express application.
- REST methods: GET, POST, PUT, and DELETE.
- JSON parsing with `express.json()`.
- CORS and Helmet middleware.
- Environment variables with dotenv and API testing with Postman.

## Implemented exercise

See [`server/app.js`](../../server/app.js) for middleware and routing, and [`server/routes/students.js`](../../server/routes/students.js) for student CRUD. The API validates input, uses HTTP status codes, and returns JSON errors. The test file exercises the routes without a database.

Start the API after configuring `.env` and MongoDB:

```powershell
npm run dev
```

Then verify `GET http://localhost:5000/api/health` returns `200`. The remaining student endpoints require an authenticated cookie; see the Postman steps in the [main README](../../README.md#test-with-postman).
