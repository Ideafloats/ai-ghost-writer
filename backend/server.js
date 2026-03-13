/**
 * server.js — LinkedIn AI Ghostwriter Backend
 *
 * Express API that proxies requests to the Gemini API with:
 *  - Prompt engineering for human-sounding LinkedIn comments
 *  - Exponential backoff retry on rate-limit / transient errors
 */

require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3005;

// ─── Middleware ────────────────────────────────────────────────────────────────

app.use(cors({ origin: "*" })); // Chrome extensions don't have a predictable origin
app.use(express.json());

// ─── Gemini config ─────────────────────────────────────────────────────────────

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL   = "gemini-2.5-flash-preview-04-17"; // latest stable flash model
const GEMINI_URL     = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

const MAX_RETRIES     = 5;
const BASE_DELAY_MS   = 500; // first retry waits ~500 ms
const RETRYABLE_CODES = new Set([429, 500, 502, 503, 504]);

// ─── Prompt builder ────────────────────────────────────────────────────────────

function buildPrompt(postContent, userIntention) {
  const systemInstruction = `You are an expert LinkedIn ghostwriter known for writing comments that feel authentically human — not corporate, not sycophantic, not generic.

STRICT RULES you must follow every single time:
1. NEVER open with "Great post", "Love this", "I agree", "Thanks for sharing", or any empty filler phrase.
2. You MUST reference at least one specific, concrete detail from the post (a stat, a name, a phrase, an idea) so the author knows you actually read it.
3. Keep the comment to 2–4 sentences maximum. No more.
4. Tone: conversational peer — knowledgeable but unpretentious. Write as a thoughtful professional talking to a colleague, not as a fan writing to an influencer.
5. Output ONLY the final comment text. No markdown formatting, no bullet points, no preamble like "Here is your comment:", no trailing explanation.`;

  const userPrompt = `POST CONTENT:
"""
${postContent.slice(0, 3000)}
"""

USER'S INTENTION / VIBE:
"${userIntention}"

Write the LinkedIn comment now.`;

  return { systemInstruction, userPrompt };
}

// ─── Gemini fetch with exponential backoff ─────────────────────────────────────

async function callGeminiWithRetry(postContent, userIntention) {
  const { systemInstruction, userPrompt } = buildPrompt(postContent, userIntention);

  const requestBody = {
    system_instruction: {
      parts: [{ text: systemInstruction }],
    },
    contents: [
      {
        role: "user",
        parts: [{ text: userPrompt }],
      },
    ],
    generationConfig: {
      temperature: 0.85,
      maxOutputTokens: 256,
      topP: 0.95,
    },
  };

  let lastError;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    if (attempt > 0) {
      // Exponential backoff: 500ms, 1s, 2s, 4s, 8s (+jitter)
      const jitter = Math.random() * 200;
      const delay  = BASE_DELAY_MS * Math.pow(2, attempt - 1) + jitter;
      console.log(`[Gemini] Retry ${attempt}/${MAX_RETRIES} after ${Math.round(delay)}ms…`);
      await sleep(delay);
    }

    let response;
    try {
      response = await fetch(GEMINI_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });
    } catch (networkErr) {
      // Network-level error (DNS, connection refused, etc.) — always retry
      lastError = new Error(`Network error calling Gemini: ${networkErr.message}`);
      console.error(`[Gemini] Attempt ${attempt} network error:`, networkErr.message);
      continue;
    }

    if (response.ok) {
      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (!text) {
        throw new Error("Gemini returned an empty response. Check your API key and model name.");
      }
      return text;
    }

    // HTTP error
    const errorBody = await response.text();
    lastError = new Error(
      `Gemini API error ${response.status}: ${errorBody.slice(0, 300)}`
    );
    console.error(`[Gemini] Attempt ${attempt} HTTP ${response.status}:`, errorBody.slice(0, 200));

    if (!RETRYABLE_CODES.has(response.status)) {
      // 400, 401, 403 etc. — no point retrying
      throw lastError;
    }
  }

  throw lastError || new Error("Gemini API failed after maximum retries.");
}

// ─── Route ─────────────────────────────────────────────────────────────────────

app.post("/api/generate-comment", async (req, res) => {
  const { postContent, userIntention } = req.body;

  if (!postContent || typeof postContent !== "string" || postContent.trim().length < 10) {
    return res.status(400).json({ error: "postContent is required and must be meaningful text." });
  }

  if (!userIntention || typeof userIntention !== "string" || userIntention.trim().length < 3) {
    return res.status(400).json({ error: "userIntention is required." });
  }

  if (!GEMINI_API_KEY) {
    return res.status(500).json({ error: "GEMINI_API_KEY is not set in the server environment." });
  }

  try {
    console.log(`[Request] Generating comment | intention: "${userIntention.slice(0, 60)}"`);
    const comment = await callGeminiWithRetry(postContent.trim(), userIntention.trim());
    console.log(`[Request] Done | comment length: ${comment.length}`);
    return res.json({ comment });
  } catch (err) {
    console.error("[Request] Failed:", err.message);
    return res.status(502).json({ error: err.message });
  }
});

// ─── Health check ──────────────────────────────────────────────────────────────

app.get("/health", (_req, res) => res.json({ status: "ok" }));

// ─── Start ─────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`\n LinkedIn AI Ghostwriter backend running on http://localhost:${PORT}`);
  console.log(` Gemini model : ${GEMINI_MODEL}`);
  console.log(` API key set  : ${GEMINI_API_KEY ? "yes ✓" : "NO — set GEMINI_API_KEY in .env"}\n`);
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
