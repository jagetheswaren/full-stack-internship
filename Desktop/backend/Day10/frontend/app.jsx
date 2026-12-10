import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import "./src/App.css";

const serverUrl =
  import.meta.env.VITE_SERVER_URL || "http://localhost:5001";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [socket, setSocket] = useState(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const login = async (event) => {
    event.preventDefault();
    setError("");
    setIsLoggingIn(true);

    try {
      const response = await fetch(`${serverUrl}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed.");
        return;
      }

      if (typeof data.token !== "string") {
        throw new Error("The server did not return a login token.");
      }

      setToken(data.token);
      setError("");
    } catch (loginError) {
      console.error("Login failed:", loginError);
      setError("Unable to connect to the server.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  useEffect(() => {
    if (!token) return undefined;

    const newSocket = io(serverUrl, {
      auth: { token },
    });

    const handleConnect = () => {
      setSocketConnected(true);
      setError("");
    };
    const handleDisconnect = () => setSocketConnected(false);
    const handleConnectError = (connectionError) => {
      setSocketConnected(false);
      setError(`Socket connection failed: ${connectionError.message}`);
    };
    const handleAnnouncement = (data) => {
      if (
        !data ||
        typeof data.sender !== "string" ||
        typeof data.message !== "string"
      ) {
        console.error("Received an invalid announcement.");
        return;
      }

      setMessages((previousMessages) => [...previousMessages, data]);
    };

    setSocket(newSocket);
    newSocket.on("connect", handleConnect);
    newSocket.on("disconnect", handleDisconnect);
    newSocket.on("connect_error", handleConnectError);
    newSocket.on("receiveAnnouncement", handleAnnouncement);

    return () => {
      newSocket.off("connect", handleConnect);
      newSocket.off("disconnect", handleDisconnect);
      newSocket.off("connect_error", handleConnectError);
      newSocket.off("receiveAnnouncement", handleAnnouncement);
      newSocket.disconnect();
    };
  }, [token]);

  const sendAnnouncement = (event) => {
    event.preventDefault();
    const trimmedMessage = message.trim();

    if (!trimmedMessage) return;
    if (!socket?.connected) {
      setError("Wait for the authenticated socket to connect.");
      return;
    }

    socket.emit("sendAnnouncement", trimmedMessage);
    setMessage("");
    setError("");
  };

  const logout = () => {
    socket?.disconnect();
    setSocket(null);
    setSocketConnected(false);
    setToken("");
    setPassword("");
    setMessages([]);
    setError("");
  };

  if (!token) {
    return (
      <main className="auth-page">
        <section className="auth-card" aria-labelledby="login-title">
          <p className="eyebrow">DAY 10 · STUDENT PORTAL</p>
          <h1 id="login-title">Student Login</h1>
          <p className="intro">Sign in to join the live announcements.</p>

          <form className="auth-form" onSubmit={login}>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            {error && <p className="error-message" role="alert">{error}</p>}

            <button type="submit" disabled={isLoggingIn}>
              {isLoggingIn ? "Signing in..." : "Login"}
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="announcements-page">
      <section className="announcements-card">
        <header className="announcements-header">
          <div>
            <p className="eyebrow">DAY 10 · SOCKET.IO</p>
            <h1>College Live Announcements</h1>
            <p className="signed-in">Logged in as {email}</p>
          </div>
          <button className="logout-button" type="button" onClick={logout}>
            Log out
          </button>
        </header>

        <p className="connection-status" role="status">
          Socket: {socketConnected ? "Connected" : "Connecting..."}
        </p>

        <form className="announcement-form" onSubmit={sendAnnouncement}>
          <label htmlFor="announcement">Write an announcement</label>
          <div className="form-row">
            <input
              id="announcement"
              type="text"
              maxLength={300}
              placeholder="Enter announcement"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              required
            />
            <button
              type="submit"
              disabled={!message.trim() || !socketConnected}
            >
              Send
            </button>
          </div>
        </form>

        {error && <p className="error-message" role="alert">{error}</p>}

        <section className="notifications" aria-live="polite">
          <h2>Notifications: {messages.length}</h2>
          {messages.length === 0 ? (
            <p className="empty-state">No announcements yet.</p>
          ) : (
            <ul className="message-list">
              {messages.map((item, index) => (
                <li key={`${index}-${item.sender}-${item.message}`}>
                  <strong>{item.sender}:</strong> {item.message}
                </li>
              ))}
            </ul>
          )}
        </section>
      </section>
    </main>
  );
}

export default App;
