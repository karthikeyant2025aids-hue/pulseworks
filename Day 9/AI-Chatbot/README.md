# AI Chatbot

A ChatGPT-style chatbot built with React, Vite, Tailwind CSS, Express, and Google Gemini.

## Run locally

1. Create a Gemini API key in Google AI Studio.
2. Set `GEMINI_API_KEY` in `backend/.env`.
3. Start the backend:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

4. Start the frontend in another terminal:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

5. Open `http://localhost:5173`.

The backend endpoint is `POST http://localhost:5000/api/ai/chat`.
