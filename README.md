# LinkedIn AI Ghostwriter

A two-part application that reads any LinkedIn post on your screen and generates a **context-aware, human-sounding comment** based on your chosen intention — powered by Google Gemini.

```
chrome-extension/   ← Manifest V3 Chrome extension (sidebar UI + post scraper)
backend/            ← Node.js + Express API (Gemini proxy with retry logic)
```

---

## How it works

```
LinkedIn page
    │
    ▼
content.js          scrapes the visible post text
    │
    ▼ chrome.runtime.sendMessage
background.js       makes HTTP request (avoids CORS restrictions)
    │
    ▼ POST /api/generate-comment
backend/server.js   builds prompt, calls Gemini API with retry logic
    │
    ▼
Gemini 2.0 Flash    returns a human-like comment
    │
    ▼
Sidebar UI          displays the comment, ready to copy
```

---

## Prerequisites

| Tool | Minimum version |
|---|---|
| Node.js | 18.x |
| npm | 9.x |
| Google Chrome | 115+ (Manifest V3 support) |
| Gemini API key | Free tier works — [get one here](https://aistudio.google.com/app/apikey) |

---

## Part 1 — Backend Setup

### Step 1 — Install dependencies

```bash
cd backend
npm install
```

### Step 2 — Create your `.env` file

```bash
cp .env.example .env
```

Open `backend/.env` and paste your Gemini API key:

```
GEMINI_API_KEY=AIzaSy...your_key_here
```

### Step 3 — Start the server

```bash
npm start
```

You should see:

```
 LinkedIn AI Ghostwriter backend running on http://localhost:3005
 Gemini model : gemini-2.0-flash
 API key set  : yes ✓
```

The server must stay running while you use the Chrome extension.

> **Tip:** Use `npm run dev` instead of `npm start` to auto-restart on file changes.

---

## Part 2 — Chrome Extension Setup

### Step 1 — Generate icons (optional, one-time)

The extension needs three PNG icons (16×16, 48×48, 128×128).

```bash
cd chrome-extension/icons
npm install canvas        # standalone install, only needed here
node generate-icons.js
```

> If you skip this step, Chrome shows a blank toolbar icon but **everything works normally**.

### Step 2 — Open Chrome Extensions page

In your Chrome address bar, type and press **Enter**:

```
chrome://extensions
```

### Step 3 — Enable Developer Mode

In the **top-right corner** of the Extensions page, toggle the **"Developer mode"** switch to **ON**.

Three new buttons will appear in the top-left corner.

### Step 4 — Load the unpacked extension

1. Click the **"Load unpacked"** button.
2. In the file picker, navigate to your project folder.
3. Select the **`chrome-extension/`** folder — the one that directly contains `manifest.json`.
4. Click **"Select Folder"** (Windows / Linux) or **"Open"** (macOS).

The extension card **"LinkedIn AI Ghostwriter"** will appear in the list.

### Step 5 — Verify it loaded correctly

- No red error badge = ready to use.
- If you see an **"Errors"** button, click it to inspect. Missing icon files are the most common cause — safe to ignore, or run the icon generator in Step 1.

### Step 6 — Pin the extension (recommended)

1. Click the **puzzle-piece icon** in the Chrome toolbar.
2. Find **"LinkedIn AI Ghostwriter"** and click the **pin icon** next to it.

---

## Using the Extension

1. Make sure the **backend server is running** on port `3005`.
2. Navigate to `https://www.linkedin.com/`.
3. The **AI Ghostwriter sidebar** opens automatically on the right side.
4. Scroll until a post is visible in the viewport.
5. Type your **intention** in the text area.

   Examples:
   - _"Agree and add a nuanced counterpoint about remote work burnout"_
   - _"Ask a curious follow-up question about the process they described"_
   - _"Share a similar experience from my own career"_

6. Click **"Read Post & Generate"**.
7. The detected post text appears in a blue chip at the top of the sidebar.
8. The generated comment appears in the output box.
9. Click **"Copy"** and paste it into LinkedIn's comment input.
10. Use **"Reset"** to clear everything and start fresh for the next post.

To hide the sidebar, click **✕** in the sidebar header.
To reopen it, click the **"✦ AI Writer"** tab on the right edge of the screen.

---

## Project Structure

```
social-ghost-writer/
├── chrome-extension/
│   ├── manifest.json          Chrome extension configuration (MV3)
│   ├── content.js             Sidebar UI injection + post scraping logic
│   ├── background.js          Service worker — HTTP bridge to backend
│   ├── sidebar.css            LinkedIn-styled sidebar design
│   ├── README.md              Detailed extension docs
│   └── icons/
│       ├── generate-icons.js  One-time icon generator script
│       ├── icon16.png         (generated)
│       ├── icon48.png         (generated)
│       └── icon128.png        (generated)
├── backend/
│   ├── server.js              Express API + Gemini integration
│   ├── package.json
│   ├── .env.example           Template for environment variables
│   ├── .env                   Your secrets (gitignored)
│   └── README.md              Detailed backend docs
└── README.md                  This file
```

---

## Reloading after code changes

**Backend:** The server picks up changes automatically with `npm run dev`. For `npm start`, stop and restart manually with `Ctrl+C` then `npm start`.

**Extension:** After editing any extension file:
1. Go to `chrome://extensions`.
2. Click the **circular arrow (reload) icon** on the extension card.
3. Refresh your LinkedIn tab.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Sidebar does not appear | Extension not loaded or not enabled | Go to `chrome://extensions`, reload the extension, refresh LinkedIn |
| "No post found in view" | Post text not in viewport | Scroll until the post body is visible in the centre of the screen |
| "Backend returned 502" | Server not running | Run `npm start` in the `backend/` folder |
| "GEMINI_API_KEY is not set" | Missing `.env` | Create `backend/.env` from `.env.example` and add your key |
| `Gemini API error 404` | Wrong model name | Ensure `GEMINI_MODEL` in `server.js` is set to `gemini-2.0-flash` |
| Gemini returns empty text | Free quota temporarily exhausted | Wait a minute or upgrade your Gemini API plan |
| Extension icon missing | Icon PNGs not generated | Run `node icons/generate-icons.js` or ignore (cosmetic only) |

---

## Security notes

- Your `GEMINI_API_KEY` lives only in `backend/.env` and is never sent to the browser.
- The `.env` file is listed in `.gitignore` — it will never be committed.
- The backend uses `cors({ origin: "*" })` intentionally — Chrome extensions don't have a fixed origin.
