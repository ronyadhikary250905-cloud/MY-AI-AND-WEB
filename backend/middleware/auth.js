
import jwt from "jsonwebtoken";

import User from "../models/User.js";

// ======================================
// VERIFY USER AUTHENTICATION
// ======================================

export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentication required. Please log in."
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        message: "User account not found."
      });
    }

    req.user = {
      id: user._id,
      name: user.name,
      email: user.email,
      preferredModel: user.preferredModel || "gemini-3.5-flash-lite"
    };

    next();

  } catch (error) {
    console.error("Authentication error:", error.message);

    return res.status(401).json({
      message: "Invalid or expired authentication token."
    });
  }
}

