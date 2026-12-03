import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import Student from "./student.js";

const app = express();
app.use(express.json());

app.get("/", (req, res) => res.send("Student API is running"));

app.post("/api/students", async (req, res) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json(student);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.get("/api/students", async (req, res) => {
  try { res.json(await Student.find()); }
  catch (error) { res.status(500).json({ message: error.message }); }
});

app.get("/api/students/email/:email", async (req, res) => {
  try {
    const student = await Student.findOne({ email: req.params.email.toLowerCase() });
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

app.get("/api/students/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid student ID" });
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

const PORT = process.env.PORT || 5001;
try {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected");
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
} catch (error) {
  console.error("MongoDB connection failed:", error.message);
  process.exit(1);
}