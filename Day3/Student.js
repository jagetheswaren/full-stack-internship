import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
    {},
    {
        strict: false,
        timestamps: true,
        toJSON: {
            transform(_document, result) {
                result.id = result._id.toString();
                delete result._id;
                delete result.__v;
            }
        }
    }
);

const Student = mongoose.model("Student", studentSchema);

export default Student;
