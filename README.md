# PAANI ALERT Frontend

React 18 + Vite frontend connected to the PAANI ALERT Express/MongoDB backend.

## Setup

1. Install Node.js 20 LTS or newer.
2. Copy `.env.example` to `.env`.
3. Set `VITE_API_BASE_URL` to the backend API base URL (default `http://localhost:5000/api/v1`).
4. Install and run:

```bash
npm install
npm run dev
```

## Backend

Start the separate `PAANI-ALERT-BACKEND` project first. Configure MongoDB, JWT secrets, and any external Gemini/geocoding credentials in the backend `.env` file. The frontend never contains provider secrets.

## Data behavior

The frontend does not seed mock reports, users, tanker requests, notifications, or statistics. It loads authenticated data from the backend. Empty database collections are shown as empty states / zero counts. Authentication tokens are stored in browser local storage; application records are not stored there.

## Notes

- Location search and reverse geocoding require a configured backend geocoding provider.
- Gemini image analysis requires `GEMINI_API_KEY` and `GEMINI_MODEL` in the backend environment.
- Password recovery requires a configured email delivery provider; the UI reports that limitation instead of pretending an email was sent.
