
import "dotenv/config";

import express from "express";
import cors from "cors";

import documentRoutes from "./routes/documentRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import connectDB from "./config/mongodb.js";
import chatHistoryRoutes from "./routes/chatHistoryRoutes.js";
import authRoutes from "./routes/authRoutes.js";

const app = express();

// ======================================
// CORS CONFIGURATION
// ======================================

const allowedOrigins = [
  "http://localhost:5173",
  ...(process.env.FRONTEND_URL || "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean)
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an origin, such as server-to-server requests.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    }
  })
);

// ======================================
// MIDDLEWARE
// ======================================

app.use(express.json());

// ======================================
// ROUTES
// ======================================

app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/chat-history", chatHistoryRoutes);
app.use("/api/documents", documentRoutes);

// ======================================
// HEALTH CHECK
// ======================================

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Sigma Prime AI Backend!"
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Sigma Prime AI server is running"
  });
});

// ======================================
// START SERVER
// ======================================

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Sigma Prime AI server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();

