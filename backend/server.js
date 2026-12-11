

import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.js";
import votingRoutes from "./routes/voting.js";

dotenv.config();

const app = express();

app.use(cors({
  origin: "http://localhost:5173"
}));
app.use(express.json());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api", votingRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("E-Voting Backend is Running Successfully!");
});

// Start server
const startServer = async () => {
  try {
    await connectDB();

    app.listen(process.env.PORT || 5000, () => {
      console.log("Server running on port 5000");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
  }
};

startServer();
