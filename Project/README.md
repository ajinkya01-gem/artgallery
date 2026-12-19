# LinCVenue — Art Gallery & Space Discovery

Full-stack MERN + Socket.IO application for discovering, hosting, and booking art venues, exhibitions, and workshops, with real-time messaging.

## Project Structure

- `server/` — Express + Mongoose REST API (port `5001`)
- `socket/` — Socket.IO real-time messaging server (port `8900`)
- `vite-project/` — React + Vite frontend (port `5173`)

## Setup

1. Configure environment variables (`.env` files have been initialized from `.env.example`):
   - Set `MONGO_URL` (MongoDB Atlas or local MongoDB URI) and a strong `JWT_SECRET` in `server/.env`.
   - Optionally set `SENDGRID_API_KEY` + `EMAIL_FROM` for booking confirmation emails, and `FIREBASE_API_KEY` for Google Sign-In token verification.
2. Install dependencies in each directory:
   ```bash
   cd server && npm install
   cd ../socket && npm install
   cd ../vite-project && npm install
   ```
3. Start all three services in separate terminals:
   ```bash
   # Terminal 1 (API)
   cd server && npm start

   # Terminal 2 (Socket.IO)
   cd socket && npm start

   # Terminal 3 (Frontend)
   cd vite-project && npm run dev
   ```
