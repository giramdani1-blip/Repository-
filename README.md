# Gemini Chatbot API

A minimal Express server that forwards a conversation to Google Gemini (via `@google/genai`) and serves a small frontend.

Features
- `/api/chat` POST endpoint that accepts `{ conversation: [{ role, text }, ...] }` and returns `{ result }`.
- `/health` GET endpoint for quick status checks.
- Mock AI fallback when `GEMINI_API_KEY` is not set (useful for local testing).

Quick start
1. Install Node.js (LTS) on Windows. Example using winget:

```powershell
winget install --id OpenJS.NodeJS.LTS -e
```

2. Open a PowerShell terminal and run:

```powershell
cd "c:\Users\Hype AMD\Downloads\project sesi 3 ibm\gemini-chatbot-api-batch24-main\gemini-chatbot-api-batch24-main"
copy .env.sample .env
# Edit .env to add your GEMINI_API_KEY (optional)
npm install
npm start
```

3. In another terminal, test the server:

```powershell
# Health check
curl http://localhost:3000/health
# or run the included test script
npm run test:chat
```

Notes
- If you set `GEMINI_API_KEY` in `.env`, the server will call the real API using the `@google/genai` client.
- If `GEMINI_API_KEY` is not provided, a mock response is returned so you can test the frontend and endpoints.
- Frontend is served from the `public/` folder — open `http://localhost:3000` in your browser.

Files of interest
- `index.js` — server entry point
- `public/index.html` and `public/script.js` — simple chat UI
- `.env.sample` — environment variables template
- `test_chat.js` — sample script to POST a test conversation to `/api/chat`

Feel free to tell me if you want the README expanded (deployment notes, Dockerfile, etc.).

Docker
------

You can run the app in Docker without installing Node locally.

Production build:

```bash
docker compose up --build
```

Development build (bind mounts source for live editing):

```bash
docker compose -f docker-compose.dev.yml up --build
```

If you want to provide a Gemini API key to the container, set the environment variable when running Compose:

```bash
GEMINI_API_KEY=your_key_here docker compose up --build
```

The service exposes port `3000` and includes a `/health` endpoint.

The `Dockerfile` uses a multi-stage build and copies `public/` into the runtime image so the frontend is served correctly.
