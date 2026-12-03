import bcrypt from "bcrypt";
import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import checkRole from "../middleware/checkrole.js";

const router = express.Router();
const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 60 * 60 * 1000,
};

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    age: user.age,
    email: user.email,
    role: user.role,
  };
}

router.post("/register", async (req, res) => {
  const { name, age, email, password, role = "user" } = req.body;
  const validEmail =
    typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const validAge = Number.isInteger(Number(age)) && Number(age) > 0;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    !validEmail ||
    typeof password !== "string" ||
    password.length < 8 ||
    !validAge
  ) {
    return res.status(400).json({
      message: "Provide a name, valid email, age, and password of at least 8 characters",
    });
  }

  if (role !== "user" && role !== "admin") {
    return res.status(400).json({ message: "Role must be user or admin" });
  }

  if (role === "admin") {
    return res.status(403).json({
      message: "Admin accounts must be assigned by an existing administrator",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: "A user with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      age: Number(age),
      email: normalizedEmail,
      password: hashedPassword,
      role: "user",
    });

    return res.status(201).json({
      message: "User registered successfully",
      user: publicUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "A user with this email already exists" });
    }
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ message: "User details are invalid" });
    }
    return res.status(500).json({ message: "Unable to register user" });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { role: user.role },
      process.env.JWT_SECRET,
      { subject: user._id.toString(), expiresIn: "1h" }
    );

    return res
      .cookie("token", token, cookieOptions)
      .status(200)
      .json({ message: "Login successful", user: publicUser(user) });
  } catch (error) {
    return res.status(500).json({ message: "Unable to log in" });
  }
});

router.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  res.status(200).json({ message: "Logged out successfully" });
});

router.get("/me", checkRole(), async (req, res) => {
  try {
    const user = await User.findById(req.auth.userId);
    if (!user) {
      return res.status(401).json({ message: "User account no longer exists" });
    }

    return res.status(200).json(publicUser(user));
  } catch {
    return res.status(500).json({ message: "Unable to load account details" });
  }
});

router.get("/admin", checkRole("admin"), (req, res) => {
  res.status(200).json({ message: "Admin access granted" });
});

export default router;
