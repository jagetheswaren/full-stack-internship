import mongoose from "mongoose";

const collegeSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        age: {
            type: Number,
            required: true,
            min: 0
        },
        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },
        roles: {
            type: [String],
            default: []
        }
    },
    { timestamps: true }
);

const College = mongoose.model("College", collegeSchema);

export default College;
