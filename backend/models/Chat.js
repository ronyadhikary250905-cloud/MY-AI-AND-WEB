
import mongoose from "mongoose";

const chatSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    title: {
      type: String,
      default: "New Chat",
      trim: true
    },

    messages: [
      {
        role: {
          type: String,
          enum: ["user", "assistant"],
          required: true
        },

        content: {
          type: String,
          required: true
        },

        // Generated image stored in GridFS
        image: {
          fileId: {
            type: String,
            default: null
          },

          mimeType: {
            type: String,
            default: null
          }
        }
      }
    ],

    // PDFs uploaded to this particular conversation
    documents: [
      {
        originalName: {
          type: String,
          required: true
        },

        fileName: {
          type: String,
          required: true
        },

        fileId: {
          type: String,
          required: false
        },

        filePath: {
          type: String,
          required: false
        },

        pageCount: {
          type: Number,
          default: 0
        },

        chunkCount: {
          type: Number,
          default: 0
        },

        uploadedAt: {
          type: Date,
          default: Date.now
        }
      }
    ]
  },
  {
    timestamps: true
  }
);

const Chat = mongoose.model("Chat", chatSchema);

export default Chat;

