


import fs from "fs/promises";
import path from "path";

import Chat from "../models/Chat.js";

import {
  deleteDocumentsByChatId
} from "../services/rag/vectorStore.js";

import {
  deletePDF,
  downloadGeneratedImage,
  deleteGeneratedImage
} from "../services/storage/gridfs.js";

// ======================================
// CREATE NEW CHAT
// ======================================

export async function createChat(req, res) {
  try {
    const chat = await Chat.create({
      user: req.user.id,
      title: req.body.title || "New Conversation",
      messages: []
    });

    res.status(201).json({
      success: true,
      chat
    });

  } catch (error) {
    console.error("Create chat error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create chat"
    });
  }
}

// ======================================
// GET ALL CHATS
// ======================================

export async function getAllChats(req, res) {
  try {
    const chats = await Chat.find({
      user: req.user.id
    })
      .sort({ updatedAt: -1 })
      .select("title createdAt updatedAt");

    res.json({
      success: true,
      chats
    });

  } catch (error) {
    console.error("Get chats error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve chats"
    });
  }
}

// ======================================
// GET ONE CHAT WITH MESSAGES
// ======================================

export async function getChatById(req, res) {
  try {
    const chat = await Chat.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found"
      });
    }

    res.json({
      success: true,
      chat
    });

  } catch (error) {
    console.error("Get chat error:", error);

    res.status(400).json({
      success: false,
      message: "Invalid chat ID"
    });
  }
}

// ======================================
// GET GENERATED IMAGE
// ======================================

export async function getGeneratedImage(req, res) {
  try {
    const { id, fileId } = req.params;

    // Verify chat ownership
    const chat = await Chat.findOne({
      _id: id,
      user: req.user.id
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found"
      });
    }

    // Verify that this image belongs to this chat
    const imageMessage = chat.messages.find(
      (message) => message.image?.fileId === fileId
    );

    if (!imageMessage) {
      return res.status(404).json({
        success: false,
        message: "Image not found"
      });
    }

    // Retrieve image from GridFS
    const imageBuffer = await downloadGeneratedImage(fileId);

    res.set({
      "Content-Type": imageMessage.image.mimeType || "image/jpeg",
      "Content-Length": imageBuffer.length,
      "Cache-Control": "private, no-store"
    });

    return res.status(200).send(imageBuffer);

  } catch (error) {
    console.error("Get generated image error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve generated image"
    });
  }
}

// ======================================
// RENAME CHAT
// ======================================

export async function renameChat(req, res) {
  try {
    const { title } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 60
    ) {
      return res.status(400).json({
        success: false,
        message: "Chat title must contain 1 to 60 characters."
      });
    }

    const chat = await Chat.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      {
        title: title.trim()
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found"
      });
    }

    res.json({
      success: true,
      message: "Chat renamed successfully",
      chat
    });

  } catch (error) {
    console.error("Rename chat error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to rename chat"
    });
  }
}

// ======================================
// ADD MESSAGE TO CHAT
// ======================================

export async function addMessage(req, res) {
  try {
    const { role, content } = req.body;

    if (
      !["user", "assistant"].includes(role) ||
      typeof content !== "string" ||
      !content.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid role and content are required"
      });
    }

    const chat = await Chat.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found"
      });
    }

    if (
      role === "user" &&
      chat.messages.length === 0 &&
      chat.title === "New Conversation"
    ) {
      chat.title = content.trim().slice(0, 30);
    }

    chat.messages.push({
      role,
      content: content.trim()
    });

    await chat.save();

    res.json({
      success: true,
      chat
    });

  } catch (error) {
    console.error("Add message error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to add message"
    });
  }
}

// ======================================
// DELETE CHAT AND ITS FILES
// ======================================

export async function deleteChat(req, res) {
  try {
    const chat = await Chat.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found"
      });
    }

    // ======================================
    // DELETE GRIDFS AND LEGACY PDF FILES
    // ======================================

    for (const document of chat.documents || []) {

      if (document.fileId) {
        try {
          await deletePDF(document.fileId);

          console.log(
            `Deleted GridFS PDF: ${document.fileId}`
          );

        } catch (fileError) {
          if (fileError.code !== "ENOENT") {
            throw fileError;
          }
        }
      }

      // Delete older PDFs stored locally
      if (document.filePath) {
        const uploadsDirectory = path.resolve(
          process.cwd(),
          "uploads"
        );

        const filePath = path.resolve(
          document.filePath
        );

        if (
          filePath.startsWith(uploadsDirectory + path.sep)
        ) {
          try {
            await fs.unlink(filePath);

            console.log(
              `Deleted legacy PDF: ${filePath}`
            );

          } catch (fileError) {
            if (fileError.code !== "ENOENT") {
              throw fileError;
            }
          }
        }
      }
    }

    // ======================================
    // DELETE GENERATED IMAGES FROM GRIDFS
    // ======================================

    const imageFileIds = new Set(
      (chat.messages || [])
        .map((message) => message.image?.fileId)
        .filter(Boolean)
    );

    for (const fileId of imageFileIds) {
      await deleteGeneratedImage(fileId);

      console.log(
        `Deleted generated image: ${fileId}`
      );
    }

    // ======================================
    // DELETE ASSOCIATED VECTOR CHUNKS
    // ======================================

    await deleteDocumentsByChatId(chat._id);

    // ======================================
    // DELETE CHAT FROM MONGODB
    // ======================================

    await Chat.findByIdAndDelete(chat._id);

    res.json({
      success: true,
      message: "Chat and its associated files deleted successfully"
    });

  } catch (error) {
    console.error("Delete chat error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete chat and its associated files"
    });
  }
}
