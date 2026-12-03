import cors from "cors";
import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import path from "node:path";
import { fileURLToPath } from "node:url";
import authRoutes from "./routes/auth.js";
import createStudentRoutes from "./routes/students.js";

const projectDirectory = path.dirname(fileURLToPath(import.meta.url));

export function createApp({
  students = [],
  uploadsDirectory = path.join(projectDirectory, "uploads"),
  frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173",
} = {}) {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: frontendUrl, credentials: true }));
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());
  app.use("/uploads", express.static(uploadsDirectory));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });
  app.use("/api/auth", authRoutes);
  app.use("/api/students", createStudentRoutes({ students, uploadsDirectory }));

  app.use((error, _req, res, _next) => {
    if (error instanceof SyntaxError && "body" in error) {
      return res.status(400).json({ message: "Invalid JSON request body" });
    }

    if (error.name === "MulterError") {
      const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
      return res.status(status).json({ message: error.message });
    }

    if (error.status === 415) {
      return res.status(415).json({ message: error.message });
    }

    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  });

  return app;
}

export default createApp();
