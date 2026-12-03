# Day 07 — MongoDB & Database Integration

**Date:** December 01, 2026

## Concepts practised

- MongoDB databases, collections, documents, and connection strings.
- Mongoose schemas and queries.
- Connecting a frontend to a backend API.
- Choosing persistence deliberately for each type of data.

## Implemented exercise

The API connects to MongoDB using `MONGO_URI`. [`server/models/User.js`](../../server/models/User.js) defines the account model; authentication routes create, find, and verify accounts. The React client uses Axios to call the API.

**Important design distinction:** Student records remain in memory because the original Day 1 task explicitly requires an array with no database. User accounts use MongoDB because the authentication task explicitly requires persistent user storage. Student records therefore reset when the API restarts.

The app and schema setup steps are documented in the [main README](../../README.md#run-the-student-management-system).
