

import mongoose from "mongoose";

const documentChunkSchema = new mongoose.Schema(
  {
    chatId: {
      type: String,
      required: false,
      index: true
    },

    userId: {
      type: String,
      required: false,
      index: true
    },

    pageContent: {
      type: String,
      required: true
    },

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  {
    timestamps: true
  }
);

documentChunkSchema.index({
  chatId: 1,
  userId: 1
});

const DocumentChunk = mongoose.model(
  "DocumentChunk",
  documentChunkSchema
);

export default DocumentChunk;
