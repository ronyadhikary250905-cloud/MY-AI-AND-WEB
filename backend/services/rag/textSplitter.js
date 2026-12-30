import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1000,
  chunkOverlap: 200
});

export async function splitDocuments(documents) {
  try {
    const chunks = await splitter.splitDocuments(documents);

    return chunks;
  } catch (error) {
    console.error("Text splitting error:", error);
    throw new Error("Failed to split document text.");
  }
}