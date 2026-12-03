import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import express from "express";
import multer from "multer";
import { requireAuth, requireRole } from "../middleware/auth.js";

const allowedImages = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(_req, file, callback) {
    if (!allowedImages.has(file.mimetype)) {
      const error = new Error("Upload a JPG, PNG, or WebP image.");
      error.status = 415;
      return callback(error);
    }
    callback(null, true);
  },
});

function validateStudent(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "A student object is required." };
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const course = typeof body.course === "string" ? body.course.trim() : "";
  const age = Number(body.age);

  if (!name || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Provide a student name and valid email." };
  }
  if (!course || course.length > 100 || !Number.isInteger(age) || age < 1 || age > 120) {
    return { error: "Provide a course and an age between 1 and 120." };
  }

  return { student: { name, email, course, age } };
}

async function saveImage(file, uploadsDirectory) {
  if (!file) return "";
  await mkdir(uploadsDirectory, { recursive: true });
  const filename = `${randomUUID()}${allowedImages.get(file.mimetype)}`;
  await writeFile(path.join(uploadsDirectory, filename), file.buffer, { flag: "wx" });
  return `/uploads/${filename}`;
}

async function removeImage(imageUrl, uploadsDirectory) {
  if (!imageUrl?.startsWith("/uploads/")) return;
  const filename = path.basename(imageUrl);
  await rm(path.join(uploadsDirectory, filename), { force: true });
}

export default function createStudentRoutes({ students, uploadsDirectory }) {
  const router = express.Router();
  router.use(requireAuth);

  router.get("/", (_req, res) => {
    res.json(students);
  });

  router.get("/:id", (req, res) => {
    const student = students.find((item) => item.id === req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  });

  router.post("/", requireRole("admin"), upload.single("image"), async (req, res) => {
    const { student, error } = validateStudent(req.body);
    if (error) return res.status(400).json({ message: error });

    student.id = randomUUID();
    student.imageUrl = await saveImage(req.file, uploadsDirectory);
    students.push(student);
    res.status(201).json(student);
  });

  router.put("/:id", requireRole("admin"), upload.single("image"), async (req, res) => {
    const current = students.find((item) => item.id === req.params.id);
    if (!current) return res.status(404).json({ message: "Student not found" });

    const { student, error } = validateStudent(req.body);
    if (error) return res.status(400).json({ message: error });

    const newImageUrl = await saveImage(req.file, uploadsDirectory);
    const previousImageUrl = current.imageUrl;
    Object.assign(current, student, {
      imageUrl: newImageUrl || previousImageUrl,
    });
    if (newImageUrl) await removeImage(previousImageUrl, uploadsDirectory);
    res.json(current);
  });

  router.delete("/:id", requireRole("admin"), async (req, res) => {
    const index = students.findIndex((item) => item.id === req.params.id);
    if (index === -1) return res.status(404).json({ message: "Student not found" });

    const [student] = students.splice(index, 1);
    await removeImage(student.imageUrl, uploadsDirectory);
    res.json({ message: "Student deleted successfully", student });
  });

  return router;
}
