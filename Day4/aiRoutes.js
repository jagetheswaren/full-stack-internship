import express from "express";
import ai from "../Gemini.js";

const router = express.Router();

router.get("/test", (req, res) => {
    res.send("AI Routes Working Successfully");
});

router.post("/summarize", async (req, res) => {
    const { text } = req.body ?? {};

    if (typeof text !== "string" || !text.trim()) {
        return res.status(400).json({ message: "Text is required" });
    }

    try {
        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: `Summarize this task in 2 sentences:\n\n${text.trim()}`
        });

        res.json({ summary: response.text });
    } catch (error) {
        console.error("GEMINI ERROR:", error);
        res.status(500).json({ message: "Failed to summarize the task" });
    }
});

export default router;
