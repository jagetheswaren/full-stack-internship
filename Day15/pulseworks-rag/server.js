import "dotenv/config";
import express from "express";
import documentRoutes from "./routes/documentRoutes.js";

const app = express();

app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ status: "ok", message: "PulseWorks RAG API is running" });
});

app.use("/api/documents", documentRoutes);

app.listen(5000, () => {
  console.log("PulseWorks RAG API listening on port 5000");
});
