# Chrome Extension — LinkedIn AI Ghostwriter

Manifest V3 Chrome extension that injects a floating sidebar on every LinkedIn page, scrapes the visible post, and sends it to the local backend for AI comment generation.

---

## How it works

```
LinkedIn page loads
        │
        ▼
content.js injects sidebar HTML + CSS into the DOM
        │
        │  User types intention → clicks "Read Post & Generate"
        ▼
scrapeVisiblePost()   — scans elements visible in the viewport
                        using elementsFromPoint (no fragile CSS class names)
        │
        │  chrome.runtime.sendMessage({ type: "GENERATE_COMMENT", payload })
        ▼
background.js         — service worker makes the HTTP request
                        (content scripts can't call localhost without CORS issues)
        │
        │  POST http://localhost:3005/api/generate-comment
        ▼
backend/server.js     — Gemini API call with retry logic
        │
        ▼
Sidebar displays the comment → user clicks Copy → pastes into LinkedIn
```

---

## File breakdown

| File | Purpose |
|---|---|
| `manifest.json` | Extension configuration — permissions, content script rules, service worker |
| `content.js` | Injected into every `linkedin.com` page. Builds the sidebar DOM, scrapes post text, sends messages to background |
| `background.js` | Service worker. Receives messages from `content.js` and makes `fetch` calls to the backend |
| `sidebar.css` | All sidebar styling — injected alongside `content.js` |
| `icons/` | PNG icons required by Chrome (16×16, 48×48, 128×128) |

---

## Installation (step by step)

> The backend server must be running before the extension can generate comments.
> See [backend/README.md](../backend/README.md) to start it first.

### Step 1 — Generate extension icons (one-time, optional)

Chrome requires PNG icons to display the extension in the toolbar. A generator script is included.

```bash
cd chrome-extension/icons
npm install canvas       # standalone install, only needed here
node generate-icons.js
```

Three files will be created: `icon16.png`, `icon48.png`, `icon128.png`.

> If you skip this step, Chrome will show a blank/missing icon in the toolbar but **the extension works normally**.

### Step 2 — Open the Chrome Extensions page

Type the following into your Chrome address bar and press **Enter**:

```
chrome://extensions
```

### Step 3 — Enable Developer Mode

Look at the **top-right corner** of the Extensions page. You will see a toggle labelled **"Developer mode"**. Click it to turn it **ON**.

Once enabled, three new buttons appear in the top-left: "Load unpacked", "Pack extension", and "Update".

### Step 4 — Load the unpacked extension

1. Click **"Load unpacked"**.
2. A file-picker dialog opens.
3. Navigate to your project folder and select the **`chrome-extension/`** folder — the one that directly contains `manifest.json`.
4. Click **"Select Folder"** (Windows / Linux) or **"Open"** (macOS).

The extension is now installed. You should see a card for **"LinkedIn AI Ghostwriter"** in the list.

### Step 5 — Check for errors

- If the card shows no red error badge, you are good to go.
- If there is a red **"Errors"** button, click it. The most common cause is missing icon files — run the generator in Step 1 or ignore it (icons are cosmetic only).

### Step 6 — Pin the extension (recommended)

1. Click the **puzzle-piece icon** in the Chrome toolbar (top-right, next to the address bar).
2. Find **"LinkedIn AI Ghostwriter"** in the dropdown.
3. Click the **pin icon** next to it so it stays visible in the toolbar.

---

## Using the extension

1. Make sure the **backend server is running** on port `3005` (see [backend/README.md](../backend/README.md)).
2. Go to `https://www.linkedin.com/feed/` or any LinkedIn page.
3. The **AI Ghostwriter sidebar** slides in from the right automatically.
4. Scroll the page until a post is clearly visible in the viewport.
5. Type your **intention** in the text box.

   Examples:
   - _"Agree and add a counterpoint about remote work burnout"_
   - _"Ask a curious follow-up question about the hiring process they described"_
   - _"Share a similar experience from my own career"_

6. Click **"Read Post & Generate"**.
7. The blue chip at the top of the sidebar shows the post text that was detected.
8. The generated comment appears in the output box below.
9. Click **"Copy"** to copy it to your clipboard.
10. Paste it directly into LinkedIn's comment input.
11. Click **"Reset"** to clear the form and start fresh for the next post.

To **hide** the sidebar, click the **✕** button in the sidebar header.
To **show** it again, click the **"✦ AI Writer"** tab on the right edge of the screen.

---

## Post detection — how scraping works

The scraper uses two strategies in order:

**Strategy 1 — `elementsFromPoint` grid scan**

Probes a 3×3 grid of points across the visible viewport (avoiding the 340 px sidebar on the right). For each probe point, it walks the element stack and scores each element based on text length, punctuation, and structure. This approach is resilient to LinkedIn's frequent CSS class name changes.

**Strategy 2 — DOM attribute scan (fallback)**

If the grid scan returns nothing (e.g. on a post detail page with unusual layout), it queries all `span[dir]`, `p`, `div[dir]`, `article`, `section`, and `[role='article']` elements and applies the same scoring to find the best candidate.

---

## Reloading after code changes

After editing any extension file, you must reload it in Chrome:

1. Go to `chrome://extensions`.
2. Find the **"LinkedIn AI Ghostwriter"** card.
3. Click the **circular arrow (reload) icon** in the bottom-right of the card.
4. Refresh any open LinkedIn tabs.

---

## Permissions explained

| Permission | Why it is needed |
|---|---|
| `scripting` | Allows injecting `content.js` and `sidebar.css` into LinkedIn pages |
| `activeTab` | Lets the extension interact with the currently active tab |
| `host_permissions: linkedin.com` | Grants access to read and modify LinkedIn pages |
| `host_permissions: localhost:3005` | Allows the background service worker to call the local backend API |

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| Sidebar does not appear on LinkedIn | Go to `chrome://extensions`, reload the extension, then refresh the LinkedIn tab |
| "No post found in view" | Scroll until the post body text is visible in the centre of the screen, then click Generate |
| "Backend returned 502" or connection error | The backend server is not running — run `npm start` in the `backend/` folder |
| Comment generates but is generic / ignores the post | Rare Gemini issue — try again; the prompt explicitly bans filler phrases |
| Extension disappears after Chrome update | Chrome sometimes disables extensions after major updates — go to `chrome://extensions` and re-enable it |
| Changes to code have no effect | You must reload the extension at `chrome://extensions` after every code change |
