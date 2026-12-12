import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey || apiKey.startsWith("your_")) {
  throw new Error("Set a valid GEMINI_API_KEY in your .env file.");
}

const gemini = new GoogleGenAI({ apiKey });

export default gemini;
