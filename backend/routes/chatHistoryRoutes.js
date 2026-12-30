

import express from "express";

import {
  createChat,
  getAllChats,
  getChatById,
  getGeneratedImage,
  addMessage,
  renameChat,
  deleteChat
} from "../controllers/chatHistoryController.js";

import { protect } from "../middleware/auth.js";

const router = express.Router();

// ======================================
// CREATE NEW CHAT
// ======================================

router.post("/", protect, createChat);

// ======================================
// GET ALL CHATS
// ======================================

router.get("/", protect, getAllChats);

// ======================================
// GET ONE CHAT
// ======================================

router.get("/:id", protect, getChatById);

// ======================================
// GET GENERATED IMAGE
// ======================================

router.get(
  "/:id/images/:fileId",
  protect,
  getGeneratedImage
);

// ======================================
// RENAME CHAT
// ======================================

router.patch("/:id", protect, renameChat);

// ======================================
// ADD MESSAGE TO CHAT
// ======================================

router.post("/:id/messages", protect, addMessage);

// ======================================
// DELETE CHAT
// ======================================

router.delete("/:id", protect, deleteChat);

export default router;
