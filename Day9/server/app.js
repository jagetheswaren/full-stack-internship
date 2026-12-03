import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { generateGeminiReply } from "./gemini.js";

const MAX_MESSAGE_LENGTH = 4000;
const MAX_HISTORY_LENGTH = 20;

function normalizeHistory(history) {
  if (history === undefined) return [];
  if (!Array.isArray(history) || history.length > MAX_HISTORY_LENGTH) return null;

  const normalized = [];
  for (const item of history) {
    if (
      !item ||
      !["user", "assistant"].includes(item.role) ||
      typeof item.content !== "string" ||
      !item.content.trim() ||
      item.content.trim().length > MAX_MESSAGE_LENGTH
    ) {
      return null;
    }

    normalized.push({ role: item.role, content: item.content.trim() });
  }

  return normalized;
}

export function createApp({
  generateReply = generateGeminiReply,
  frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173",
} = {}) {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: frontendUrl }));
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", geminiConfigured: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post(
    "/api/ai/chat",
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 10,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: { message: "Too many messages. Please try again in a few minutes." },
    }),
    async (req, res) => {
      const message = req.body?.message;
      if (typeof message !== "string" || !message.trim()) {
        return res.status(400).json({ message: "Enter a message before sending." });
      }

      const normalizedMessage = message.trim();
      if (normalizedMessage.length > MAX_MESSAGE_LENGTH) {
        return res.status(400).json({
          message: `Messages must be ${MAX_MESSAGE_LENGTH} characters or fewer.`,
        });
      }

      const history = normalizeHistory(req.body.history);
      if (!history) {
        return res.status(400).json({
          message: `Conversation history must contain up to ${MAX_HISTORY_LENGTH} valid messages.`,
        });
      }

      try {
        const reply = await generateReply(normalizedMessage, history);
        res.json({ reply });
      } catch (error) {
        if (error.code === "MISSING_GEMINI_API_KEY") {
          return res.status(503).json({
            message: "The AI service is not configured yet. Add GEMINI_API_KEY to the server environment.",
          });
        }

        console.error("Gemini request failed:", error);
        res.status(502).json({ message: "Gemini could not complete that request. Please try again." });
      }
    },
  );

  app.use((error, _req, res, _next) => {
    if (error instanceof SyntaxError && "body" in error) {
      return res.status(400).json({ message: "Invalid JSON request body." });
    }

    if (error.status === 413) {
      return res.status(413).json({ message: "The request is too large." });
    }

    console.error("Request failed:", error);
    res.status(500).json({ message: "Internal server error." });
  });

  return app;
}

export default createApp();
