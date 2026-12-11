import { createHash } from "node:crypto";
import database from "../config/database.js";

export default function requireAuth(req, res, next) {
  const authorization = req.get("authorization") || "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length).trim()
    : "";

  if (!token) {
    return res.status(401).json({ message: "Please sign in to continue." });
  }

  const tokenHash = createHash("sha256").update(token).digest("hex");
  const session = database.prepare(`
    SELECT users.id, users.email
    FROM sessions
    JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND sessions.expires_at > ?
  `).get(tokenHash, Date.now());

  if (!session) {
    return res.status(401).json({ message: "Your session has expired. Please sign in again." });
  }

  req.user = { id: session.id, email: session.email };
  req.tokenHash = tokenHash;
  return next();
}
