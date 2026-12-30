
import fs from "fs";
import path from "path";
import mongoose from "mongoose";

import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";

import DocumentChunk from "../../models/DocumentChunk.js";

// ======================================
// CLOUDFLARE EMBEDDINGS
// ======================================

class CloudflareEmbeddings {
  constructor() {
    this.accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    this.apiToken = process.env.CLOUDFLARE_API_TOKEN;

    this.model =
      process.env.CLOUDFLARE_EMBEDDING_MODEL ||
      "@cf/baai/bge-base-en-v1.5";

    if (!this.accountId || !this.apiToken) {
      throw new Error(
        "Missing CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN"
      );
    }

    this.endpoint =
      `https://api.cloudflare.com/client/v4/accounts/${this.accountId}/ai/v1/embeddings`;
  }

  async embedDocuments(texts) {
    if (!Array.isArray(texts) || texts.length === 0) {
      return [];
    }

    const response = await fetch(this.endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: this.model,
        input: texts
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data?.errors?.[0]?.message ||
        data?.error?.message ||
        "Cloudflare embedding request failed"
      );
    }

    if (!data.data || data.data.length !== texts.length) {
      throw new Error("Invalid embedding response from Cloudflare");
    }

    return data.data.map((item) => item.embedding);
  }

  async embedQuery(text) {
    const embeddings = await this.embedDocuments([text]);
    return embeddings[0];
  }
}

const embeddings = new CloudflareEmbeddings();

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
  await mongoose.connection.asPromise();

  console.log("Loading PDF document chunks from MongoDB...");

  let storedChunks = await DocumentChunk.find().lean();

  // Migrate legacy JSON data if needed
  if (storedChunks.length === 0 && fs.existsSync(storagePath)) {
    console.log("Legacy JSON document storage found.");

    const savedData = fs.readFileSync(storagePath, "utf8");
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

      storedChunks = await DocumentChunk.find().lean();

      console.log(
        `Migrated ${migrationData.length} chunks into MongoDB.`
      );
    }
  }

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

  await DocumentChunk.insertMany(documentsToSave);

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

  const result = await DocumentChunk.deleteMany({
    chatId: chatIdString
  });

  allDocuments = allDocuments.filter(
    (document) =>
      String(document.metadata?.chatId) !== chatIdString
  );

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
