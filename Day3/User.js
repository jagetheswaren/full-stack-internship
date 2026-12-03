import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },
        age: {
            type: Number,
            required: true,
            min: 1
        },
        role: {
            type: String,
            default: "student",
            enum: ["student"]
        },
        imageUrl: {
            type: String,
            default: ""
        },
        imagePublicId: {
            type: String,
            default: ""
        }
    },
    { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;
