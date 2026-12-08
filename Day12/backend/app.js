import express from "express";
import studentRouter from "./Studentroute.js";
import collegeRouter from "./collegeroutes.js";

const app = express();

app.use(express.json());
app.use("/students", studentRouter);
app.use("/colleges", collegeRouter);

export default app;
