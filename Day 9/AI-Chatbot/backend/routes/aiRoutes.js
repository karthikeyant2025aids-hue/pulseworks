import express from "express";
import { randomUUID } from "node:crypto";
import database from "../config/database.js";
import ai from "../config/gemini.js";

const router = express.Router();

router.post("/chat", async (req, res) => {
  try {
    const message = req.body?.message;
    const chatId = req.body?.chatId;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid message.",
      });
    }

    if (message.length > 4000) {
      return res.status(400).json({
        success: false,
        message: "Message must be under 4000 characters.",
      });
    }

    if (typeof chatId !== "string" || !chatId) {
      return res.status(400).json({
        success: false,
        message: "A chat ID is required.",
      });
    }

    const chat = database.prepare(`
      SELECT id FROM chats WHERE id = ? AND user_id = ?
    `).get(chatId, req.user.id);

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found.",
      });
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "YOUR_GEMINI_API_KEY") {
      return res.status(503).json({
        success: false,
        message: "Gemini API key is not configured.",
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: message.trim(),
    });

    const reply = response.text;

    if (!reply) {
      return res.status(502).json({
        success: false,
        message: "Gemini returned an empty response.",
      });
    }

    const timestamp = new Date().toISOString();
    const saveMessages = database.prepare(`
      INSERT INTO messages (id, chat_id, user_id, role, content, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const saveChat = database.prepare(`
      UPDATE chats SET updated_at = ? WHERE id = ? AND user_id = ?
    `);

    database.exec("BEGIN");
    try {
      saveMessages.run(randomUUID(), chatId, req.user.id, "user", message.trim(), timestamp);
      saveMessages.run(randomUUID(), chatId, req.user.id, "assistant", reply, timestamp);
      saveChat.run(timestamp, chatId, req.user.id);
      database.exec("COMMIT");
    } catch (error) {
      database.exec("ROLLBACK");
      throw error;
    }

    return res.status(200).json({ success: true, chatId, reply });
  } catch (error) {
    console.error("Gemini Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "AI response failed. Please try again.",
    });
  }
});

export default router;
