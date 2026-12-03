import multer from "multer";
import cloudinary from "./Cloudinary.js";

const fileFilter = (_req, file, callback) => {
    if (file.mimetype.startsWith("image/")) {
        callback(null, true);
        return;
    }

    const error = new Error("Only image files are allowed");
    error.status = 415;
    callback(error);
};

const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

function uploadToCloudinary(file) {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { resource_type: "auto" },
            (error, result) => {
                if (error) {
                    reject(error);
                } else if (!result) {
                    reject(new Error("Cloudinary did not return an upload result"));
                } else {
                    resolve(result);
                }
            }
        );

        stream.end(file.buffer);
    });
}

export { upload, uploadToCloudinary };
