

import express from "express";

import {
  registerUser,
  loginUser
} from "../controllers/authController.js";

import {
  updatePreferredModel,
  getAvailableModels
} from "../controllers/modelPreferenceController.js";

import { protect } from "../middleware/auth.js";

const router = express.Router();

// User registration
router.post("/register", registerUser);

// User login
router.post("/login", loginUser);

// Get available AI models
router.get("/models", protect, getAvailableModels);

// Update preferred AI model
router.put("/model", protect, updatePreferredModel);

export default router;
