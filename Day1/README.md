# Simple cookie authentication demo

Run this from the backend project folder. It uses the existing `.env` file:

```powershell
node auth-demo/server.js
```

Set `MONGO_URI` (or `MONGODB_URI`) and `JWT_SECRET` in `.env` first. The server
uses the `auth_demo` database, which you can open in MongoDB Compass. Registered
accounts are stored in the `authdemousers` collection.

## Try it in Postman

Use `http://localhost:4000` as the base URL and select **Body → raw → JSON**:

1. `POST /api/auth/register`
   ```json
   { "name": "Sam", "email": "sam@example.com", "password": "password123" }
   ```
2. `POST /api/auth/login` with the same email and password. Postman stores the
   `token` HttpOnly cookie from the response; keep cookies enabled.
3. `GET /api/auth/me` identifies the logged-in user.
4. `GET /api/protected` is available only after login.
5. `GET /api/admin` requires the user's role to be `admin`. To test it, change
   that user's `role` from `user` to `admin` in MongoDB Compass, then call the
   endpoint again.
6. `POST /api/auth/logout` clears the cookie.

`GET /health` reports whether the server is connected to MongoDB.

For local development, the cookie is not marked `Secure`; in production it is.
