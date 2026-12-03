import { useEffect, useState } from "react";
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});
const emptyStudent = { name: "", email: "", age: "", course: "" };

function apiError(error) {
  return error.response?.data?.message || "The request failed. Please try again.";
}

function AuthForm({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ fullName: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { data } = await api.post(`/auth/${mode}`, form);
      onAuthenticated(data.user);
    } catch (requestError) {
      setError(apiError(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-card">
        <p className="eyebrow">CAMPUS / ADMIN</p>
        <h1>{mode === "login" ? "Welcome back." : "Create your account."}</h1>
        <p className="muted">
          {mode === "login"
            ? "Sign in to manage your student directory."
            : "Register as a student to access the directory."}
        </p>
        <form className="stack" onSubmit={submit}>
          {mode === "register" && (
            <label>
              Full name
              <input
                autoComplete="name"
                required
                maxLength="100"
                value={form.fullName}
                onChange={(event) => setForm({ ...form, fullName: event.target.value })}
              />
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              minLength="8"
              maxLength="72"
              required
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
          </label>
          {error && <p className="notice error" role="alert">{error}</p>}
          <button className="button primary wide" disabled={busy}>
            {busy ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>
        <p className="switch-mode">
          {mode === "login" ? "New here?" : "Already have an account?"}{" "}
          <button
            className="link-button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
            type="button"
          >
            {mode === "login" ? "Create an account" : "Sign in"}
          </button>
        </p>
      </section>
      <aside className="auth-aside">
        <p className="eyebrow">STUDENT MANAGEMENT SYSTEM</p>
        <h2>A clearer view of your campus community.</h2>
        <p>One place to keep student records organized, up to date, and easy to find.</p>
        <div className="aside-stat"><strong>01</strong><span>Directory, thoughtfully managed</span></div>
        <div className="aside-stat"><strong>02</strong><span>Access designed around your role</span></div>
      </aside>
    </main>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [students, setStudents] = useState([]);
  const [studentForm, setStudentForm] = useState(emptyStudent);
  const [image, setImage] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function loadStudents() {
    setLoading(true);
    try {
      const { data } = await api.get("/students");
      setStudents(data);
      setError("");
    } catch (requestError) {
      if (requestError.response?.status !== 401) setError(apiError(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    api.get("/auth/me")
      .then(({ data }) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setAuthChecked(true));
  }, []);

  useEffect(() => {
    if (user) loadStudents();
  }, [user]);

  async function submitStudent(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setSaving(true);
    setError("");
    try {
      const formData = new FormData();
      Object.entries(studentForm).forEach(([key, value]) => formData.append(key, value));
      if (image) formData.append("image", image);
      if (editingId) {
        await api.put(`/students/${editingId}`, formData);
      } else {
        await api.post("/students", formData);
      }
      setStudentForm(emptyStudent);
      setImage(null);
      setEditingId(null);
      form.reset();
      await loadStudents();
    } catch (requestError) {
      setError(apiError(requestError));
    } finally {
      setSaving(false);
    }
  }

  function editStudent(student) {
    setStudentForm({
      name: student.name,
      email: student.email,
      age: String(student.age),
      course: student.course,
    });
    setImage(null);
    setEditingId(student.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteStudent(student) {
    if (!window.confirm(`Delete ${student.name}'s record?`)) return;
    try {
      await api.delete(`/students/${student.id}`);
      setStudents((current) => current.filter((item) => item.id !== student.id));
    } catch (requestError) {
      setError(apiError(requestError));
    }
  }

  async function logout() {
    try {
      await api.post("/auth/logout");
      setUser(null);
      setStudents([]);
    } catch (requestError) {
      setError(apiError(requestError));
    }
  }

  if (!authChecked) return <main className="loading-screen">Loading your workspace...</main>;
  if (!user) return <AuthForm onAuthenticated={setUser} />;

  return (
    <main className="workspace">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Student management home"><span>SM</span> Student Management</a>
        <div className="account">
          <div className="account-copy">
            <strong>{user.fullName}</strong>
            <span>{user.role}</span>
          </div>
          <button className="button quiet" onClick={logout}>Sign out</button>
        </div>
      </header>

      <section className="page-intro">
        <div>
          <p className="eyebrow">DIRECTORY / OVERVIEW</p>
          <h1>Student directory</h1>
          <p className="muted">A simple, up-to-date view of your campus community.</p>
        </div>
        <div className="summary-card"><span>Students listed</span><strong>{students.length.toString().padStart(2, "0")}</strong></div>
      </section>

      {error && <p className="notice error" role="alert">{error}</p>}

      {user.role === "admin" && (
        <section className="panel editor">
          <div className="section-title">
            <div><p className="eyebrow">RECORDS</p><h2>{editingId ? "Edit student" : "Add a student"}</h2></div>
            {editingId && <button className="link-button" onClick={() => {
              setStudentForm(emptyStudent);
              setEditingId(null);
              setImage(null);
            }}>Cancel edit</button>}
          </div>
          <form className="student-form" onSubmit={submitStudent}>
            <label>Full name<input required maxLength="100" value={studentForm.name} onChange={(event) => setStudentForm({ ...studentForm, name: event.target.value })} /></label>
            <label>Email<input type="email" required value={studentForm.email} onChange={(event) => setStudentForm({ ...studentForm, email: event.target.value })} /></label>
            <label>Age<input type="number" min="1" max="120" required value={studentForm.age} onChange={(event) => setStudentForm({ ...studentForm, age: event.target.value })} /></label>
            <label>Course<input required maxLength="100" value={studentForm.course} onChange={(event) => setStudentForm({ ...studentForm, course: event.target.value })} /></label>
            <label className="file-input">Profile image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setImage(event.target.files?.[0] || null)} /><span>JPG, PNG or WebP · 5 MB max</span></label>
            <button className="button primary" disabled={saving}>{saving ? "Saving..." : editingId ? "Save changes" : "Add student"}</button>
          </form>
        </section>
      )}

      <section className="panel directory">
        <div className="section-title">
          <div><p className="eyebrow">ALL RECORDS</p><h2>Students</h2></div>
          <button className="button quiet" onClick={loadStudents} disabled={loading}>{loading ? "Refreshing..." : "Refresh"}</button>
        </div>
        {loading ? <p className="empty-state">Loading students...</p> : students.length === 0 ? (
          <p className="empty-state">No student records yet.</p>
        ) : (
          <div className="table-scroll">
            <table>
              <thead><tr><th>Student</th><th>Email</th><th>Course</th><th>Age</th>{user.role === "admin" && <th>Actions</th>}</tr></thead>
              <tbody>{students.map((student) => (
                <tr key={student.id}>
                  <td><div className="student-cell">{student.imageUrl
                    ? <img src={`${api.defaults.baseURL.replace(/\/api\/?$/, "")}${student.imageUrl}`} alt="" />
                    : <span className="avatar">{student.name.slice(0, 1).toUpperCase()}</span>}
                    <strong>{student.name}</strong></div></td>
                  <td>{student.email}</td><td>{student.course}</td><td>{student.age}</td>
                  {user.role === "admin" && <td className="row-actions">
                    <button className="link-button" onClick={() => editStudent(student)}>Edit</button>
                    <button className="link-button danger-link" onClick={() => deleteStudent(student)}>Delete</button>
                  </td>}
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>
      <footer>Student Management System <span>•</span> Student data is stored in memory and resets when the API restarts.</footer>
    </main>
  );
}
