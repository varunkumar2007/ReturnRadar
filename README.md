# ReturnRadar

AI-Powered Campus Lost & Found Detective.

## Project Structure

- `client/` — React + Vite + Tailwind CSS frontend
- `server/` — Node.js + Express backend with rule-based matching and Gemini Vision (`gemini-4-hydrogen`) integration

## Running Locally

1. Configure backend environment variables in `server/.env` (see `server/.env.example`):
   ```env
   PORT=5001
   CLIENT_ORIGIN=http://localhost:5173
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-4-hydrogen
   ```
2. Start the backend server:
   ```bash
   cd server
   npm install
   npm run dev
   ```
3. Start the frontend dev server:
   ```bash
   cd client
   npm install
   npm run dev
   ```
