import "dotenv/config";
import { Pinecone } from "@pinecone-database/pinecone";

const apiKey = process.env.PINECONE_API_KEY;

if (!apiKey || apiKey.startsWith("your_")) {
  throw new Error("Set a valid PINECONE_API_KEY in your .env file.");
}

const pinecone = new Pinecone({ apiKey });

export default pinecone;