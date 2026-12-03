import "dotenv/config";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import User from "../server/models/User.js";

const mongoUri = process.env.MONGO_URI;
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;

if (!mongoUri || !email || !password) {
  throw new Error("Set MONGO_URI, ADMIN_EMAIL, and ADMIN_PASSWORD before creating an admin.");
}

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12 || password.length > 72) {
  throw new Error("Use a valid ADMIN_EMAIL and an ADMIN_PASSWORD between 12 and 72 characters.");
}

try {
  await mongoose.connect(mongoUri);
  const passwordHash = await bcrypt.hash(password, 12);
  await User.findOneAndUpdate(
    { email },
    {
      $set: { role: "admin", passwordHash },
      $setOnInsert: { fullName: "Administrator", email },
    },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
  );
  console.log(`Administrator account ready for ${email}.`);
} catch (error) {
  console.error("Could not create the administrator account:", error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
