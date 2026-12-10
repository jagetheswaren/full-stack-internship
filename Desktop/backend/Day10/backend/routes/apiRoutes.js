import { Router } from "express";

const router = Router();

router.get("/health", (_request, response) => {
  response.json({ message: "Day 10 backend is connected." });
});

export default router;
