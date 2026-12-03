import { GoogleGenAI } from "@google/genai";

export async function generateGeminiReply(message, history = []) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const error = new Error("GEMINI_API_KEY is not configured");
    error.code = "MISSING_GEMINI_API_KEY";
    throw error;
  }

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    contents: [
      ...history.map(({ role, content }) => ({
        role: role === "assistant" ? "model" : "user",
        parts: [{ text: content }],
      })),
      { role: "user", parts: [{ text: message }] },
    ],
  });

  const reply = response.text?.trim();
  if (!reply) {
    throw new Error("Gemini returned an empty response");
  }

  return reply;
}
