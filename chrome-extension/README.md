# Chrome Extension — LinkedIn AI Ghostwriter

Manifest V3 Chrome extension that injects a floating sidebar on every LinkedIn page, scrapes the visible post, and sends it to the local backend for AI comment generation.

---

## File overview

| File | Purpose |
|---|---|
| `manifest.json` | Extension configuration — permissions, content scripts, service worker |
| `content.js` | Injected into every `linkedin.com` page; builds the sidebar UI and scrapes post text |
| `background.js` | Service worker; acts as HTTP bridge to the backend (avoids content script CORS limits) |
| `sidebar.css` | All sidebar styles, injected alongside `content.js` |
| `icons/generate-icons.js` | One-time helper to generate required PNG icons |

---

## Loading the extension in Chrome

### 1. Enable Developer Mode

Open Chrome and navigate to:

```
chrome://extensions
```

Toggle **Developer mode** on (top-right corner).

### 2. Load unpacked

Click **"Load unpacked"**, then select this `chrome-extension/` folder — the one that contains `manifest.json`.

### 3. Confirm it loaded

The extension card should appear without a red error badge. If icons are missing, see the section below.

### 4. Pin for easy access (optional)

Click the puzzle-piece icon in the Chrome toolbar → pin **"LinkedIn AI Ghostwriter"**.

---

## Generating icons (one-time)

The manifest references `icons/icon16.png`, `icons/icon48.png`, and `icons/icon128.png`. These are not committed — generate them once:

```bash
cd icons
npm install canvas     # local install, only for this script
node generate-icons.js
```

The script draws a blue circle with a white "G" at each required size. You can replace these PNGs with any artwork you like.

> Skipping icon generation is safe — Chrome loads the extension without them and shows a blank toolbar icon.

---

## Architecture

### Why a content script + background worker?

Chrome Manifest V3 content scripts run in the page's context. Calling `http://localhost:3005` directly from a content script triggers a CORS preflight that the local Express server would need to explicitly allow per-origin. Since extensions don't have a stable `Origin` header, the cleanest solution is to route all `fetch` calls through the **background service worker**, which is not subject to CORS restrictions.

```
content.js
  └─ chrome.runtime.sendMessage({ type: "GENERATE_COMMENT", payload })
        │
        ▼
background.js (service worker)
  └─ fetch("http://localhost:3005/api/generate-comment", { method: "POST", ... })
        │
        ▼
  sendResponse({ comment }) ──► content.js displays result
```

### Post scraping

`content.js` tries a prioritized list of CSS selectors known to contain LinkedIn post text:

```
.feed-shared-update-v2__description-wrapper .update-components-text
.update-components-text
.feed-shared-text-view span[dir]
.feed-shared-update-v2__description
[data-test-id='main-feed-activity-card'] .update-components-text
.occludable-update .update-components-text
.feed-shared-article__description
.share-article__description
```

For each selector, it filters to elements that are **currently visible in the viewport** (using `getBoundingClientRect`). This ensures the comment is generated for the post the user is actually looking at, not a hidden one above or below.

> LinkedIn frequently updates its DOM. If scraping stops working, inspect the post element in DevTools and add the new selector to the `POST_SELECTORS` array in `content.js`.

### Sidebar injection

The sidebar is built as a `<div>` injected directly into `document.body`. A CSS slide-in transition handles show/hide. A tab trigger (`#lgw-tab`) on the right edge lets the user re-open the sidebar after closing it. Double-injection is prevented by checking for `#lgw-sidebar` before building.

---

## Reloading after changes

Every time you edit an extension file, you must reload the extension:

1. Go to `chrome://extensions`.
2. Click the **circular reload icon** on the "LinkedIn AI Ghostwriter" card.
3. Refresh your open LinkedIn tab.

---

## Permissions explained

| Permission | Reason |
|---|---|
| `scripting` | Required to inject `content.js` and `sidebar.css` |
| `activeTab` | Allows the extension to interact with the current tab |
| `host_permissions: https://www.linkedin.com/*` | Limits content script injection to LinkedIn only |
| `host_permissions: http://localhost:3005/*` | Allows the background worker to call the local API |

---

## Common issues

**Sidebar does not appear on LinkedIn**
- Confirm the extension card shows no errors at `chrome://extensions`.
- Hard-reload the LinkedIn tab (`Cmd+Shift+R` / `Ctrl+Shift+R`) after loading the extension.

**"No post found in view" message**
- Scroll so the full post text is within the visible browser window, then click Generate again.
- If LinkedIn updated its DOM, open DevTools, inspect the post text element, copy the class name, and add it to `POST_SELECTORS` in `content.js`.

**Comment generates but Copy doesn't work**
- The Clipboard API requires a secure context. LinkedIn uses HTTPS so this should always work. If it fails, the text in the output box can be manually selected and copied.
