import express from "express";

const router = express.Router();
const students = [];

router.get("/", (_request, response) => {
  response.json(students);
});

router.post("/", (request, response) => {
  const { name, email } = request.body ?? {};

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim()
  ) {
    return response.status(400).json({
      message: "Name and email are required",
    });
  }

  const student = {
    id: Date.now(),
    name: name.trim(),
    email: email.trim(),
  };

  students.push(student);

  return response.status(201).json({
    message: "Student added",
    student,
  });
});

export default router;
