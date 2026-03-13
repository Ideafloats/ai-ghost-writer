/**
 * content.js — LinkedIn AI Ghostwriter
 * Injects a floating sidebar on all linkedin.com pages.
 */

(function () {
  "use strict";

  // Prevent double-injection on SPA navigations
  if (document.getElementById("lgw-sidebar")) return;

  // ─── Build sidebar HTML ─────────────────────────────────────────────────────

  const sidebar = document.createElement("div");
  sidebar.id = "lgw-sidebar";
  sidebar.innerHTML = `
    <div id="lgw-header">
      <div id="lgw-title">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48
            10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/>
        </svg>
        AI Ghostwriter
      </div>
      <button id="lgw-close-btn" title="Close sidebar">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41
            10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19
            17.59 13.41 12z"/>
        </svg>
      </button>
    </div>

    <div id="lgw-body">

      <!-- Intention input -->
      <div>
        <label class="lgw-label" for="lgw-intention-input">Your Intention / Vibe</label>
        <textarea
          id="lgw-intention-input"
          class="lgw-textarea"
          placeholder="e.g. Agree and add a counterpoint about remote work productivity…"
        ></textarea>
      </div>

      <!-- Generate button -->
      <button id="lgw-generate-btn" class="lgw-btn lgw-btn-primary">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M9 3L5 6.99h3V14h2V6.99h3L9 3zm7
            14.01V10h-2v7.01h-3L15 21l4-3.99h-3z"/>
        </svg>
        Read Post &amp; Generate
      </button>

      <!-- Post preview -->
      <div id="lgw-post-preview-wrapper" style="display:none">
        <div id="lgw-post-preview-label">Post detected</div>
        <div id="lgw-post-preview"></div>
      </div>

      <hr class="lgw-divider">

      <!-- Status -->
      <div id="lgw-status"></div>

      <!-- Result output -->
      <div>
        <label class="lgw-label" for="lgw-result-output">Generated Comment</label>
        <textarea
          id="lgw-result-output"
          class="lgw-textarea"
          placeholder="Your AI-crafted comment will appear here…"
          readonly
        ></textarea>
      </div>

      <!-- Action buttons -->
      <div class="lgw-btn-row">
        <button id="lgw-copy-btn" class="lgw-btn lgw-btn-secondary" disabled>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
            <path d="M16 1H4C2.9 1 2 1.9 2 3v14h2V3h12V1zm3
              4H8C6.9 5 6 5.9 6 7v14c0 1.1.9 2 2 2h11c1.1 0
              2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
          </svg>
          Copy
        </button>
        <button id="lgw-reset-btn" class="lgw-btn lgw-btn-ghost">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69
              6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58
              8-8-3.58-8-8-8z"/>
          </svg>
          Reset
        </button>
      </div>

    </div>
  `;

  // ─── Build open-tab trigger ──────────────────────────────────────────────────

  const tab = document.createElement("button");
  tab.id = "lgw-tab";
  tab.title = "Open AI Ghostwriter";
  tab.textContent = "✦ AI Writer";

  document.body.appendChild(sidebar);
  document.body.appendChild(tab);

  // ─── Element refs ────────────────────────────────────────────────────────────

  const closeBtn      = document.getElementById("lgw-close-btn");
  const generateBtn   = document.getElementById("lgw-generate-btn");
  const copyBtn       = document.getElementById("lgw-copy-btn");
  const resetBtn      = document.getElementById("lgw-reset-btn");
  const intentionInput = document.getElementById("lgw-intention-input");
  const resultOutput  = document.getElementById("lgw-result-output");
  const statusEl      = document.getElementById("lgw-status");
  const postPreview   = document.getElementById("lgw-post-preview");
  const postPreviewWrapper = document.getElementById("lgw-post-preview-wrapper");

  // ─── Sidebar open/close ──────────────────────────────────────────────────────

  function openSidebar() {
    sidebar.classList.remove("lgw-hidden");
    tab.classList.add("lgw-tab-shifted");
  }

  function closeSidebar() {
    sidebar.classList.add("lgw-hidden");
    tab.classList.remove("lgw-tab-shifted");
  }

  // Start open
  openSidebar();

  tab.addEventListener("click", openSidebar);
  closeBtn.addEventListener("click", closeSidebar);

  // ─── LinkedIn post scraper ───────────────────────────────────────────────────

  const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "HEAD", "META", "LINK", "SVG", "PATH"]);
  const SIDEBAR_ID = "lgw-sidebar";

  function getText(el) {
    return (el.innerText || el.textContent || "").trim();
  }

  /**
   * True if an element is a reasonable post-text container:
   *  - not too tall (not a full page section)
   *  - not too short (not a button label)
   *  - not part of our own sidebar
   *  - partially visible in the viewport
   */
  function isGoodCandidate(el, rect) {
    if (el.id === SIDEBAR_ID || el.closest("#" + SIDEBAR_ID)) return false;
    if (SKIP_TAGS.has(el.tagName)) return false;
    const vh = window.innerHeight;
    // Vertically overlaps the viewport
    if (rect.bottom < 60 || rect.top > vh - 60) return false;
    // Not a giant wrapper (whole page) or invisible micro-element
    if (rect.height > vh * 0.85 || rect.height < 10) return false;
    return true;
  }

  /**
   * Score how likely a piece of text is the main post body.
   * Higher = better match.
   */
  function scoreText(text) {
    const len = text.length;
    if (len < 60 || len > 8000) return 0;
    // Sweet spot for a LinkedIn post: 100–2000 chars
    const lengthScore = len >= 100 && len <= 2000 ? 30 : 10;
    // Has sentence-like ending characters
    const sentenceScore = /[.!?,]/.test(text) ? 10 : 0;
    // Has newlines (multi-paragraph post)
    const newlineScore = /\n/.test(text) ? 5 : 0;
    // Downgrade nav/menu text (many pipe-separated short tokens)
    const navPenalty = (text.match(/\|/g) || []).length > 5 ? -50 : 0;
    return lengthScore + sentenceScore + newlineScore + navPenalty;
  }

  function scrapeVisiblePost() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // LinkedIn feed is centred; our sidebar occupies the right 340px.
    const usableWidth = vw - 340;

    // ── Strategy 1: elementsFromPoint scan ──────────────────────────────────
    // Probe a 3×3 grid across the centre of the usable viewport area.
    // This works regardless of LinkedIn's CSS class names.
    const probePoints = [];
    for (const xFrac of [0.3, 0.5, 0.7]) {
      for (const yFrac of [0.3, 0.5, 0.7]) {
        probePoints.push([usableWidth * xFrac, vh * yFrac]);
      }
    }

    let bestText = null;
    let bestScore = 0;

    for (const [x, y] of probePoints) {
      const stack = document.elementsFromPoint(x, y);
      for (const el of stack) {
        const rect = el.getBoundingClientRect();
        if (!isGoodCandidate(el, rect)) continue;
        const text = getText(el);
        const score = scoreText(text);
        if (score > bestScore) {
          bestScore = score;
          bestText = text;
        }
        // Once we've gone past a good score, stop climbing this stack
        if (bestScore >= 30) break;
      }
      if (bestScore >= 40) break;
    }

    if (bestText) return bestText;

    // ── Strategy 2: walk all visible elements, pick highest-scoring text ────
    // Fallback if elementsFromPoint found nothing (e.g. on post detail pages).
    const all = document.querySelectorAll(
      "span[dir], p, div[dir], article, section, [role='article']"
    );

    for (const el of all) {
      if (el.closest("#" + SIDEBAR_ID)) continue;
      const rect = el.getBoundingClientRect();
      if (!isGoodCandidate(el, rect)) continue;
      const text = getText(el);
      const score = scoreText(text);
      if (score > bestScore) {
        bestScore = score;
        bestText = text;
      }
    }

    return bestText || null;
  }

  // ─── Status helpers ──────────────────────────────────────────────────────────

  function setStatus(msg, type = "") {
    statusEl.textContent = msg;
    statusEl.className = type ? `lgw-error` : "";
    if (type === "success") statusEl.className = "lgw-success";
    if (type === "error")   statusEl.className = "lgw-error";
  }

  function setLoading(isLoading) {
    if (isLoading) {
      generateBtn.disabled = true;
      generateBtn.innerHTML = `
        <div class="lgw-spinner"></div>
        Generating…
      `;
    } else {
      generateBtn.disabled = false;
      generateBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M9 3L5 6.99h3V14h2V6.99h3L9 3zm7
            14.01V10h-2v7.01h-3L15 21l4-3.99h-3z"/>
        </svg>
        Read Post &amp; Generate
      `;
    }
  }

  // ─── Generate button handler ─────────────────────────────────────────────────

  generateBtn.addEventListener("click", async () => {
    const intention = intentionInput.value.trim();
    if (!intention) {
      setStatus("Please describe your intention / vibe first.", "error");
      intentionInput.focus();
      return;
    }

    const postContent = scrapeVisiblePost();
    if (!postContent) {
      setStatus(
        "No post found in view. Scroll so a post is visible, then try again.",
        "error"
      );
      return;
    }

    // Show post preview
    postPreview.textContent = postContent;
    postPreviewWrapper.style.display = "block";

    setLoading(true);
    setStatus("Sending to AI…");
    resultOutput.value = "";
    copyBtn.disabled = true;

    try {
      // Send to background script to avoid CORS issues
      const response = await chrome.runtime.sendMessage({
        type: "GENERATE_COMMENT",
        payload: { postContent, userIntention: intention },
      });

      if (response.error) {
        throw new Error(response.error);
      }

      resultOutput.value = response.comment;
      copyBtn.disabled = false;
      setStatus("Comment ready!", "success");
    } catch (err) {
      setStatus(`Error: ${err.message}`, "error");
    } finally {
      setLoading(false);
    }
  });

  // ─── Copy button ─────────────────────────────────────────────────────────────

  copyBtn.addEventListener("click", () => {
    const text = resultOutput.value;
    if (!text) return;

    navigator.clipboard.writeText(text).then(() => {
      const original = copyBtn.innerHTML;
      copyBtn.innerHTML = `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
        </svg>
        Copied!
      `;
      setTimeout(() => { copyBtn.innerHTML = original; }, 2000);
    });
  });

  // ─── Reset button ────────────────────────────────────────────────────────────

  resetBtn.addEventListener("click", () => {
    intentionInput.value = "";
    resultOutput.value = "";
    postPreview.textContent = "";
    postPreviewWrapper.style.display = "none";
    copyBtn.disabled = true;
    setStatus("");
    intentionInput.focus();
  });

  // ─── Listen for results pushed from background ───────────────────────────────
  // (Handled above via sendMessage promise — no extra listener needed.)

})();
