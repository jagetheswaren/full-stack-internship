# Day 02 — React Fundamentals

**Date:** November 25, 2026

## Goals

- Understand a React app, JSX, and functional components.
- Pass data into a reusable component with props.
- Track local interaction state with `useState`.

## Practical exercise

Review the running student-management interface in [`client/src/App.jsx`](../../client/src/App.jsx). It contains a React form, account view, reusable list rendering, controlled inputs, and state-driven feedback. The sample below isolates the component/props/state concepts.

```jsx
import { useState } from "react";

function StudentCard({ name, course }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article>
      <h2>{name}</h2>
      <button onClick={() => setExpanded(!expanded)}>
        {expanded ? "Hide course" : "Show course"}
      </button>
      {expanded && <p>{course}</p>}
    </article>
  );
}

export default function App() {
  return <StudentCard name="Alex Morgan" course="Web Development" />;
}
```

`name` and `course` are props; `expanded` is local component state. Keeping the card independent makes it reusable.
