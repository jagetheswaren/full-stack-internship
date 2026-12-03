import "dotenv/config";
import mongoose from "mongoose";
import app from "./server/app.js";

const port = Number(process.env.PORT || 5000);
const mongoUri = process.env.MONGO_URI;
const jwtSecret = process.env.JWT_SECRET;

if (!mongoUri) {
  throw new Error("MONGO_URI is required. Copy .env.example to .env and configure it.");
}

if (!jwtSecret || Buffer.byteLength(jwtSecret) < 32) {
  throw new Error("JWT_SECRET must be configured with at least 32 characters.");
}

try {
  await mongoose.connect(mongoUri);
  app.listen(port, () => {
    console.log(`Student Management API listening on http://localhost:${port}`);
  });
} catch (error) {
  console.error("Could not start the API:", error);
  process.exitCode = 1;
}
