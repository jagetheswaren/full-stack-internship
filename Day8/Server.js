import cors from "cors";
import express from "express";
import helmet from "helmet";
import mongoose from "mongoose";
import "dotenv/config";
import User from "./models/User.js";
import aiRoutes from "./routes/aiRoutes.js";
import aiLimiter from "./AI_limiter.js";
import { upload, uploadToCloudinary } from "./upload.js";

const app = express();
const PORT = process.env.USER_PORT || 5000;
const MONGO_URI =
    process.env.MONGO_URI ||
    process.env.MONGODB_URI ||
    "mongodb://127.0.0.1:27017/student_management";
const CLOUDINARY_AUTHENTICATION_ERROR =
    "Cloudinary authentication failed. Check that the cloud name, API key, and API secret in .env belong to the same Cloudinary account.";
const CLOUDINARY_PERMISSION_ERROR =
    "This Cloudinary API key is missing the create permission required for uploads. Enable create access for the key in Cloudinary Console, or use an API key that has it.";

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use("/api/ai", aiLimiter, aiRoutes);
app.use("/api/ai", aiLimiter, aiRoutes);

app.get("/api/users", async (req, res) => {
    const users = await User.find();
    res.json(users);
});

app.post("/api/users", async (req, res) => {
    upload.single("image")(req, res, async (error) => {
        if (error) {
            const status = error.code === "LIMIT_FILE_SIZE" ? 413 : error.status || 400;
            return res.status(status).json({ message: error.message });
        }

        if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
            return res.status(400).json({ message: "A user object is required" });
        }

        try {
            const userData = { ...req.body };

            if (req.file) {
                let image;
                try {
                    image = await uploadToCloudinary(req.file);
                } catch (uploadError) {
                    const statusCode = uploadError.http_code;
                    const errorCode = uploadError.code;
                    const providerMessage = uploadError.error?.message || uploadError.message;
                    console.error("Cloudinary upload failed:", {
                        statusCode,
                        errorCode,
                        message: providerMessage
                    });

                    if (statusCode === 401) {
                        return res.status(502).json({ message: CLOUDINARY_AUTHENTICATION_ERROR });
                    }

                    if (statusCode === 403) {
                        return res.status(502).json({ message: CLOUDINARY_PERMISSION_ERROR });
                    }

                    const connectionFailed = ["ENOTFOUND", "ECONNREFUSED", "ETIMEDOUT"].includes(errorCode);
                    return res.status(502).json({
                        message: connectionFailed
                            ? "Could not reach Cloudinary. Check your internet connection and retry."
                            : providerMessage || "Cloudinary could not complete the image upload. Check the configuration and retry."
                    });
                }

                userData.imageUrl = image.secure_url;
                userData.imagePublicId = image.public_id;
            }

            const user = await User.create(userData);
            res.status(201).json(user);
        } catch (requestError) {
            if (requestError.name === "ValidationError") {
                return res.status(400).json({ message: requestError.message });
            }

            console.error(requestError);
            res.status(500).json({ message: "Could not create user" });
        }
    });
});

app.delete("/api/users/:id", async (req, res) => {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "User deleted successfully", user });
});

app.post("/api/upload", upload.single("file"), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: "Choose a file to upload" });
    }

    const result = await uploadToCloudinary(req.file);

    res.status(201).json({
        message: "File uploaded successfully",
        file: {
            publicId: result.public_id,
            url: result.secure_url,
            originalname: req.file.originalname,
            mimetype: req.file.mimetype,
            size: req.file.size
        }
    });
});

app.use((error, req, res, next) => {
    if (error.http_code === 401) {
        return res.status(502).json({ message: CLOUDINARY_AUTHENTICATION_ERROR });
    }

    if (error.http_code === 403) {
        return res.status(502).json({ message: CLOUDINARY_PERMISSION_ERROR });
    }

    if (error.name === "MulterError") {
        const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
        return res.status(status).json({ message: error.message });
    }

    if (error.status === 415) {
        return res.status(415).json({ message: error.message });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
        return res.status(400).json({ message: error.message });
    }

    if (error.status === 400) {
        return res.status(400).json({ message: "Invalid request body" });
    }

    console.error(error);
    res.status(500).json({ message: "Internal server error" });
});

async function startServer() {
    try {
        await mongoose.connect(MONGO_URI);
        app.listen(PORT, () => {
            console.log(`User API running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Could not connect to MongoDB:", error.message);
        process.exitCode = 1;
    }
}

startServer();
