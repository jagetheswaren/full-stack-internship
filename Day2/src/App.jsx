import React, { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api/users";
const EMPTY_FORM = { fullName: "", email: "", age: "", role: "student" };

async function fetchUsers(signal) {
  const response = await fetch(API_URL, { signal });
  if (!response.ok) {
    throw new Error("Could not load users. Check that the API server is running.");
  }

  const data = await response.json();
  const users = Array.isArray(data) ? data : data.users;
  if (!Array.isArray(users)) {
    throw new Error("The users API returned an unexpected response.");
  }
  return users;
}

function getUserId(user) {
  return user._id ?? user.id;
}

export default function App() {
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    fetchUsers(controller.signal)
      .then(setUsers)
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(requestError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setError("");
    setSaving(true);

    try {
      const body = new FormData();
      Object.entries({ ...formData, age: String(Number(formData.age)) }).forEach(
        ([key, value]) => body.append(key, value),
      );
      if (selectedImage) body.append("image", selectedImage);

      const response = await fetch(API_URL, {
        method: "POST",
        body,
      });
      const user = await response.json();
      if (!response.ok) throw new Error(user.message || "Could not create the user.");

      setFormData(EMPTY_FORM);
      setSelectedImage(null);
      form.reset();
      setUsers((current) => [...current, user]);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setError("");
    setDeletingId(id);

    try {
      const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Could not delete the user.");

      setUsers((current) => current.filter((user) => getUserId(user) !== id));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="page">
      <header className="page-header">
        <p className="eyebrow">PULSEWORKS</p>
        <h1>User management</h1>
        <p className="subtitle">Create and manage student accounts.</p>
      </header>

      <section className="panel" aria-labelledby="create-heading">
        <h2 id="create-heading">Add new user</h2>
        <form className="user-form" onSubmit={handleSubmit}>
          <label>
            Full name
            <input
              name="fullName"
              type="text"
              placeholder="Enter your name"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Email
            <input
              name="email"
              type="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Age
            <input
              name="age"
              type="number"
              min="1"
              placeholder="Enter age"
              value={formData.age}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Role
            <select name="role" value={formData.role} onChange={handleChange}>
              <option value="student">Student</option>
            </select>
          </label>
          <label>
            Profile image (optional)
            <input
              name="image"
              type="file"
              accept="image/*"
              onChange={(event) => setSelectedImage(event.target.files?.[0] ?? null)}
            />
          </label>
          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? "Creating..." : "Create user"}
          </button>
        </form>
      </section>

      <section className="panel" aria-labelledby="users-heading">
        <div className="list-heading">
          <div>
            <h2 id="users-heading">Users</h2>
            <p className="subtitle">All registered users</p>
          </div>
          <span className="user-count">{users.length}</span>
        </div>

        {error && <p className="error-message" role="alert">{error}</p>}
        {loading ? (
          <p className="empty-message">Loading users...</p>
        ) : users.length === 0 ? (
          <p className="empty-message">No users yet. Add the first one above.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Full name</th>
                  <th>Image</th>
                  <th>Email</th>
                  <th>Age</th>
                  <th>Role</th>
                  <th><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const id = getUserId(user);
                  return (
                    <tr key={id}>
                      <td>{user.fullName}</td>
                      <td>
                        {user.imageUrl ? (
                          <img className="user-image" src={user.imageUrl} alt={`${user.fullName} profile`} />
                        ) : (
                          <span className="no-image">—</span>
                        )}
                      </td>
                      <td>{user.email}</td>
                      <td>{user.age}</td>
                      <td><span className="role-tag">{user.role}</span></td>
                      <td className="action-cell">
                        <button
                          className="delete-button"
                          type="button"
                          onClick={() => handleDelete(id)}
                          disabled={deletingId === id}
                          aria-label={`Delete ${user.fullName}`}
                        >
                          {deletingId === id ? "Deleting..." : "Delete"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
