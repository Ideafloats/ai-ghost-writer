/**
 * background.js — LinkedIn AI Ghostwriter Service Worker
 *
 * Acts as the HTTP bridge between content.js and the local backend API.
 * Content scripts cannot call localhost directly in MV3 without CORS issues,
 * so all fetch calls are routed through here.
 */

const API_URL    = "http://localhost:3005/api/generate-comment";
const POST_URL   = "http://localhost:3005/api/generate-post";
const REFINE_URL = "http://localhost:3005/api/refine-post";

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "GENERATE_COMMENT") {
    handleGenerateComment(message.payload)
      .then((comment) => sendResponse({ comment }))
      .catch((err) => sendResponse({ error: err.message }));
    return true;
  }

  if (message.type === "GENERATE_POST") {
    handleGeneratePost(message.payload)
      .then((post) => sendResponse({ post }))
      .catch((err) => sendResponse({ error: err.message }));
    return true;
  }

  if (message.type === "REFINE_POST") {
    handleRefinePost(message.payload)
      .then((post) => sendResponse({ post }))
      .catch((err) => sendResponse({ error: err.message }));
    return true;
  }

  return false;
});

/**
 * Calls the local backend API and returns the generated comment string.
 * @param {{ postContent: string, userIntention: string }} payload
 * @returns {Promise<string>}
 */
async function handleGenerateComment({ postContent, userIntention }) {
  if (!postContent || !userIntention) {
    throw new Error("Both postContent and userIntention are required.");
  }

  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ postContent, userIntention }),
  });

  if (!response.ok) {
    let detail = "";
    try {
      const body = await response.json();
      detail = body.error || body.message || "";
    } catch {
      // ignore parse error
    }
    throw new Error(
      `Backend returned ${response.status}${detail ? ": " + detail : ""}. Is the server running on port 3000?`
    );
  }

  const data = await response.json();
  if (!data.comment) {
    throw new Error("Backend returned an empty comment.");
  }

  return data.comment;
}

/**
 * Calls /api/generate-post and returns the generated post string.
 * @param {{ userPrompt: string, preferences?: object }} payload
 * @returns {Promise<string>}
 */
async function handleGeneratePost({ userPrompt, preferences }) {
  if (!userPrompt) throw new Error("userPrompt is required.");

  const response = await fetch(POST_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userPrompt, preferences }),
  });

  if (!response.ok) {
    let detail = "";
    try { const body = await response.json(); detail = body.error || ""; } catch {}
    throw new Error(`Backend returned ${response.status}${detail ? ": " + detail : ""}. Is the server running?`);
  }

  const data = await response.json();
  if (!data.post) throw new Error("Backend returned an empty post.");
  return data.post;
}

/**
 * Calls /api/refine-post and returns the refined post string.
 * @param {{ originalPost: string, feedback: string, userPrompt: string, preferences?: object }} payload
 * @returns {Promise<string>}
 */
async function handleRefinePost({ originalPost, feedback, userPrompt, preferences }) {
  if (!originalPost || !feedback || !userPrompt) {
    throw new Error("originalPost, feedback, and userPrompt are required.");
  }

  const response = await fetch(REFINE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ originalPost, feedback, userPrompt, preferences }),
  });

  if (!response.ok) {
    let detail = "";
    try { const body = await response.json(); detail = body.error || ""; } catch {}
    throw new Error(`Backend returned ${response.status}${detail ? ": " + detail : ""}. Is the server running?`);
  }

  const data = await response.json();
  if (!data.post) throw new Error("Backend returned an empty post.");
  return data.post;
}
