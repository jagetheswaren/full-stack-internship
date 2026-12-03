# Day 03 — React Context API & State Management

**Date:** November 26, 2026

## Goals

- Understand Context, Providers, and `useContext`.
- Share state without threading props through every intermediate component.
- Use local component state when the data does not need to be global.

## Practical exercise

The account and directory state in [`client/src/App.jsx`](../../client/src/App.jsx) demonstrates state shared by several parts of a screen. When an application has more nested pages, a Context provider can carry the signed-in account without prop drilling.

```jsx
import { createContext, useContext, useState } from "react";

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [user, setUser] = useState(null);
  return (
    <SessionContext.Provider value={{ user, setUser }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useSession must be used inside SessionProvider");
  return session;
}
```

Wrap the application with `SessionProvider`, then call `useSession()` in a descendant that needs the account. Avoid putting short-lived form state in global context without a reason.
