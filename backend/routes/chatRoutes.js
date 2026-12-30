

import express from "express";

import { sendMessage } from "../controllers/chatController.js";
import { generateImage } from "../controllers/imageController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Normal text chat
router.post("/", protect, sendMessage);

// Image generation
router.post("/image", protect, generateImage);

export default router;
