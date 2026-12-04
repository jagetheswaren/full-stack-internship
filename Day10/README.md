# Day 10: JWT Login and Live Announcements

The React frontend signs in against the Express API. A successful login returns a short-lived JWT, which the frontend uses to authenticate its Socket.IO connection. Signed-in students can broadcast announcements to connected clients.

## Configure and run

Use two PowerShell terminals.

In the first terminal, configure and start the backend:

```powershell
cd C:\Users\jaget\Desktop\backend\Day10\backend
Copy-Item .env.example .env
```

Edit `.env` and set `JWT_SECRET` to a private random value at least 32 characters long. `.env` is ignored by Git; do not commit it. Then run:

```powershell
npm install
npm run dev
```

In the second terminal, start the frontend:

```powershell
cd C:\Users\jaget\Desktop\backend\Day10\frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The local demo login values are in `backend\.env.example` (`DEMO_EMAIL` and `DEMO_PASSWORD`). They are for learning only; do not use these demo credentials in a deployed application.

The backend uses port 5001 by default so it can run alongside Day9 on port 5000. If you change the backend port, update `PORT` in `backend\.env` and set `VITE_SERVER_URL` in `frontend\.env.local` to the matching URL, such as `http://localhost:5010`.

To build the frontend for production, run `npm run build` in the frontend directory. The backend serves the generated `frontend\dist` files.

## Main files

- `frontend\app.jsx`: login, authenticated Socket.IO connection, and announcement interface.
- `frontend\src\App.jsx`: Vite entry's re-export of the app component.
- `backend\server.js`: login endpoint, JWT verification, and announcement broadcasting.
- `backend\.env.example`: local environment-variable template; copy it to `.env` and set a private JWT secret.
