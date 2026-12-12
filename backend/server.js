
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";

import authRoutes from "./routes/auth.js";
import votingRoutes from "./routes/voting.js";

dotenv.config();

const app = express();
const backendDirectory = path.dirname(fileURLToPath(import.meta.url));

// Middleware
app.use(cors());
app.use(express.json());

// Static files
app.use(
  "/api/uploads",
  express.static(path.join(backendDirectory, "uploads"), {
    dotfiles: "deny",
    index: false,
    setHeaders(response) {
      response.setHeader("X-Content-Type-Options", "nosniff");
    },
  })
);

app.use(
  "/api/demo-assets",
  express.static(
    path.join(backendDirectory, "assets", "demo-candidates"),
    {
      dotfiles: "deny",
      index: false,
      setHeaders(response) {
        response.setHeader("X-Content-Type-Options", "nosniff");
      },
    }
  )
);

app.use(
  "/api/result-files",
  express.static(path.join(backendDirectory, "uploads", "results"), {
    dotfiles: "deny",
    index: false,
  })
);

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "VoteSecure Backend is running",
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/voting", votingRoutes);

// Server configuration
const PORT = process.env.PORT || 5000;

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB Connection Failed:", error.message);
    process.exit(1);
  });
