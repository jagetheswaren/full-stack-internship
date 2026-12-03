import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";

const config = {
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
};

if (!config.cloud_name || !config.api_key || !config.api_secret) {
    throw new Error("Cloudinary cloud name, API key, and API secret must be set in .env");
}

cloudinary.config(config);

export default cloudinary;
