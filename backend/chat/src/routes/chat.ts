



import express from "express";
import {createNewChat, getAllChats, getMessagesByChat, sendMessage} from "../controllers/chat.js";
import { isAuth } from "../middlewares/isAuth.js";
import { upload } from "../middlewares/multer.js";

const router = express.Router();

// Error handling for multer
const handleMulterError = (err: any, req: any, res: any, next: any) => {
    if (err) {
        console.error("Multer error details:", err);
        
        if (err instanceof Error && err.message.includes("Only image")) {
            return res.status(400).json({ message: "Only image files are allowed" });
        }
        if (err && err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({ message: "File size exceeds 5MB limit" });
        }
        
        return res.status(500).json({ message: "File upload failed", error: err.message });
    }
    next();
};

router.post("/chat/new", isAuth, createNewChat);
router.get("/chat/all" , isAuth, getAllChats);
router.post("/message", isAuth, upload.single("image"), handleMulterError, sendMessage);
router.get("/message/:chatId", isAuth, getMessagesByChat );

export default router; //