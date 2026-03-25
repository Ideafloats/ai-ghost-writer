# LinkedIn AI Ghostwriter

> A free, open-source Chrome extension that helps you write better LinkedIn comments and posts — powered by Google's Gemini AI.

No subscriptions. No SaaS. Runs entirely on your own computer using your own free Gemini API key.

---

## What is this?

**LinkedIn AI Ghostwriter** is a browser tool that lives as a sidebar on LinkedIn. It has two features:

**1. Comment Generator**
Scroll to any post on LinkedIn, describe the angle you want to take, and the tool reads the post and writes a comment that sounds like *you* — not a bot. It never starts with "Great post!" or hollow praise. It references actual details from the post.

**2. Post Generator**
Describe your idea — topic, tone, audience — and the tool first researches what kind of content is actually working in that space, then writes a post using those insights. After reading the result, you can give feedback ("make it sharper", "add a real example") and it refines the post without starting over.

---

## Who is this for?

- **Founders and operators** who want to stay visible on LinkedIn without spending an hour writing each post
- **Job seekers** who want to engage meaningfully with people in their target industry
- **Consultants and freelancers** who use LinkedIn to build authority and attract clients
- **Anyone** who finds LinkedIn writing awkward or time-consuming but understands its value

---

## Use Cases

| Situation | How it helps |
|---|---|
| You want to comment on a potential client's post | Reads the post, writes a thoughtful reply that references their actual point |
| You have an idea for a post but don't know how to write it | Researches what's working in your space, writes a post in your voice |
| You wrote a post but it feels flat | Give feedback and it rewrites the weak parts while keeping what's good |
| You want to engage consistently but don't have time | Generate 5 comments in the time it would take to write 1 |
| You're building a personal brand but hate "LinkedIn speak" | The tool is trained to avoid corporate buzzwords and generic phrasing |

---

## Features at a Glance

- **Comment tab** — reads any visible LinkedIn post and generates a comment based on your intention
- **Post tab** — two-phase AI pipeline: research → generate → refine
- **Feedback loop** — tell the tool what you don't like, it fixes it without starting over
- **Preference memory** — remembers your last tone and prompt across sessions
- **No data sent to third parties** — your posts and prompts go only to Google Gemini via your own API key
- **Free to run** — Gemini has a generous free tier; the tool itself costs nothing

---

## How It Works (Plain English)

```
You open LinkedIn
       ↓
The AI Ghostwriter sidebar appears on the right side of the page
       ↓
TAB 1 — COMMENT GENERATOR
  You type your intention → tool reads the post on screen → Gemini writes the comment
       ↓
TAB 2 — POST GENERATOR
  You describe your idea → Gemini researches what content works in that space
                         → Gemini writes a post using those insights
  Don't like it? → Type feedback → Gemini refines it
       ↓
Click Copy → Paste into LinkedIn
```

The extension never reads your messages, profile, or any other LinkedIn data — only the post currently visible on screen when you click "Generate".

---

## Before You Start — What You Need

You need three things. All are free.

### 1. Google Chrome browser
Download at [google.com/chrome](https://www.google.com/chrome/) if you don't already have it.

### 2. Node.js (a tool for running the backend)
Download the **LTS version** at [nodejs.org](https://nodejs.org/).

> **What is Node.js?** It's a program that lets you run the small server that sits between the extension and the AI. You install it once and never need to think about it again.

To verify it installed correctly, open a terminal and type:
```bash
node --version
```
You should see something like `v20.x.x`. Any version ≥ 18 works.

### 3. A free Gemini API key
1. Go to [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Copy the key — it looks like `AIzaSyABC123...`
5. Keep it handy for the setup steps below

> **Is it really free?** Yes. Google's free tier is generous enough for personal use. You won't need a credit card.

---

## Setup Guide

### Step 1 — Download the project

**Option A — Using Git** (if you have it installed):
```bash
git clone https://github.com/your-username/social-ghost-writer.git
cd social-ghost-writer
```

**Option B — Download as ZIP**:
1. Click the green **"Code"** button at the top of this page
2. Click **"Download ZIP"**
3. Unzip the folder somewhere you'll remember (e.g. your Desktop)
4. Open a terminal and navigate to that folder

---

### Step 2 — Set up the backend server

The backend is a small local server that handles the AI calls. It keeps your API key secure on your own machine.

**Open a terminal in the `backend/` folder:**

```bash
cd backend
```

**Install the required packages:**

```bash
npm install
```

This downloads a few small libraries. It takes about 30 seconds. You'll see a progress bar.

**Create your environment file:**

```bash
cp .env.example .env
```

This creates a file called `.env` in the backend folder. Open it with any text editor (Notepad, TextEdit, VS Code — anything works) and replace the placeholder with your Gemini API key:

```
GEMINI_API_KEY=AIzaSyABC123...paste_your_key_here
```

Save the file.

**Start the server:**

```bash
npm start
```

You should see this output:

```
[...] [INFO ] [Server] Running on http://localhost:3005
[...] [INFO ] [Server] Gemini model : gemini-3.1-flash-lite-preview
[...] [INFO ] [Server] API key      : set ✓
[...] [INFO ] [Server] Environment  : development
```

If `API key: set ✓` appears, you're good. **Leave this terminal window open** — the server needs to keep running while you use the extension.

> **Tip:** Use `npm run dev` instead of `npm start` if you're making code changes — it restarts automatically when files change.

---

### Step 3 — Load the Chrome extension

**Open the Chrome Extensions page:**

Type this in your Chrome address bar and press Enter:
```
chrome://extensions
```

**Turn on Developer Mode:**

In the top-right corner of the page, toggle the **"Developer mode"** switch to ON.

You'll see three new buttons appear in the top-left: "Load unpacked", "Pack extension", "Update".

**Load the extension:**

1. Click **"Load unpacked"**
2. A file picker opens — navigate to your project folder
3. Select the **`chrome-extension`** folder (the one that contains `manifest.json`)
4. Click **"Select Folder"** (Windows/Linux) or **"Open"** (macOS)

The card **"LinkedIn AI Ghostwriter"** should now appear in your extensions list with no error badge.

**Pin it for easy access (optional but recommended):**

1. Click the puzzle-piece icon 🧩 in the Chrome toolbar
2. Find "LinkedIn AI Ghostwriter" in the list
3. Click the pin icon next to it

---

### Step 4 — Test it

1. Make sure the backend server is still running (Step 2 terminal is open)
2. Go to [linkedin.com](https://www.linkedin.com)
3. The AI Ghostwriter sidebar should open automatically on the right side of the page
4. You're ready to use it

---

## Using the Extension

### Comment Tab

Use this when you want to reply to someone's post.

1. Scroll to a LinkedIn post you want to comment on
2. Make sure the post is visible on screen (not scrolled past)
3. In the sidebar, click the **"Comment"** tab
4. Type your intention in the text box

   Some examples:
   - *"Agree and add a counterpoint about burnout in remote teams"*
   - *"Ask a follow-up question about how they handled the transition"*
   - *"Share a similar experience from when I was at a startup"*
   - *"Respectfully push back on the stat they cited"*

5. Click **"Read Post & Generate"**
6. The tool detects the post text (shown in the blue preview chip) and generates your comment
7. Review it, edit if you want, then click **"Copy"**
8. Paste it into LinkedIn's comment box

Click **"Reset"** to clear and start fresh for the next post.

---

### Post Tab

Use this when you want to publish your own content.

1. In the sidebar, click the **"Post"** tab
2. Describe your post idea in the text box — be as specific or vague as you want

   Some examples:
   - *"Write about how AI is changing SaaS sales, make it storytelling style, short and punchy"*
   - *"Share a contrarian take on hustle culture, founder voice, data-backed"*
   - *"Write about lessons learned from firing my first client, honest tone, medium length"*
   - *"Post about why most LinkedIn advice is wrong, slightly edgy, professional"*

3. Click **"Generate Post"**
4. The tool runs in two phases:
   - **Step 1** — researches what's trending and what kind of posts get engagement in your space
   - **Step 2** — uses those insights to write your post
5. The generated post appears below

**If you want to refine it:**
- Type your feedback in the "Refine This Post" box that appears after generation
  - *"Too generic, make it more specific"*
  - *"The hook is weak, rewrite the first two lines"*
  - *"Add a concrete example or stat"*
  - *"Shorter, cut the fluff"*
- Click **"Refine"** — it rewrites only what needs to change

6. When you're happy with it, click **"Copy"** and paste into LinkedIn

---

## Hiding and Showing the Sidebar

- **Hide:** Click **✕** in the sidebar header
- **Show:** Click the **"✦ AI Writer"** tab on the right edge of your screen

---

## Project Structure

```
social-ghost-writer/
│
├── chrome-extension/               Chrome extension (runs in your browser)
│   ├── manifest.json               Extension configuration
│   ├── content.js                  Sidebar UI + LinkedIn post detection
│   ├── background.js               Bridges the extension to the backend server
│   ├── sidebar.css                 Sidebar styling
│   └── icons/                      Extension icons
│
├── backend/                        Local server (runs on your computer)
│   ├── server.js                   Entry point — starts the server
│   ├── src/
│   │   ├── config/                 Environment variables and constants
│   │   ├── controllers/            Handle incoming requests from the extension
│   │   ├── services/               Business logic (comment + post generation)
│   │   ├── prompts/                AI prompt templates
│   │   ├── routes/                 API endpoint definitions
│   │   ├── middlewares/            Error handling, request logging
│   │   ├── utils/                  Shared helpers (logger, sleep)
│   │   └── app.js                  Express app setup
│   ├── logs/                       Application logs (not committed to git)
│   ├── .env                        Your API key (never committed)
│   └── .env.example                Template for .env
│
└── README.md                       This file
```

---

## After Making Code Changes

**Backend changes:**
- If you used `npm run dev`, changes apply automatically
- If you used `npm start`, press `Ctrl+C` to stop, then run `npm start` again

**Extension changes:**
1. Go to `chrome://extensions`
2. Click the **reload icon** (circular arrow) on the LinkedIn AI Ghostwriter card
3. Refresh your LinkedIn tab

---

## Troubleshooting

**The sidebar doesn't appear on LinkedIn**
- Make sure the extension is enabled on the `chrome://extensions` page
- Try reloading the extension (reload icon on the extension card)
- Refresh the LinkedIn page

**"No post found in view"**
- Scroll so the post body is clearly visible in the middle of your screen (not just the headline)
- The tool detects the text currently in your viewport

**"Backend returned 502" or "Is the server running?"**
- Your backend server isn't running — open a terminal, go to the `backend/` folder, and run `npm start`
- Make sure you're using port 3005 (default) — if you changed it, update `API_URL` in `chrome-extension/background.js`

**"GEMINI_API_KEY is not set"**
- The `.env` file is missing or the key wasn't saved correctly
- Double-check that `backend/.env` exists and contains `GEMINI_API_KEY=your_key`

**Gemini returns empty or garbled output**
- Your free-tier quota may be temporarily exhausted — wait a minute and try again
- Check that your API key is correct at [aistudio.google.com](https://aistudio.google.com)

**Extension icon is missing (blank toolbar)**
- This is cosmetic only — everything works normally
- To fix it: run `node generate-icons.js` inside `chrome-extension/icons/` (requires `npm install canvas` first)

---

## Security & Privacy

- Your `GEMINI_API_KEY` is stored only in `backend/.env` on your computer — it is never sent to any third party and never committed to git
- The extension only reads the post text that is currently visible on your screen — it does not access your LinkedIn profile, messages, connections, or any other data
- No user data is logged or stored anywhere — each request is stateless
- The backend runs locally on your machine — nothing is sent to any external server except Google's Gemini API (with your own key)

---

## Contributing

Contributions are welcome. If you find a bug, have a feature idea, or want to improve the prompts — open an issue or a pull request.

**To contribute:**

1. Fork the repository
2. Create a branch: `git checkout -b feature/your-feature-name`
3. Make your changes
4. Run the linter: `cd backend && npm run lint`
5. Open a pull request with a clear description of what you changed and why

**Good first contributions:**
- Improve the AI prompts in `backend/src/prompts/`
- Add support for more LinkedIn post types (articles, polls)
- Improve the post scraping logic in `chrome-extension/content.js`
- Add Firefox extension support (`manifest.json` changes)
- Write tests for the backend services

**Please avoid:**
- Changing the overall architecture without opening an issue first
- Adding new npm dependencies without discussion
- Committing `.env` files or API keys

---

## Roadmap

Things that would make this better (contributions welcome):

- [ ] Multi-platform support (Twitter/X, Substack, newsletters)
- [ ] Tone fingerprinting — learn your writing style over time
- [ ] Post history in the sidebar (last 5 generated posts)
- [ ] Scheduled post drafting
- [ ] Real-time trend data via search API integration
- [ ] Firefox extension support

---

## License

MIT — free to use, modify, and distribute. See `LICENSE` for details.

---

## Questions?

Open an issue on GitHub and describe what you're trying to do or what's going wrong. Include:
- Your operating system (Windows / macOS / Linux)
- Your Node.js version (`node --version`)
- The exact error message you see
- What you expected to happen vs. what actually happened
