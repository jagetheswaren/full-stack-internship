import { randomUUID } from "node:crypto";
import { Router } from "express";
import multer from "multer";
import { getGemini } from "../config/gemini.js";
import { getPinecone } from "../config/pinecone.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, done) => {
    if (file.originalname.toLowerCase().endsWith(".txt")) return done(null, true);
    done(new Error("Upload a .txt file"));
  },
});

const index = () => getPinecone().index({ name: process.env.PINECONE_INDEX || "pulseworks-docs" });

async function embed(text, taskType) {
  const result = await getGemini().models.embedContent({
    model: "gemini-embedding-001",
    contents: text,
    config: { outputDimensionality: 1536, taskType },
  });
  return result.embeddings[0].values;
}

function splitIntoChunks(text, size = 1000, overlap = 150) {
  const chunks = [];
  for (let start = 0; start < text.length; start += size - overlap) {
    const chunk = text.slice(start, start + size).trim();
    if (chunk) chunks.push(chunk);
  }
  return chunks;
}

router.post("/upload", upload.single("document"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Choose a TXT file in the document field" });

    const text = req.file.buffer.toString("utf8").trim();
    if (!text) return res.status(400).json({ error: "The uploaded file is empty" });

    const chunks = splitIntoChunks(text);
    const records = await Promise.all(chunks.map(async (chunk, i) => ({
      id: `${randomUUID()}-${i}`,
      values: await embed(chunk, "RETRIEVAL_DOCUMENT"),
      metadata: { text: chunk, filename: req.file.originalname },
    })));

    await index().upsert({ records });
    res.json({ message: "Document uploaded", filename: req.file.originalname, chunks: records.length });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not process the document" });
  }
});

router.post("/ask", async (req, res) => {
  try {
    const question = req.body?.question?.trim();
    if (!question) return res.status(400).json({ error: "A question is required" });

    const vector = await embed(question, "RETRIEVAL_QUERY");
    const result = await index().query({ vector, topK: 3, includeMetadata: true });
    const context = (result.matches || [])
      .map((match) => match.metadata?.text)
      .filter(Boolean)
      .join("\n\n");

    if (!context) return res.json({ answer: "I couldn't find relevant information in the uploaded documents." });

    const answer = await getGemini().models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Answer the question using only the context below. If the answer is not in the context, say you could not find it.\n\nContext:\n${context}\n\nQuestion: ${question}`,
    });

    res.json({ answer: answer.text });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not answer the question" });
  }
});

router.use((error, _req, res, _next) => {
  res.status(400).json({ error: error.message || "Invalid upload" });
});

export default router;
