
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
  "https://my-ai-and-web-project.onrender.com",
  ...(process.env.FRONTEND_URL || "")
    .split(",")
    .map((url) => url.trim().replace(/\/$/, ""))
    .filter(Boolean)
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an origin.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.log("Blocked CORS origin:", origin);

      return callback(new Error("Not allowed by CORS"));
    },

    credentials: true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "DELETE",
      "PATCH",
      "OPTIONS"
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization"
    ]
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
    success: true,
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
// ERROR HANDLER
// ======================================

app.use((err, req, res, next) => {
  console.error("Server Error:", err.message);

  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({
      success: false,
      message: "CORS policy blocked this request."
    });
  }

  res.status(500).json({
    success: false,
    message: "Internal Server Error"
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
      console.log("Allowed frontend origins:", allowedOrigins);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();


