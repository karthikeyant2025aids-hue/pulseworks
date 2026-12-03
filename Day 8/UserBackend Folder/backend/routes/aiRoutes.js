
import "dotenv/config";
import express from "express";
import ai from "../config/gemini.js";

const router = express.Router();

router.get("/test", (req, res) => {
  res.send("AI routes working successfully");
});

router.post("/summarize", async (req, res) => {
  try {
    const { task } = req.body;

    // 1. Check task
    if (!task || typeof task !== "string" || task.trim() === "") {
      return res.status(400).json({
        message: "Please enter a valid task"
      });
    }

    // 2. Remove unnecessary spaces
    const cleanTask = task.trim().replace(/\s+/g, " ");

    if (!ai) {
      return res.status(503).json({
        message: "GEMINI_API_KEY is missing from .env"
      });
    }

    // 3. Generate summary with response length restriction
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `Summarize this task in exactly two short lines. Maximum 200 characters. Task: ${cleanTask}`,
      config: {
        maxOutputTokens: 100,
      },
    });

    // 4. Check whether AI returned content
    const summary = response.text?.trim();

    if (!summary) {
      return res.status(502).json({
        message: "AI did not return any content"
      });
    }

    // 5. Restrict final response to 200 characters
    const finalSummary = summary.slice(0, 200);

    res.json({
      summary: finalSummary
    });

  } catch (error) {
    console.error("Gemini error:", error.message);

    res.status(500).json({
      message: "Failed to summarize task"
    });
  }
});

export default router;
