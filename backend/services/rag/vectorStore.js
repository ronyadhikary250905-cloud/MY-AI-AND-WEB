

import fs from "fs";
import path from "path";
import mongoose from "mongoose";

import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";

import DocumentChunk from "../../models/DocumentChunk.js";

// ======================================
// GEMINI EMBEDDINGS
// ======================================

const embeddings = new GoogleGenerativeAIEmbeddings({
  apiKey: process.env.GEMINI_API_KEY,
  model: "gemini-embedding-001"
});

// ======================================
// VECTOR STORE
// ======================================

const vectorStore = new MemoryVectorStore(embeddings);

let allDocuments = [];

// ======================================
// LEGACY JSON STORAGE
// ======================================

const dataDirectory = path.join(process.cwd(), "data");

const storagePath = path.join(
  dataDirectory,
  "document-chunks.json"
);

// ======================================
// INITIALIZE FROM MONGODB
// ======================================

async function initializeVectorStore() {
  // Wait until MongoDB is connected
  await mongoose.connection.asPromise();

  console.log("Loading PDF document chunks from MongoDB...");

  let storedChunks = await DocumentChunk.find().lean();

  // ======================================
  // MIGRATE OLD JSON DATA IF NEEDED
  // ======================================

  if (storedChunks.length === 0 && fs.existsSync(storagePath)) {
    console.log("Legacy JSON document storage found.");

    const savedData = fs.readFileSync(
      storagePath,
      "utf8"
    );

    const parsedData = JSON.parse(savedData);

    if (Array.isArray(parsedData) && parsedData.length > 0) {
      const migrationData = parsedData.map((document) => ({
        chatId: String(document.metadata?.chatId || ""),
        userId: document.metadata?.userId
          ? String(document.metadata.userId)
          : undefined,
        pageContent: document.pageContent,
        metadata: document.metadata || {}
      }));

      await DocumentChunk.insertMany(migrationData);

      console.log(
        `Migrated ${migrationData.length} chunks into MongoDB.`
      );

      storedChunks = await DocumentChunk.find().lean();
    }
  }

  // ======================================
  // RESTORE LANGCHAIN DOCUMENTS
  // ======================================

  allDocuments = storedChunks.map((chunk) => ({
    pageContent: chunk.pageContent,
    metadata: chunk.metadata || {}
  }));

  if (allDocuments.length > 0) {
    console.log(
      `Restoring ${allDocuments.length} document chunks...`
    );

    await vectorStore.addDocuments(allDocuments);

    console.log("PDF vector index restored successfully.");
  } else {
    console.log("No saved PDF document chunks found.");
  }
}

// ======================================
// INITIALIZATION PROMISE
// ======================================

const initializationPromise = initializeVectorStore();

// ======================================
// ADD DOCUMENTS
// ======================================

export async function addDocumentsToVectorStore(chunks) {
  await initializationPromise;

  if (!Array.isArray(chunks) || chunks.length === 0) {
    return 0;
  }

  const documentsToSave = chunks.map((document) => ({
    chatId: String(document.metadata?.chatId || ""),
    userId: document.metadata?.userId
      ? String(document.metadata.userId)
      : undefined,
    pageContent: document.pageContent,
    metadata: document.metadata || {}
  }));

  // Save chunks permanently in MongoDB
  await DocumentChunk.insertMany(documentsToSave);

  // Add chunks to the in-memory search index
  await vectorStore.addDocuments(chunks);

  allDocuments.push(...chunks);

  console.log(
    `${chunks.length} document chunks saved in MongoDB.`
  );

  return chunks.length;
}

// ======================================
// SEARCH DOCUMENTS
// ======================================

export async function searchSimilarDocuments(
  query,
  limit = 4,
  chatId = null
) {
  await initializationPromise;

  const filter = chatId
    ? (document) =>
        String(document.metadata?.chatId) === String(chatId)
    : undefined;

  return await vectorStore.similaritySearch(
    query,
    limit,
    filter
  );
}

// ======================================
// GET ALL DOCUMENTS
// ======================================

export function getAllDocuments() {
  return allDocuments;
}

// ======================================
// GET DOCUMENTS BY CHAT ID
// ======================================

export function getDocumentsByChatId(chatId) {
  return allDocuments.filter(
    (document) =>
      String(document.metadata?.chatId) === String(chatId)
  );
}

// ======================================
// DELETE DOCUMENTS BY CHAT ID
// ======================================

export async function deleteDocumentsByChatId(chatId) {
  await initializationPromise;

  const chatIdString = String(chatId);

  // Delete permanently from MongoDB
  const result = await DocumentChunk.deleteMany({
    chatId: chatIdString
  });

  // Remove from local document cache
  allDocuments = allDocuments.filter(
    (document) =>
      String(document.metadata?.chatId) !== chatIdString
  );

  // Remove from in-memory vector index
  vectorStore.memoryVectors = vectorStore.memoryVectors.filter(
    (item) =>
      String(item.metadata?.chatId) !== chatIdString
  );

  console.log(
    `Deleted ${result.deletedCount} PDF chunks for chat ${chatIdString}.`
  );

  return result.deletedCount;
}

// ======================================
// TOTAL STORED CHUNKS
// ======================================

export function getTotalStoredChunks() {
  return allDocuments.length;
}
