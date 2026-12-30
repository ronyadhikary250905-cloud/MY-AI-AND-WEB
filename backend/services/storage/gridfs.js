
import mongoose from "mongoose";
import { Readable } from "stream";

const PDF_BUCKET_NAME = "pdfFiles";
const IMAGE_BUCKET_NAME = "generatedImages";

// ======================================
// GET GRIDFS BUCKET
// ======================================

function getBucket(bucketName) {
  const database = mongoose.connection.db;

  if (!database) {
    throw new Error("MongoDB is not connected.");
  }

  return new mongoose.mongo.GridFSBucket(database, {
    bucketName
  });
}

// ======================================
// GENERIC FILE UPLOAD
// ======================================

function uploadFile(buffer, filename, contentType, metadata, bucketName) {
  const bucket = getBucket(bucketName);

  return new Promise((resolve, reject) => {
    const uploadStream = bucket.openUploadStream(filename, {
      contentType,
      metadata
    });

    uploadStream.on("error", reject);

    uploadStream.on("finish", () => {
      resolve({
        fileId: uploadStream.id.toString(),
        filename: uploadStream.filename
      });
    });

    Readable.from([buffer]).pipe(uploadStream);
  });
}

// ======================================
// GENERIC FILE DOWNLOAD
// ======================================

function downloadFile(fileId, bucketName) {
  const bucket = getBucket(bucketName);

  let objectId;

  try {
    objectId = new mongoose.Types.ObjectId(fileId);
  } catch {
    throw new Error("Invalid file ID.");
  }

  return new Promise((resolve, reject) => {
    const chunks = [];

    const downloadStream = bucket.openDownloadStream(objectId);

    downloadStream.on("data", (chunk) => {
      chunks.push(chunk);
    });

    downloadStream.on("error", reject);

    downloadStream.on("end", () => {
      resolve(Buffer.concat(chunks));
    });
  });
}

// ======================================
// GENERIC FILE DELETE
// ======================================

async function deleteFile(fileId, bucketName) {
  const bucket = getBucket(bucketName);

  let objectId;

  try {
    objectId = new mongoose.Types.ObjectId(fileId);
  } catch {
    throw new Error("Invalid file ID.");
  }

  await bucket.delete(objectId);

  return true;
}

// ======================================
// PDF STORAGE
// ======================================

export function uploadPDF(buffer, filename, metadata = {}) {
  return uploadFile(
    buffer,
    filename,
    "application/pdf",
    metadata,
    PDF_BUCKET_NAME
  );
}

export function downloadPDF(fileId) {
  return downloadFile(fileId, PDF_BUCKET_NAME);
}

export function deletePDF(fileId) {
  return deleteFile(fileId, PDF_BUCKET_NAME);
}

// ======================================
// GENERATED IMAGE STORAGE
// ======================================

export function uploadGeneratedImage(
  buffer,
  filename,
  mimeType = "image/jpeg",
  metadata = {}
) {
  return uploadFile(
    buffer,
    filename,
    mimeType,
    metadata,
    IMAGE_BUCKET_NAME
  );
}

export function downloadGeneratedImage(fileId) {
  return downloadFile(fileId, IMAGE_BUCKET_NAME);
}

export function deleteGeneratedImage(fileId) {
  return deleteFile(fileId, IMAGE_BUCKET_NAME);
}
