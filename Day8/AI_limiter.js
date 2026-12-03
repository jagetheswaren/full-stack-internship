import { rateLimit } from "express-rate-limit";

const AI_Limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many AI requests. Please try again later." }
});

export default AI_Limiter;
