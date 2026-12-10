import { randomUUID } from "node:crypto";
import express from "express";

const router = express.Router();
const colleges = [];

router.get("/", (_request, response) => {
  response.json(colleges);
});

router.post("/", (request, response) => {
  const { name, location } = request.body ?? {};

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof location !== "string" ||
    !location.trim()
  ) {
    return response.status(400).json({
      message: "Name and location are required",
    });
  }

  const college = {
    id: randomUUID(),
    name: name.trim(),
    location: location.trim(),
  };

  colleges.push(college);

  return response.status(201).json({
    message: "College added",
    college,
  });
});

router.put("/:id", (request, response) => {
  const { name, location } = request.body ?? {};

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof location !== "string" ||
    !location.trim()
  ) {
    return response.status(400).json({
      message: "Name and location are required",
    });
  }

  const college = colleges.find((item) => item.id === request.params.id);
  if (!college) {
    return response.status(404).json({
      message: "College not found",
    });
  }

  college.name = name.trim();
  college.location = location.trim();

  return response.json({
    message: "College updated",
    college,
  });
});

router.delete("/:id", (request, response) => {
  const collegeIndex = colleges.findIndex(
    (item) => item.id === request.params.id,
  );

  if (collegeIndex === -1) {
    return response.status(404).json({
      message: "College not found",
    });
  }

  const [college] = colleges.splice(collegeIndex, 1);
  return response.json({
    message: "College deleted",
    college,
  });
});

export default router;
