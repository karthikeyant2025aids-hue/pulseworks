# Student registration frontend

This React/Vite app contains only the student-entry form and sends new records to the existing backend. No backend files are changed.

## Run locally

1. Start the backend on port `5000`.
2. In this directory, run `npm install`, then `npm run dev`.
3. Open `http://localhost:5173`.

The API base defaults to `http://localhost:5000/api/users`. Set `VITE_API_URL` in a frontend `.env` file to use a different API. The form sends multipart fields `name`, `email`, `age`, `role` (`student`), and optional `image` (image files up to 5 MB).
