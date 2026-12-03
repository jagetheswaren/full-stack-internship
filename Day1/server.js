import "dotenv/config";
import cookieParser from "cookie-parser";
import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "./user.js";

const app = express();
const port = process.env.AUTH_PORT || 4000;
const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
const jwtSecret = process.env.JWT_SECRET;
const cookieName = "token";
const cookieOptions = {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/"
};
const tokenLifetime = 60 * 60 * 1000;

if (!mongoUri) {
    throw new Error("Set MONGO_URI in the project .env file");
}

if (!jwtSecret) {
    throw new Error("Set JWT_SECRET in the project .env file");
}

app.use(express.json());
app.use(cookieParser());

function publicUser(user) {
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
    };
}

async function requireAuth(req, res, next) {
    const token = req.cookies[cookieName];

    if (!token) {
        return res.status(401).json({ message: "Please log in" });
    }

    let payload;
    try {
        payload = jwt.verify(token, jwtSecret);
    } catch {
        return res.status(401).json({ message: "Invalid or expired login" });
    }

    const user = await User.findById(payload.sub).select("name email role");
    if (!user) {
        return res.status(401).json({ message: "User no longer exists" });
    }

    req.user = user;
    next();
}

function requireRole(role) {
    return (req, res, next) => {
        if (req.user.role !== role) {
            return res.status(403).json({ message: "You do not have permission" });
        }

        next();
    };
}

app.get("/health", (req, res) => {
    res.json({
        status: "ok",
        database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
    });
});

app.post("/api/auth/register", async (req, res) => {
    const { name, email, password } = req.body ?? {};

    if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string" ||
        !name.trim() ||
        !email.trim() ||
        password.length < 8
    ) {
        return res.status(400).json({
            message: "Name, email, and a password of at least 8 characters are required"
        });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    try {
        const user = await User.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            passwordHash
        });
        res.status(201).json({ user: publicUser(user) });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "Email is already registered" });
        }
        throw error;
    }
});

app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body ?? {};
    if (typeof email !== "string" || typeof password !== "string") {
        return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign({}, jwtSecret, { subject: user.id, expiresIn: "1h" });
    res.cookie(cookieName, token, { ...cookieOptions, maxAge: tokenLifetime });
    res.json({ message: "Logged in", user: publicUser(user) });
});

app.get("/api/auth/me", requireAuth, (req, res) => {
    res.json({ user: publicUser(req.user) });
});

app.get("/api/protected", requireAuth, (req, res) => {
    res.json({ message: "You are logged in", user: publicUser(req.user) });
});

app.get("/api/admin", requireAuth, requireRole("admin"), (req, res) => {
    res.json({ message: "Welcome, admin", user: publicUser(req.user) });
});

app.post("/api/auth/logout", (req, res) => {
    res.clearCookie(cookieName, cookieOptions);
    res.json({ message: "Logged out" });
});

app.use((error, req, res, next) => {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
});

await mongoose.connect(mongoUri, { dbName: "auth_demo" });
app.listen(port, () => {
    console.log(`Auth demo listening at http://localhost:${port}`);
    console.log("MongoDB connected to database auth_demo");
});
