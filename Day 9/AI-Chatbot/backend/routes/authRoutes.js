import { promisify } from "node:util";
import {
  createHash,
  randomBytes,
  randomUUID,
  timingSafeEqual,
  scrypt as scryptCallback,
} from "node:crypto";
import express from "express";
import database from "../config/database.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();
const scrypt = promisify(scryptCallback);
const SESSION_DURATION = 30 * 24 * 60 * 60 * 1000;

async function hashPassword(password, salt = randomBytes(16).toString("hex")) {
  const derivedKey = await scrypt(password, salt, 64);
  return { salt, hash: derivedKey.toString("hex") };
}

async function verifyPassword(password, storedHash) {
  const [salt, expectedHex] = storedHash.split(":");
  const { hash } = await hashPassword(password, salt);
  const expected = Buffer.from(expectedHex, "hex");
  const actual = Buffer.from(hash, "hex");

  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function createSession(user) {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");

  database.prepare(`
    INSERT INTO sessions (token_hash, user_id, expires_at)
    VALUES (?, ?, ?)
  `).run(tokenHash, user.id, Date.now() + SESSION_DURATION);

  return { token, user: { id: user.id, email: user.email } };
}

router.post("/register", async (req, res) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = req.body?.password;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }

  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    return res.status(400).json({ message: "Password must be between 8 and 128 characters." });
  }

  const { salt, hash } = await hashPassword(password);
  const user = { id: randomUUID(), email };

  try {
    database.prepare(`
      INSERT INTO users (id, email, password_hash, created_at)
      VALUES (?, ?, ?, ?)
    `).run(user.id, user.email, `${salt}:${hash}`, new Date().toISOString());
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    throw error;
  }

  database.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(Date.now());
  return res.status(201).json(createSession(user));
});

router.post("/login", async (req, res) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = req.body?.password;

  if (typeof password !== "string" || !email) {
    return res.status(400).json({ message: "Enter your email and password." });
  }

  const user = database.prepare(`
    SELECT id, email, password_hash
    FROM users
    WHERE email = ?
  `).get(email);

  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return res.status(401).json({ message: "Email or password is incorrect." });
  }

  database.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(Date.now());
  return res.json(createSession(user));
});

router.get("/me", requireAuth, (req, res) => {
  return res.json({ user: req.user });
});

router.post("/logout", requireAuth, (req, res) => {
  database.prepare("DELETE FROM sessions WHERE token_hash = ?").run(req.tokenHash);
  return res.status(204).end();
});

export default router;
