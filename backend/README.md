# LinkedIn AI Ghostwriter — Backend

Express API that powers the LinkedIn AI Ghostwriter Chrome extension.
Uses the Gemini API to generate and refine LinkedIn comments and posts.

---

## Architecture

```
Chrome Extension (background.js)
        │
        │  POST http://localhost:3005/api/*
        ▼
  ┌─────────────────────────────────────────┐
  │              server.js (entry point)     │
  │  └─▶ src/app.js (Express setup)         │
  │       └─▶ src/routes/                   │
  │            └─▶ src/controllers/         │
  │                 └─▶ src/services/       │
  │                      └─▶ Gemini API     │
  └─────────────────────────────────────────┘
```

---

## Folder Structure

```
backend/
├── src/
│   ├── config/
│   │   └── index.js           # Env vars and constants (single source of truth)
│   ├── controllers/
│   │   ├── commentController.js   # /api/generate-comment
│   │   └── postController.js      # /api/generate-post  /api/refine-post
│   ├── middlewares/
│   │   ├── errorHandler.js    # Centralised error handler (last in chain)
│   │   └── requestLogger.js   # Logs every incoming request at DEBUG level
│   ├── prompts/
│   │   ├── commentPrompts.js  # Prompt builder for comment generation
│   │   └── postPrompts.js     # Prompt builders for post generation & refinement
│   ├── routes/
│   │   ├── commentRoutes.js   # POST /api/generate-comment
│   │   ├── postRoutes.js      # POST /api/generate-post  /api/refine-post
│   │   ├── healthRoutes.js    # GET  /health
│   │   └── index.js           # Aggregates all routers
│   ├── services/
│   │   ├── geminiService.js   # Low-level Gemini client (retry loop)
│   │   ├── commentService.js  # Business logic for comment generation
│   │   └── postService.js     # Business logic for post gen & refinement
│   ├── utils/
│   │   ├── logger.js          # Structured console logger
│   │   └── sleep.js           # Promise-based sleep helper
│   └── app.js                 # Express app — middleware + route registration
├── logs/                      # Runtime logs (gitignored)
├── .env                       # Secret keys — never commit this
├── .env.example               # Template for new contributors
├── .eslintrc.json             # ESLint rules
├── .gitignore
├── .prettierrc                # Prettier formatting config
├── package.json
├── README.md
└── server.js                  # Entry point — binds HTTP server, nothing else
```

---

## Prerequisites

| Requirement | Version |
|---|---|
| Node.js | ≥ 18.x |
| npm | ≥ 9.x |
| Gemini API key | Free tier works — [get one here](https://aistudio.google.com/app/apikey) |

---

## Setup

```bash
# 1. Install all dependencies (including dev tools)
npm install

# 2. Copy the env template and add your key
cp .env.example .env
# Open .env and set:  GEMINI_API_KEY=AIzaSy...your_key_here
```

> **Never commit `.env`** — it is already listed in `.gitignore`.

---

## Running

```bash
# Production
npm start

# Development (auto-restarts on file changes)
npm run dev
```

Server starts on `http://localhost:3005` by default.
Override with `PORT=4000` in your `.env`.

Expected startup output:
```
[...] [INFO ] [Server] Running on http://localhost:3005
[...] [INFO ] [Server] Gemini model : gemini-3.1-flash-lite-preview
[...] [INFO ] [Server] API key      : set ✓
[...] [INFO ] [Server] Environment  : development
```

---

## API Endpoints

### `POST /api/generate-comment`
Generates a context-aware LinkedIn comment.

**Body**
```json
{
  "postContent":   "The full text of the LinkedIn post",
  "userIntention": "Agree and add a counterpoint about remote work"
}
```
**Response** `200` → `{ "comment": "..." }`

---

### `POST /api/generate-post`
Two-phase pipeline: research → generate.

**Body**
```json
{
  "userPrompt":  "Write about how AI is changing SaaS growth, storytelling style",
  "preferences": { "lastPrompt": "...", "lastCopied": "..." }
}
```
**Response** `200` → `{ "post": "..." }`

---

### `POST /api/refine-post`
Refines an existing post based on feedback without starting over.

**Body**
```json
{
  "originalPost": "The post to refine...",
  "feedback":     "Make it sharper, add a real example",
  "userPrompt":   "Original user intent",
  "preferences":  {}
}
```
**Response** `200` → `{ "post": "..." }`

---

### `GET /health`
Returns `{ "status": "ok" }`.

---

## Error Responses

| Status | Meaning |
|---|---|
| `400` | Missing or invalid request field |
| `502` | Gemini API call failed after all retries |

---

## Code Quality

```bash
npm run lint        # Check for ESLint violations
npm run lint:fix    # Auto-fix ESLint violations
npm run format      # Format all src files with Prettier
```

---

## Retry Logic

Gemini calls retry automatically on `429 / 500 / 502 / 503 / 504` with exponential backoff + jitter:

| Attempt | Delay |
|---|---|
| 1st retry | ~500 ms |
| 2nd retry | ~1 s |
| 3rd retry | ~2 s |
| 4th retry | ~4 s |
| 5th retry | ~8 s |

---

## Environment Variables

| Variable         | Required | Default       | Description                                          |
|------------------|----------|---------------|------------------------------------------------------|
| `GEMINI_API_KEY` | Yes      | —             | Your Google Gemini API key                           |
| `PORT`           | No       | `3005`        | Port the HTTP server listens on                      |
| `NODE_ENV`       | No       | `development` | Set to `production` to suppress debug-level logs     |

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| `API key: MISSING` on startup | Create `backend/.env` from `.env.example` and add your key |
| `Gemini API error 429` | Rate limit hit; retry logic handles brief bursts automatically |
| `ECONNREFUSED` in extension | Backend is not running — run `npm start` from this folder |
| Port conflict on 3005 | Add `PORT=XXXX` to `.env` and update `API_URL` in `chrome-extension/background.js` |
