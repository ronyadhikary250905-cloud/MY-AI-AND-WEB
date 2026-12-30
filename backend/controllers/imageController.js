
import Chat from "../models/Chat.js";

import {
  uploadGeneratedImage,
  deleteGeneratedImage
} from "../services/storage/gridfs.js";

const CLOUDFLARE_MODEL = "@cf/black-forest-labs/flux-1-schnell";

export async function generateImage(req, res) {
  let uploadedFileId = null;

  try {
    const { prompt, chatId } = req.body;

    // Validate prompt
    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide an image description."
      });
    }

    if (prompt.trim().length > 2048) {
      return res.status(400).json({
        success: false,
        message: "Image description must not exceed 2048 characters."
      });
    }

    // Validate chat ID
    if (!chatId || !/^[0-9a-fA-F]{24}$/.test(chatId)) {
      return res.status(400).json({
        success: false,
        message: "A valid chat ID is required."
      });
    }

    // Verify chat ownership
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

    // Check Cloudflare credentials
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiToken = process.env.CLOUDFLARE_API_TOKEN;

    if (!accountId || !apiToken) {
      console.error("Cloudflare credentials are missing.");

      return res.status(500).json({
        success: false,
        message: "Image generation is not configured."
      });
    }

    // Cloudflare Workers AI endpoint
    const apiUrl =
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${CLOUDFLARE_MODEL}`;

    // Generate image
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        prompt: prompt.trim(),
        steps: 4
      }),
      signal: AbortSignal.timeout(120000)
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      console.error("Cloudflare API error:", result.errors);

      return res.status(
        response.status >= 400 && response.status < 500
          ? response.status
          : 502
      ).json({
        success: false,
        message:
          result.errors?.[0]?.message ||
          "Cloudflare could not generate the image."
      });
    }

    const generatedImage = result.result?.image;

    if (!generatedImage || typeof generatedImage !== "string") {
      return res.status(502).json({
        success: false,
        message: "Cloudflare did not return a valid image."
      });
    }

    // Convert Base64 image into a Buffer
    const imageBuffer = Buffer.from(generatedImage, "base64");

    if (!imageBuffer.length) {
      return res.status(502).json({
        success: false,
        message: "The generated image is empty."
      });
    }

    const mimeType = "image/jpeg";

    // Save image permanently in GridFS
    const uploadedImage = await uploadGeneratedImage(
      imageBuffer,
      `generated-${Date.now()}.jpg`,
      mimeType,
      {
        chatId: chat._id.toString(),
        userId: req.user.id.toString(),
        prompt: prompt.trim()
      }
    );

    uploadedFileId = uploadedImage.fileId;

    // Save image reference in chat history
    chat.messages.push({
      role: "assistant",
      content: `Generated image: ${prompt.trim()}`,
      image: {
        fileId: uploadedImage.fileId,
        mimeType
      }
    });

    await chat.save();

    // Return image for immediate frontend display
    return res.status(200).json({
      success: true,
      image: {
        mimeType,
        data: imageBuffer.toString("base64"),
        fileId: uploadedImage.fileId
      }
    });

  } catch (error) {
    console.error("Image generation error:", error);

    // Remove uploaded image if chat saving failed
    if (uploadedFileId) {
      try {
        await deleteGeneratedImage(uploadedFileId);
      } catch (cleanupError) {
        console.error(
          "Failed to clean up generated image:",
          cleanupError
        );
      }
    }

    if (error.name === "TimeoutError") {
      return res.status(504).json({
        success: false,
        message: "Image generation timed out. Please try again."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to generate and save image. Please try again."
    });
  }
}
