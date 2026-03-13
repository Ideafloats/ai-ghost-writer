/**
 * background.js — LinkedIn AI Ghostwriter Service Worker
 *
 * Acts as the HTTP bridge between content.js and the local backend API.
 * Content scripts cannot call localhost directly in MV3 without CORS issues,
 * so all fetch calls are routed through here.
 */

const API_URL = "http://localhost:3005/api/generate-comment";

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type !== "GENERATE_COMMENT") return false;

  // We must return true to indicate we will respond asynchronously.
  handleGenerateComment(message.payload)
    .then((comment) => sendResponse({ comment }))
    .catch((err) => sendResponse({ error: err.message }));

  return true; // keep message channel open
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
