# Gemini Chat

A standalone, dark-first AI chat application built with React, Tailwind CSS, Express, and the Google Gemini API. The browser only talks to the Express API; the Gemini API key stays in the server environment.

## Run locally

Requirements: Node.js 20 or newer and npm.

1. In this directory, install the API dependencies and configure its environment:

   ```powershell
   npm install
   Copy-Item .env.example .env
   ```

2. Set `GEMINI_API_KEY` in `.env`. Optionally set `GEMINI_MODEL`, `PORT`, and `FRONTEND_URL`.
3. In a terminal, start the API:

   ```powershell
   npm run dev
   ```

4. In another terminal, install and start the frontend:

   ```powershell
   Set-Location client
   npm install
   npm run dev
   ```

Open the Vite URL (normally `http://localhost:5173`). The frontend proxies `/api` requests to `http://localhost:5000`; set `VITE_API_URL` to use another API origin.

## API

`POST /api/ai/chat` accepts `{ "message": "Your question", "history": [] }` and returns `{ "reply": "Gemini's response" }`. `history` is optional and may contain up to 20 prior `{ "role": "user" | "assistant", "content": "..." }` messages so follow-ups retain context. Messages must contain 1–4000 non-whitespace characters. The endpoint allows 10 requests per IP every 15 minutes. `GET /api/health` reports API availability.

Never put `GEMINI_API_KEY` in the frontend or commit `.env`. For production, configure the key and `FRONTEND_URL` in the API host's private environment settings.

## Verify

```powershell
npm test
Set-Location client
npm run build
```
