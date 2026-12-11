import { GoogleGenAI } from "@google/genai";

let gemini;

export function getGemini() {
  if (!process.env.GEMINI_API_KEY) throw new Error("Add GEMINI_API_KEY to your .env file");
  gemini ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return gemini;
}
