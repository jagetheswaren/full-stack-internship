# Day 05 — Website Hosting & Deployment

**Date:** November 28, 2026

## Learning notes

- A domain name is a human-readable address; DNS maps it to hosting infrastructure.
- A static frontend can be built with `npm run build` in `client` and hosted on a static web host.
- The Express API needs a Node.js host; MongoDB must be reachable by that host.
- Configure runtime secrets and URLs in the host's environment settings rather than in source code.
- Use HTTPS for the frontend and API; secure cookies require `NODE_ENV=production`.
- GitHub stores this project's source. Publishing source to GitHub does not by itself deploy or run the application.

## Deployment checklist

- [ ] Choose a frontend host and a Node.js API host.
- [ ] Provision MongoDB and restrict database network access.
- [ ] Configure `MONGO_URI`, a strong `JWT_SECRET`, `FRONTEND_URL`, and `NODE_ENV`.
- [ ] Configure the frontend `VITE_API_URL` to the deployed API `/api` URL.
- [ ] Configure credentialed CORS for the exact frontend origin.
- [ ] Serve both apps over HTTPS; confirm cookie `Secure` behavior.
- [ ] Create the administrator using the private `npm run create-admin` command.
- [ ] Run tests, build the frontend, and verify login, upload, and CRUD against the deployment.
- [ ] Keep `.env`, passwords, and production secrets out of Git.

**Current status:** The source is on GitHub; no production web hosting or domain has been configured.
