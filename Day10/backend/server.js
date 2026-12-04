import cors from "cors";
import "dotenv/config";
import express from "express";
import { fileURLToPath } from "node:url";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";

const app = express();
const port = Number(process.env.PORT || 5001);
const frontendPath = fileURLToPath(new URL("../frontend/dist", import.meta.url));
const frontendOrigin = process.env.FRONTEND_URL || "http://localhost:5173";
const allowedOrigins = [frontendOrigin, `http://localhost:${port}`];
const jwtSecret = process.env.JWT_SECRET;
const demoEmail = process.env.DEMO_EMAIL;
const demoPassword = process.env.DEMO_PASSWORD;

if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error("JWT_SECRET must be set to a private value of at least 32 characters.");
}

if (!demoEmail || !demoPassword) {
  throw new Error("DEMO_EMAIL and DEMO_PASSWORD must be set in the backend environment.");
}

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "10kb" }));
app.use(express.static(frontendPath));

app.get("/", (_request, response) => {
  response.send("Welcome to the College Communication System");
});

app.post("/login", (request, response) => {
  const { email, password } = request.body ?? {};

  if (typeof email !== "string" || typeof password !== "string") {
    return response.status(400).json({ message: "Email and password are required." });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (
    normalizedEmail !== demoEmail.trim().toLowerCase() ||
    password !== demoPassword
  ) {
    return response.status(401).json({ message: "Invalid credentials." });
  }

  const token = jwt.sign(
    { id: "101", email: normalizedEmail },
    jwtSecret,
    { expiresIn: "1h" },
  );

  return response.json({ message: "Login successful", token });
});

const server = app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
  },
});

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;

  if (typeof token !== "string") {
    return next(new Error("Unauthorized"));
  }

  try {
    const user = jwt.verify(token, jwtSecret);

    if (typeof user === "string" || typeof user.email !== "string") {
      return next(new Error("Invalid token"));
    }

    socket.data.user = { id: user.id, email: user.email };
    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return next(new Error("Invalid token"));
    }

    return next(error);
  }
});

io.on("connection", (socket) => {
  const user = socket.data.user;
  console.log("Connected user:", user.email);

  socket.on("sendAnnouncement", (message) => {
    if (typeof message !== "string") return;

    const trimmedMessage = message.trim();
    if (!trimmedMessage || trimmedMessage.length > 300) return;

    console.log("Message from:", user.email);
    io.emit("receiveAnnouncement", {
      sender: user.email,
      message: trimmedMessage,
    });
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", user.email);
  });
});