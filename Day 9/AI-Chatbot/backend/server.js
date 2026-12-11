import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import aiRoutes from "./routes/aiRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import requireAuth from "./middleware/requireAuth.js";
import aiLimiter from "./middleware/rateLimiter.js";

dotenv.config();

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
}));

app.use(express.json({ limit: "10kb" }));
app.use("/api/auth", authRoutes);
app.use("/api/chats", requireAuth, chatRoutes);

app.get("/", (req, res) => {
  res.send("AI Chatbot Backend Running Successfully");
});

app.use("/api/ai", requireAuth, aiLimiter, aiRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
