
import jwt from "jsonwebtoken";

const checkRole = (requiredRole = null) => (req, res, next) => {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  let user;
  try {
    user = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  if (
    typeof user !== "object" ||
    typeof user.sub !== "string" ||
    (user.role !== "user" && user.role !== "admin")
  ) {
    return res.status(401).json({ message: "Invalid token" });
  }

  if (requiredRole && user.role !== requiredRole) {
    return res.status(403).json({ message: "Insufficient permissions" });
  }

  req.auth = { userId: user.sub, role: user.role };
  next();
};

export default checkRole;

