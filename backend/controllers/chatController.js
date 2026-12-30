

// import gemini from "../config/gemini.js";
// import Chat from "../models/Chat.js";

// import {
//   searchSimilarDocuments,
//   getAllDocuments
// } from "../services/rag/vectorStore.js";

// // ======================================
// // DETECT DOCUMENT-RELATED QUESTIONS
// // ======================================

// function isDocumentRelated(question, history) {
//   const documentPattern =
//     /\b(pdf|document|file|attachment|certificate|certificates|uploaded|upload|apna college|delta|prime|course certificate|my files)\b/i;

//   if (documentPattern.test(question)) {
//     return true;
//   }

//   const recentHistory = history
//     .slice(-6)
//     .map((message) => message.parts[0]?.text || "")
//     .join(" ");

//   const hasDocumentContext =
//     documentPattern.test(recentHistory);

//   const hasFollowUpReference =
//     /\b(it|its|they|them|these|those|that|this|which one|what about|tell me more)\b/i.test(question);

//   return hasDocumentContext && hasFollowUpReference;
// }

// // ======================================
// // GEMINI STREAMING CHAT
// // ======================================

// export async function sendMessage(req, res) {
//   let streamingStarted = false;

//   try {
//     const { message, chatId } = req.body;

//     // ======================================
//     // VALIDATE MESSAGE
//     // ======================================

//     if (
//       !message ||
//       typeof message !== "string" ||
//       !message.trim()
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Please provide a valid message."
//       });
//     }

//     if (!chatId) {
//       return res.status(400).json({
//         success: false,
//         message: "Chat ID is required."
//       });
//     }

//     const cleanMessage = message.trim();

//     // ======================================
//     // GET ONLY THE LOGGED-IN USER'S CHAT
//     // ======================================

//     const chat = await Chat.findOne({
//       _id: chatId,
//       user: req.user.id
//     });

//     if (!chat) {
//       return res.status(404).json({
//         success: false,
//         message: "Conversation not found."
//       });
//     }

//     // ======================================
//     // GET USER'S PREFERRED MODEL
//     // ======================================

//     const selectedModel =
//       req.user.preferredModel ||
//       process.env.GEMINI_MODEL ||
//       "gemini-2.5-flash";

//     console.log("Using Gemini model:", selectedModel);

//     // ======================================
//     // CONVERT HISTORY TO GEMINI FORMAT
//     // ======================================

//     const conversationHistory = chat.messages.map(
//       (msg) => ({
//         role: msg.role === "assistant" ? "model" : "user",
//         parts: [
//           {
//             text: msg.content
//           }
//         ]
//       })
//     );

//     // ======================================
//     // FIND RELEVANT DOCUMENT CONTENT
//     // ======================================

//     let documentContext = "";

//     const allDocuments = getAllDocuments();

//     if (
//       allDocuments.length > 0 &&
//       isDocumentRelated(cleanMessage, conversationHistory)
//     ) {
//       console.log("Document-related question detected.");

//       const chatDocuments = allDocuments.filter(
//         (doc) =>
//           String(doc.metadata?.chatId) === String(chatId)
//       );

//       let relevantDocuments = [];

//       if (chatDocuments.length > 0) {
//         const searchResults = await searchSimilarDocuments(
//           cleanMessage,
//           20
//         );

//         relevantDocuments = searchResults
//           .filter(
//             (doc) =>
//               String(doc.metadata?.chatId) === String(chatId)
//           )
//           .slice(0, 8);

//         if (relevantDocuments.length === 0) {
//           relevantDocuments = chatDocuments.slice(0, 8);
//         }
//       }

//       documentContext = relevantDocuments
//         .map((doc, index) => {
//           return `Document section ${index + 1}:\n${doc.pageContent}`;
//         })
//         .join("\n\n");

//       console.log(
//         `Retrieved ${relevantDocuments.length} document chunks for chat ${chatId}.`
//       );
//     }

//     // ======================================
//     // PREPARE SYSTEM INSTRUCTIONS
//     // ======================================

//     let systemInstruction =
//       "You are SigmaPrime, a helpful AI assistant. " +
//       "Use conversation history to understand follow-up questions. " +
//       "Answer general questions using your knowledge. " +
//       "Give clear, accurate and useful answers. " +
//       "Do not claim that you cannot access uploaded documents when their content is supplied in the prompt.";

//     if (documentContext) {
//       systemInstruction +=
//         "\n\nThe user has asked a question related to their uploaded documents. " +
//         "Use the supplied document context to answer questions about those documents. " +
//         "For questions about uploaded certificates, identify the certificate names, " +
//         "courses and organizations using the actual document content. " +
//         "Do not invent document details. " +
//         "If the requested information is missing, explain that clearly. " +
//         "For unrelated general questions, answer normally instead of forcing the PDF context into the answer.";
//     }

//     // ======================================
//     // ADD DOCUMENT CONTEXT TO LATEST MESSAGE
//     // ======================================

//     if (documentContext) {
//       const lastMessage =
//         conversationHistory[conversationHistory.length - 1];

//       if (lastMessage && lastMessage.role === "user") {
//         lastMessage.parts[0].text +=
//           `\n\nUploaded document context:\n${documentContext}`;
//       }
//     }

//     // ======================================
//     // GENERATE STREAMING GEMINI RESPONSE
//     // ======================================

//     const stream = await gemini.models.generateContentStream({
//       model: selectedModel,

//       contents: conversationHistory,

//       config: {
//         systemInstruction
//       }
//     });

//     // ======================================
//     // SET STREAMING RESPONSE HEADERS
//     // ======================================

//     res.setHeader(
//       "Content-Type",
//       "text/plain; charset=utf-8"
//     );

//     res.setHeader(
//       "Cache-Control",
//       "no-cache, no-transform"
//     );

//     res.setHeader(
//       "Connection",
//       "keep-alive"
//     );

//     res.setHeader(
//       "X-Content-Type-Options",
//       "nosniff"
//     );

//     res.flushHeaders();

//     streamingStarted = true;

//     // ======================================
//     // STREAM RESPONSE CHUNKS
//     // ======================================

//     for await (const chunk of stream) {
//       const text = chunk.text;

//       if (text) {
//         res.write(text);
//       }
//     }

//     console.log("Gemini streaming completed.");

//     res.end();

//   } catch (error) {
//     console.error("Gemini streaming error:", error);

//     if (streamingStarted) {
//       if (!res.destroyed) {
//         res.end();
//       }
//     } else {
//       return res.status(500).json({
//         success: false,
//         message: "Failed to generate Gemini response."
//       });
//     }
//   }
// }




import Chat from "../models/Chat.js";

import {
  searchSimilarDocuments,
  getAllDocuments
} from "../services/rag/vectorStore.js";

// ======================================
// CLOUDFLARE CONFIGURATION
// ======================================

const CLOUDFLARE_ACCOUNT_ID =
  process.env.CLOUDFLARE_ACCOUNT_ID;

const CLOUDFLARE_API_TOKEN =
  process.env.CLOUDFLARE_API_TOKEN;

const CLOUDFLARE_MODEL =
  process.env.CLOUDFLARE_MODEL ||
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

// ======================================
// DETECT DOCUMENT-RELATED QUESTIONS
// ======================================

function isDocumentRelated(question, history) {

  const documentPattern =
    /\b(pdf|document|file|attachment|certificate|certificates|uploaded|upload|apna college|delta|prime|course certificate|my files)\b/i;

  if (documentPattern.test(question)) {
    return true;
  }

  const recentHistory = history
    .slice(-6)
    .map((message) => message.content || "")
    .join(" ");

  const hasDocumentContext =
    documentPattern.test(recentHistory);

  const hasFollowUpReference =
    /\b(it|its|they|them|these|those|that|this|which one|what about|tell me more)\b/i.test(question);

  return hasDocumentContext && hasFollowUpReference;
}

// ======================================
// SEND MESSAGE USING CLOUDFLARE AI
// ======================================

export async function sendMessage(req, res) {

  let streamingStarted = false;

  try {

    const { message, chatId } = req.body;

    // ======================================
    // VALIDATE MESSAGE
    // ======================================

    if (
      !message ||
      typeof message !== "string" ||
      !message.trim()
    ) {

      return res.status(400).json({
        success: false,
        message: "Please provide a valid message."
      });

    }

    if (!chatId) {

      return res.status(400).json({
        success: false,
        message: "Chat ID is required."
      });

    }

    if (!CLOUDFLARE_ACCOUNT_ID || !CLOUDFLARE_API_TOKEN) {

      console.error("Cloudflare credentials are missing.");

      return res.status(500).json({
        success: false,
        message: "Cloudflare AI configuration is missing."
      });

    }

    const cleanMessage = message.trim();

    // ======================================
    // GET USER'S CHAT
    // ======================================

    const chat = await Chat.findOne({
      _id: chatId,
      user: req.user.id
    });

    if (!chat) {

      return res.status(404).json({
        success: false,
        message: "Conversation not found."
      });

    }

    // ======================================
    // CONVERT HISTORY TO OPENAI FORMAT
    // ======================================

    const conversationHistory = chat.messages.map((msg) => ({
      role: msg.role === "assistant" ? "assistant" : "user",
      content: msg.content || ""
    }));

    // ======================================
    // ENSURE LATEST USER MESSAGE EXISTS
    // ======================================

    const lastMessage =
      conversationHistory[conversationHistory.length - 1];

    if (
      !lastMessage ||
      lastMessage.role !== "user" ||
      lastMessage.content.trim() !== cleanMessage
    ) {

      conversationHistory.push({
        role: "user",
        content: cleanMessage
      });

    }

    // ======================================
    // FIND RELEVANT DOCUMENT CONTENT
    // ======================================

    let documentContext = "";

    const allDocuments = getAllDocuments();

    if (
      allDocuments.length > 0 &&
      isDocumentRelated(cleanMessage, conversationHistory)
    ) {

      console.log("Document-related question detected.");

      const chatDocuments = allDocuments.filter(
        (doc) =>
          String(doc.metadata?.chatId) === String(chatId)
      );

      let relevantDocuments = [];

      if (chatDocuments.length > 0) {

        const searchResults = await searchSimilarDocuments(
          cleanMessage,
          20
        );

        relevantDocuments = searchResults
          .filter(
            (doc) =>
              String(doc.metadata?.chatId) === String(chatId)
          )
          .slice(0, 8);

        if (relevantDocuments.length === 0) {
          relevantDocuments = chatDocuments.slice(0, 8);
        }

      }

      documentContext = relevantDocuments
        .map((doc, index) => {
          return `Document section ${index + 1}:\n${doc.pageContent}`;
        })
        .join("\n\n");

      console.log(
        `Retrieved ${relevantDocuments.length} document chunks.`
      );

    }

    // ======================================
    // SYSTEM INSTRUCTIONS
    // ======================================

    let systemInstruction =
      "You are SigmaPrime, a helpful AI assistant. " +
      "Use conversation history to understand follow-up questions. " +
      "Answer general questions using your knowledge. " +
      "Give clear, accurate and useful answers. " +
      "Do not claim that you cannot access uploaded documents when their content is supplied in the prompt.";

    if (documentContext) {

      systemInstruction +=
        "\n\nThe user has asked a question related to uploaded documents. " +
        "Use the supplied document context to answer. " +
        "Identify certificate names, courses and organizations using actual document content. " +
        "Never invent document details. " +
        "If requested information is missing, explain that clearly.";

    }

    // ======================================
    // ADD DOCUMENT CONTEXT
    // ======================================

    const messages = [
      {
        role: "system",
        content: systemInstruction
      },
      ...conversationHistory.slice(-20)
    ];

    if (documentContext) {

      const lastUserIndex = messages.findLastIndex(
        (item) => item.role === "user"
      );

      if (lastUserIndex !== -1) {

        messages[lastUserIndex].content +=
          `\n\nUploaded document context:\n${documentContext}`;

      }

    }

    // ======================================
    // CLOUDFLARE API REQUEST
    // ======================================

    const apiUrl =
      `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/ai/v1/chat/completions`;

    console.log("Using Cloudflare model:", CLOUDFLARE_MODEL);

    const cloudflareResponse = await fetch(apiUrl, {

      method: "POST",

      headers: {
        "Authorization": `Bearer ${CLOUDFLARE_API_TOKEN}`,
        "Content-Type": "application/json"
      },

      body: JSON.stringify({

        model: CLOUDFLARE_MODEL,

        messages,

        stream: true,

        temperature: 0.7,

        max_tokens: 2048

      })

    });

    // ======================================
    // HANDLE CLOUDFLARE ERRORS
    // ======================================

    if (!cloudflareResponse.ok) {

      const errorDetails = await cloudflareResponse.text();

      console.error(
        "Cloudflare API error:",
        cloudflareResponse.status,
        errorDetails
      );

      return res.status(502).json({
        success: false,
        message: "Cloudflare AI failed to generate a response.",
        error: errorDetails
      });

    }

    if (!cloudflareResponse.body) {

      throw new Error("Cloudflare returned an empty response stream.");

    }

    // ======================================
    // SET STREAMING HEADERS
    // ======================================

    res.setHeader(
      "Content-Type",
      "text/plain; charset=utf-8"
    );

    res.setHeader(
      "Cache-Control",
      "no-cache, no-transform"
    );

    res.setHeader(
      "Connection",
      "keep-alive"
    );

    res.setHeader(
      "X-Content-Type-Options",
      "nosniff"
    );

    res.flushHeaders();

    streamingStarted = true;

    // ======================================
    // READ CLOUDFLARE SSE STREAM
    // ======================================

    const reader = cloudflareResponse.body.getReader();

    const decoder = new TextDecoder();

    let buffer = "";

    while (true) {

      const { done, value } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, {
        stream: true
      });

      const lines = buffer.split("\n");

      buffer = lines.pop() || "";

      for (const line of lines) {

        const cleanLine = line.trim();

        if (!cleanLine.startsWith("data:")) {
          continue;
        }

        const data = cleanLine.slice(5).trim();

        if (data === "[DONE]") {
          continue;
        }

        try {

          const parsed = JSON.parse(data);

          const generatedText =
            parsed.choices?.[0]?.delta?.content;

          if (generatedText) {

            res.write(generatedText);

          }

        } catch (error) {

          console.error("Stream parsing error:", error);

        }

      }

      if (res.destroyed) {
        await reader.cancel();
        return;
      }

    }

    // Process any final buffered SSE event.
    const remaining = buffer.trim();

    if (remaining.startsWith("data:")) {

      const data = remaining.slice(5).trim();

      if (data && data !== "[DONE]") {

        try {

          const parsed = JSON.parse(data);

          const generatedText =
            parsed.choices?.[0]?.delta?.content;

          if (generatedText) {
            res.write(generatedText);
          }

        } catch (error) {

          console.error("Final stream parsing error:", error);

        }

      }

    }

    console.log("Cloudflare AI streaming completed.");

    res.end();

  } catch (error) {

    console.error("Cloudflare chat error:", error);

    if (streamingStarted) {

      if (!res.destroyed) {
        res.end();
      }

    } else {

      return res.status(500).json({
        success: false,
        message: "Failed to generate AI response."
      });

    }

  }

}
