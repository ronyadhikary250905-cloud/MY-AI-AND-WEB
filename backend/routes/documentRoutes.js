
import express from "express";

import upload from "../middleware/upload.js";
import { protect } from "../middleware/auth.js";

import {
  uploadDocument,
  searchDocuments,
  askDocument
} from "../controllers/documentController.js";

const router = express.Router();

// Upload PDF
router.post(
  "/",
  protect,
  (req, res, next) => {
    upload.single("file")(req, res, (error) => {
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      next();
    });
  },
  uploadDocument
);

// Search PDF content
router.post("/search", protect, searchDocuments);

// Ask questions about PDF
router.post("/ask", protect, askDocument);

export default router;
