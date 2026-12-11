import { randomUUID } from "node:crypto";
import express from "express";
import database from "../config/database.js";

const router = express.Router();

router.get("/", (req, res) => {
  const chats = database.prepare(`
    SELECT id, title, created_at AS createdAt, updated_at AS updatedAt
    FROM chats
    WHERE user_id = ?
    ORDER BY updated_at DESC
  `).all(req.user.id);

  return res.json({ chats });
});

router.post("/", (req, res) => {
  const title = typeof req.body?.title === "string" ? req.body.title.trim().slice(0, 80) : "";

  if (!title) {
    return res.status(400).json({ message: "A chat title is required." });
  }

  const chat = {
    id: randomUUID(),
    title,
    createdAt: new Date().toISOString(),
  };

  database.prepare(`
    INSERT INTO chats (id, user_id, title, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(chat.id, req.user.id, chat.title, chat.createdAt, chat.createdAt);

  return res.status(201).json({ chat: { ...chat, updatedAt: chat.createdAt } });
});

router.get("/:chatId", (req, res) => {
  const chat = database.prepare(`
    SELECT id, title, created_at AS createdAt, updated_at AS updatedAt
    FROM chats
    WHERE id = ? AND user_id = ?
  `).get(req.params.chatId, req.user.id);

  if (!chat) {
    return res.status(404).json({ message: "Chat not found." });
  }

  const messages = database.prepare(`
    SELECT id, role, content, created_at AS createdAt
    FROM messages
    WHERE chat_id = ? AND user_id = ?
    ORDER BY created_at ASC
  `).all(chat.id, req.user.id);

  return res.json({ chat, messages });
});

router.delete("/:chatId", (req, res) => {
  const result = database.prepare(`
    DELETE FROM chats
    WHERE id = ? AND user_id = ?
  `).run(req.params.chatId, req.user.id);

  if (result.changes === 0) {
    return res.status(404).json({ message: "Chat not found." });
  }

  return res.status(204).end();
});

export default router;
