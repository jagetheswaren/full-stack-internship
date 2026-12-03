
import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import "dotenv/config";
import Student from "./models/Student.js";

const app = express();
const router = express.Router();

const PORT = process.env.PORT || 3000;
const MONGO_URI =
    process.env.MONGO_URI ||
    process.env.MONGODB_URI ||
    "mongodb://127.0.0.1:27017/student_management";

app.use(helmet());
app.use(express.json());
app.use(cors());

function isStudentBody(body) {
    return body !== null && typeof body === "object" && !Array.isArray(body);
}

function studentData(body) {
    const { id, _id, __v, ...data } = body;
    return data;
}

// GET - Get all students
router.get("/", async (req, res) => {
    const students = await Student.find();
    res.json(students);
});

// GET - Get a student by ID
router.get("/:id", async (req, res) => {
    const student = await Student.findById(req.params.id);

    if (!student) {
        return res.status(404).json({ message: "Student not found" });
    }

    res.json(student);
});

// POST - Add a new student
router.post("/", async (req, res) => {
    if (!isStudentBody(req.body)) {
        return res.status(400).json({ message: "A student object is required" });
    }

    const student = await Student.create(studentData(req.body));
    res.status(201).json(student);
});

// PUT - Update a student
router.put("/:id", async (req, res) => {
    if (!isStudentBody(req.body)) {
        return res.status(400).json({ message: "A student object is required" });
    }

    const student = await Student.findById(req.params.id);

    if (!student) {
        return res.status(404).json({ message: "Student not found" });
    }

    student.overwrite(studentData(req.body));
    await student.save();
    res.json(student);
});

// DELETE - Delete a student
router.delete("/:id", async (req, res) => {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
        return res.status(404).json({ message: "Student not found" });
    }

    res.json({ message: "Student deleted successfully", student });
});

app.use("/students", router);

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
        await mongoose.connect(MONGO_URI);
        app.listen(PORT, () => {
            console.log(`Student API running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Could not connect to MongoDB:", error.message);
        process.exitCode = 1;
    }
}

startServer();
