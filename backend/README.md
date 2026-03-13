# Backend — LinkedIn AI Ghostwriter

A lightweight Node.js + Express API that sits between the Chrome extension and Google Gemini. It handles prompt engineering, API key security, and retry logic so the browser never touches your credentials.

---

## How it fits into the project

```
Chrome Extension (background.js)
        │
        │  POST http://localhost:3005/api/generate-comment
        │  { postContent, userIntention }
        ▼
  ┌─────────────────────────────────┐
  │         server.js               │
  │                                 │
  │  1. Validates the request       │
  │  2. Builds a strict prompt      │
  │  3. Calls Gemini 2.0 Flash      │
  │  4. Retries on 429/5xx (x5)     │
  │  5. Returns { comment }         │
  └─────────────────────────────────┘
        │
        ▼
  Google Gemini API
```

---

## Prerequisites

| Requirement | Version |
|---|---|
| Node.js | 18.x or higher |
| npm | 9.x or higher |
| Gemini API key | Free tier is fine — [get one here](https://aistudio.google.com/app/apikey) |

---

## Installation

### Step 1 — Install dependencies

Open a terminal, navigate to this folder, and run:

```bash
cd backend
npm install
```

This installs three packages: `express`, `cors`, and `dotenv`.

### Step 2 — Create the `.env` file

```bash
cp .env.example .env
```

Open the newly created `backend/.env` file in any text editor and paste in your Gemini API key:

```
GEMINI_API_KEY=AIzaSy...your_key_here
```

> **Never commit `.env` to git.** It is already listed in `.gitignore`.

---

## Running the server

### Production / normal use

```bash
npm start
```

### Development (auto-restarts on file changes)

```bash
npm run dev
```

`nodemon` is included in `package.json` as a dev dependency — `npm install` handles it automatically.

### Expected startup output

```
 LinkedIn AI Ghostwriter backend running on http://localhost:3005
 Gemini model : gemini-2.0-flash
 API key set  : yes ✓
```

If `API key set` shows `NO`, your `.env` file is missing or the key is not set correctly.

The server **must stay running** in the background while you use the Chrome extension.

---

## API Reference

### `POST /api/generate-comment`

Generates a human-sounding LinkedIn comment for a given post and user intention.

**Request body (JSON)**

```json
{
  "postContent": "The full text of the LinkedIn post...",
  "userIntention": "Agree but add a counterpoint about remote work burnout"
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `postContent` | string | Yes | Raw text of the LinkedIn post. Min 10 characters. |
| `userIntention` | string | Yes | What angle or vibe you want the comment to take. Min 3 characters. |

**Success response — `200 OK`**

```json
{
  "comment": "The specific stat you cited about 47% retention really landed..."
}
```

**Error responses**

| Status | Meaning |
|---|---|
| `400` | Missing or invalid `postContent` / `userIntention` |
| `500` | `GEMINI_API_KEY` is not set in the environment |
| `502` | Gemini API call failed after all retries |

### `GET /health`

Quick health check — returns `{ "status": "ok" }`. Useful to confirm the server is up before loading LinkedIn.

---

## Prompt engineering

The system prompt sent to Gemini enforces five rules on every call:

1. **No filler phrases** — "Great post", "I agree", "Thanks for sharing" are explicitly banned.
2. **Must cite a specific detail** — references a stat, name, phrase, or idea from the post to prove it was read.
3. **2–4 sentences maximum** — keeps comments concise and punchy.
4. **Conversational peer tone** — sounds like a thoughtful colleague, not a fan.
5. **Plain text only** — no markdown, no preamble, no "Here is your comment:".

---

## Retry logic

If Gemini returns a `429` (rate limit), `500`, `502`, `503`, or `504`, the server automatically retries with exponential backoff:

| Attempt | Delay before retry |
|---|---|
| 1st retry | ~500 ms |
| 2nd retry | ~1 s |
| 3rd retry | ~2 s |
| 4th retry | ~4 s |
| 5th retry | ~8 s |

A small random jitter is added to each delay. Non-retryable errors (400, 401, 403) fail immediately without retrying.

---

## File structure

```
backend/
├── server.js        Main application — Express routes + Gemini integration
├── package.json     Dependencies and npm scripts
├── .env.example     Template — copy to .env and fill in your key
└── .env             Your secrets (gitignored, never committed)
```

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| `GEMINI_API_KEY is not set` | Create `backend/.env` from `.env.example` and add your key |
| `Gemini API error 404` | Model name is wrong — check that `GEMINI_MODEL` in `server.js` is `gemini-2.0-flash` |
| `Gemini API error 429` | Free-tier rate limit hit; the retry logic handles brief bursts automatically |
| `ECONNREFUSED` error in extension | Backend is not running — run `npm start` in this folder |
| Port conflict on 3005 | Add `PORT=XXXX` to `.env` and update `API_URL` in `chrome-extension/background.js` to match |
