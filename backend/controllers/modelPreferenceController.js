
import User from "../models/User.js";

// ======================================
// AVAILABLE GEMINI MODELS
// ======================================


export const AVAILABLE_MODELS = [
  {
    id: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
    name: "Llama 3.3 70B"
  },
  {
    id: "@cf/meta/llama-3.2-3b-instruct",
    name: "Llama 3.2 3B"
  },
  {
    id: "@cf/meta/llama-3.2-1b-instruct",
    name: "Llama 3.2 1B"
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
