import cors from "cors";
import express from "express";
import helmet from "helmet";
import mongoose from "mongoose";
import "dotenv/config";
import collegeRoutes from "./routes/collegeRoutes.js";

const app = express();
const PORT = process.env.COLLEGE_PORT || 4000;
const MONGODB_URI =
    process.env.MONGO_URI ||
    process.env.MONGODB_URI ||
    "mongodb://127.0.0.1:27017/college_db";

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use("/colleges", collegeRoutes);

app.use((error, req, res, next) => {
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
        await mongoose.connect(MONGODB_URI);
        app.listen(PORT, () => {
            console.log(`College API running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Could not connect to MongoDB:", error.message);
        process.exitCode = 1;
    }
}

startServer();
