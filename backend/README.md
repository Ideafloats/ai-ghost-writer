# Backend — LinkedIn AI Ghostwriter

Node.js + Express API server that receives post content and user intention from the Chrome extension, calls the Google Gemini API, and returns a human-sounding LinkedIn comment.

---

## File overview

| File | Purpose |
|---|---|
| `server.js` | Express app — single route, prompt builder, Gemini fetch, retry logic |
| `package.json` | Dependencies and npm scripts |
| `.env.example` | Template showing required environment variables |
| `.env` | Your actual secrets — **never committed to git** |

---

## Setup

### 1. Install dependencies

```bash
npm install
```

This installs three runtime packages:

| Package | Purpose |
|---|---|
| `express` | HTTP server framework |
| `cors` | Sets CORS headers so Chrome extensions can call the API |
| `dotenv` | Loads variables from `.env` into `process.env` |

And one dev dependency:

| Package | Purpose |
|---|---|
| `nodemon` | Auto-restarts the server on file changes (`npm run dev`) |

### 2. Create your environment file

```bash
cp .env.example .env
```

Open `.env` and fill in your Gemini API key:

```
GEMINI_API_KEY=AIza...your_key_here
```

Get a free key at [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey).

Optionally change the port (default is `3005`):

```
PORT=3005
```

### 3. Start the server

**Production mode:**

```bash
npm start
```

**Development mode** (auto-restarts on save):

```bash
npm run dev
```

Expected output:

```
LinkedIn AI Ghostwriter backend running on http://localhost:3005
Gemini model : gemini-2.5-flash-preview-04-17
API key set  : yes ✓
```

---

## API reference

### `POST /api/generate-comment`

Generates a LinkedIn comment from a post and a user intention.

**Request body (JSON):**

```json
{
  "postContent": "The full text of the LinkedIn post...",
  "userIntention": "Agree but offer a nuanced counterpoint about remote work burnout"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `postContent` | string | Yes | Must be at least 10 characters |
| `userIntention` | string | Yes | Must be at least 3 characters |

**Success response `200`:**

```json
{
  "comment": "The AI-generated comment text here."
}
```

**Error responses:**

| Status | Meaning |
|---|---|
| `400` | Missing or too-short `postContent` / `userIntention` |
| `500` | `GEMINI_API_KEY` not set in environment |
| `502` | Gemini API error after all retries exhausted |

---

### `GET /health`

Simple liveness check.

```json
{ "status": "ok" }
```

---

## Prompt engineering

`server.js` sends Gemini a **system instruction** and a **user prompt** as separate roles. This separation ensures the rules are treated as inviolable constraints, not suggestions.

### System instruction

```
You are an expert LinkedIn ghostwriter known for writing comments that feel
authentically human — not corporate, not sycophantic, not generic.

STRICT RULES:
1. NEVER open with "Great post", "Love this", "I agree", "Thanks for sharing",
   or any empty filler phrase.
2. You MUST reference at least one specific, concrete detail from the post
   (a stat, a name, a phrase, an idea) so the author knows you actually read it.
3. Keep the comment to 2–4 sentences maximum. No more.
4. Tone: conversational peer — knowledgeable but unpretentious.
5. Output ONLY the final comment text. No markdown, no preamble.
```

### User prompt (assembled at runtime)

```
POST CONTENT:
"""
<postContent — truncated to 3000 chars>
"""

USER'S INTENTION / VIBE:
"<userIntention>"

Write the LinkedIn comment now.
```

### Generation config

| Parameter | Value | Reason |
|---|---|---|
| `temperature` | `0.85` | High enough to feel natural; low enough to stay on-topic |
| `maxOutputTokens` | `256` | Comments are short — caps runaway responses |
| `topP` | `0.95` | Standard nucleus sampling |

---

## Retry logic

The Gemini API can return `429 Too Many Requests` or transient `5xx` errors. The server retries up to **5 times** with **exponential backoff + jitter**:

| Attempt | Delay before retry |
|---|---|
| 1 | ~500 ms |
| 2 | ~1 s |
| 3 | ~2 s |
| 4 | ~4 s |
| 5 | ~8 s |

Jitter (0–200 ms random) is added to each delay to avoid thundering-herd if multiple requests retry simultaneously.

Non-retryable errors (`400`, `401`, `403`) throw immediately without retrying.

---

## Changing the port

The default port is `3005`. To use a different port:

1. Set it in `backend/.env`:
   ```
   PORT=4000
   ```

2. Update the API URL in the Chrome extension's `background.js`:
   ```js
   const API_URL = "http://localhost:4000/api/generate-comment";
   ```

3. Reload the Chrome extension at `chrome://extensions`.

---

## Common issues

**`GEMINI_API_KEY is not set`**
- You have not created a `.env` file, or the key name is misspelled. Check that `backend/.env` exists and contains `GEMINI_API_KEY=...`.

**`Gemini API error 400`**
- The model name or request body is malformed. Check the `GEMINI_MODEL` constant in `server.js` against the [Gemini model list](https://ai.google.dev/gemini-api/docs/models).

**`Gemini API error 403`**
- Your API key does not have access to the requested model. Visit [Google AI Studio](https://aistudio.google.com) and confirm the key is active.

**`Gemini returned an empty response`**
- The model filtered the output (rare). Try rephrasing `userIntention` or check whether the post content is too short to generate a meaningful comment.

**CORS errors in the Chrome extension**
- The extension's `background.js` calls the API, not `content.js`. If you see CORS errors, confirm the request is originating from the service worker, not the page context.
