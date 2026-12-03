# Day 04 — React Router & Navigation

**Date:** November 27, 2026

## Goals

- Understand client-side navigation with `BrowserRouter`, `Routes`, `Route`, and `Link`.
- Organize nested page layouts with `Outlet`.
- Distinguish an authenticated UI from authorization enforced by the API.

## Practical exercise

The current frontend is a single-page workspace. This sample demonstrates the route/layout pattern with React Router:

Install React Router in the client before using the example:

```powershell
Set-Location client
npm install react-router-dom
```

```jsx
import { BrowserRouter, Link, Outlet, Route, Routes } from "react-router-dom";

function Layout() {
  return (
    <>
      <nav><Link to="/">Home</Link> · <Link to="/students">Students</Link></nav>
      <Outlet />
    </>
  );
}

function RequireUser({ user, children }) {
  return user ? children : <p>Please sign in to continue.</p>;
}

export default function App({ user }) {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<h1>Home</h1>} />
          <Route
            path="/students"
            element={<RequireUser user={user}><h1>Student directory</h1></RequireUser>}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

A client-side route guard improves navigation experience; it is not a security boundary. The Express API independently verifies the signed session and role, returning `401` or `403` when access is not allowed.
