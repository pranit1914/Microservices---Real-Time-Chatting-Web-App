// @ts-ignore
import CloudinaryStorageModule from "multer-storage-cloudinary";
import multer from "multer";
import cloudinary from "../config/cloudinary.js";

// Handle both CommonJS and ESM exports
const CloudinaryStorage = CloudinaryStorageModule.default || CloudinaryStorageModule;

const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: async (_req: any, file: any) => ({
        folder: "chat-images",
        allowed_formats: ["jpg", "jpeg", "png", "gif", "webp"],
        resource_type: "auto",
    }),
});

export const upload = multer({ 
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024,
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("only image allowed"));
        }
    },
});