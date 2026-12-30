
import User from "../models/User.js";

// ======================================
// AVAILABLE GEMINI MODELS
// ======================================

export const AVAILABLE_MODELS = [
  {
    id: "gemini-3.5-flash-lite",
    name: "Gemini 3.5 Flash-Lite"
  },
  {
    id: "gemini-3.8-flash",
    name: "Gemini 3.8 Flash"
  }
];

// ======================================
// UPDATE USER'S PREFERRED MODEL
// ======================================

export async function updatePreferredModel(req, res) {
  try {
    const { model } = req.body;

    if (!model || typeof model !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please select a valid AI model."
      });
    }

    const selectedModel = AVAILABLE_MODELS.find(
      (item) => item.id === model
    );

    if (!selectedModel) {
      return res.status(400).json({
        success: false,
        message: "This AI model is not supported."
      });
    }

    const user = await User.findOneAndUpdate(
      { _id: req.user.id },
      { preferredModel: selectedModel.id },
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "AI model preference updated successfully.",
      preferredModel: user.preferredModel
    });

  } catch (error) {
    console.error("Model preference error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update AI model preference."
    });
  }
}

// ======================================
// GET AVAILABLE MODELS
// ======================================

export async function getAvailableModels(req, res) {
  return res.status(200).json({
    success: true,
    models: AVAILABLE_MODELS,
    preferredModel: req.user.preferredModel
  });
}
