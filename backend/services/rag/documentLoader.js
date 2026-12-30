
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";

// ======================================
// LOAD PDF FROM BUFFER
// ======================================

export async function loadPDF(pdfBuffer) {
  try {
    if (!Buffer.isBuffer(pdfBuffer)) {
      throw new Error("A valid PDF buffer is required.");
    }

    const pdfBlob = new Blob([pdfBuffer], {
      type: "application/pdf"
    });

    const loader = new PDFLoader(pdfBlob);

    const documents = await loader.load();

    return documents;

  } catch (error) {
    console.error("PDF extraction error:", error);

    throw new Error("Failed to extract PDF text.");
  }
}
