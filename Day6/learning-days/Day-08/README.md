# Day 08 — Authentication & Authorization

**Date:** December 02, 2026

## Concepts practised

- Authentication answers “who is signed in?” Authorization answers “what may they do?”
- bcrypt stores a one-way password hash; login compares a candidate password to that hash.
- A signed JWT carries claims and an expiry. It is not encrypted, so never put secrets in its payload.
- An HttpOnly cookie prevents page JavaScript from reading the session token.
- `localStorage` is accessible to JavaScript and is not an equivalent replacement for an HttpOnly cookie.

## Implemented exercise

- Registration hashes the password before saving a MongoDB account.
- Login compares the submitted password with the stored bcrypt hash.
- The server signs a one-day JWT and puts it in a `student_session` HttpOnly cookie.
- Authentication middleware verifies the token; role middleware restricts student writes to admins.
- Logout clears the cookie.

Review [`server/routes/auth.js`](../../server/routes/auth.js), [`server/middleware/auth.js`](../../server/middleware/auth.js), and [`server/models/User.js`](../../server/models/User.js). Set a long, unique `JWT_SECRET` and use HTTPS in production.
