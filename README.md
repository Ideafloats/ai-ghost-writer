# LinkedIn AI Ghostwriter

A two-part application that reads any LinkedIn post on your screen and generates a **context-aware, human-sounding comment** based on your chosen intention — powered by Google Gemini.

```
chrome-extension/   ← Manifest V3 Chrome extension (sidebar UI)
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
Gemini 2.5 Flash    returns a human-like comment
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
GEMINI_API_KEY=AIza...your_key_here
```

### Step 3 — Start the server

```bash
npm start
```

You should see:

```
LinkedIn AI Ghostwriter backend running on http://localhost:3005
Gemini model : gemini-2.5-flash-preview-04-17
API key set  : yes ✓
```

The server must stay running while you use the Chrome extension.

> **Tip:** Use `npm run dev` instead of `npm start` to auto-restart the server whenever you edit `server.js`.

---

## Part 2 — Chrome Extension Setup

### Step 1 — Generate icons (optional, one-time)

The extension needs three PNG icons (16×16, 48×48, 128×128). You can generate them with the included script:

```bash
cd chrome-extension/icons
npm install canvas        # standalone install, not part of main project
node generate-icons.js
```

> If you skip this step, Chrome will show a blank icon in the toolbar, but **everything works normally**.

### Step 2 — Open Chrome Extensions page

In your Chrome browser address bar, type:

```
chrome://extensions
```

Press **Enter**.

### Step 3 — Enable Developer Mode

In the top-right corner of the Extensions page, toggle the **Developer mode** switch to **ON**.

![Developer mode toggle is in the top-right corner](https://developer.chrome.com/static/docs/extensions/get-started/tutorial/hello-world/image/extensions-page-e0d64d89a6acf_856.png)

### Step 4 — Load the unpacked extension

1. Click the **"Load unpacked"** button that appears on the top-left.
2. In the file picker, navigate to and select the `chrome-extension/` folder (the folder that contains `manifest.json`).
3. Click **"Select Folder"** (Windows/Linux) or **"Open"** (macOS).

The extension will now appear in your list with the name **"LinkedIn AI Ghostwriter"**.

### Step 5 — Verify it loaded correctly

- You should see a card for "LinkedIn AI Ghostwriter" with no errors below it.
- If you see a red error badge, click **"Errors"** to inspect — most common cause is missing icon files (safe to ignore, or run the icon generator in Step 1).

### Step 6 — Pin the extension (recommended)

1. Click the **puzzle-piece icon** (Extensions) in the Chrome toolbar.
2. Find "LinkedIn AI Ghostwriter" and click the **pin icon** next to it.

---

## Using the Extension

1. Make sure the **backend server is running** on port `3005`.
2. Navigate to `https://www.linkedin.com/`.
3. The **AI Ghostwriter sidebar** opens automatically on the right side of the screen.
4. Scroll until a post is visible in the viewport.
5. Type your **intention** in the text area (e.g. _"Agree but add a nuanced counterpoint about remote work burnout"_).
6. Click **"Read Post & Generate"**.
7. The generated comment appears in the output box.
8. Click **"Copy"** and paste it into LinkedIn's comment box.
9. Use **"Reset"** to clear everything and start fresh.

To hide/show the sidebar at any time, click the **"✦ AI Writer"** tab on the right edge of the screen.

---

## Project Structure

```
social-ghost-writer/
├── chrome-extension/
│   ├── manifest.json        Chrome extension configuration (MV3)
│   ├── content.js           Sidebar UI injection + post scraping logic
│   ├── background.js        Service worker — HTTP bridge to backend
│   ├── sidebar.css          LinkedIn-styled sidebar design
│   └── icons/
│       ├── generate-icons.js  One-time icon generator script
│       ├── icon16.png         (generated)
│       ├── icon48.png         (generated)
│       └── icon128.png        (generated)
├── backend/
│   ├── server.js            Express API + Gemini integration
│   ├── package.json
│   ├── .env.example         Template for environment variables
│   └── .env                 Your secrets (gitignored)
└── README.md
```

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Sidebar does not appear | Extension not loaded | Go to `chrome://extensions`, reload the extension |
| "No post found in view" | Post is off-screen | Scroll until the post text is visible, then click Generate |
| "Backend returned 502" | Server not running | Run `npm start` in the `backend/` folder |
| "GEMINI_API_KEY is not set" | Missing `.env` | Create `backend/.env` from `.env.example` |
| Gemini returns empty text | Free quota exhausted | Wait a minute or upgrade your Gemini API plan |
| Extension shows errors after reload | Icon files missing | Run `node icons/generate-icons.js` or ignore the warning |

---

## Reloading after code changes

**Backend:** The server picks up changes automatically with `npm run dev`. For `npm start`, stop and restart manually.

**Extension:** After editing any extension file, go to `chrome://extensions` and click the **reload icon** (circular arrow) on the extension card. Then refresh the LinkedIn tab.

---

## Security notes

- Your `GEMINI_API_KEY` lives only in `backend/.env` and is never sent to the browser.
- The `.env` file is listed in `.gitignore` — it will not be committed.
- The backend uses `cors({ origin: "*" })` intentionally, since Chrome extensions do not have a fixed origin.
