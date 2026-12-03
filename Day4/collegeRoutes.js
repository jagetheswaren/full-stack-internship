import express from "express";
import College from "../models/College.js";

const router = express.Router();

function isCollegeBody(body) {
    return body !== null && typeof body === "object" && !Array.isArray(body);
}

router.post("/", async (req, res) => {
    if (!isCollegeBody(req.body)) {
        return res.status(400).json({ message: "A college object is required" });
    }

    const college = await College.create(req.body);
    res.status(201).json(college);
});

router.get("/", async (req, res) => {
    const colleges = await College.find();
    res.json(colleges);
});

router.get("/:id", async (req, res) => {
    const college = await College.findById(req.params.id);

    if (!college) {
        return res.status(404).json({ message: "College not found" });
    }

    res.json(college);
});

router.put("/:id", async (req, res) => {
    if (!isCollegeBody(req.body)) {
        return res.status(400).json({ message: "A college object is required" });
    }

    const college = await College.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });

    if (!college) {
        return res.status(404).json({ message: "College not found" });
    }

    res.json(college);
});

router.delete("/:id", async (req, res) => {
    const college = await College.findByIdAndDelete(req.params.id);

    if (!college) {
        return res.status(404).json({ message: "College not found" });
    }

    res.json({ message: "College deleted successfully", college });
});

export default router;
