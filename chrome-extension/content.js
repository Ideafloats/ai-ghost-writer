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

  /**
   * Returns true if the element's vertical band overlaps the visible viewport.
   * We ignore horizontal bounds intentionally — the sidebar covers 340px on the
   * right but LinkedIn's feed is centred, so posts are never clipped there.
   */
  function isInViewport(el) {
    const rect = el.getBoundingClientRect();
    return rect.bottom > 80 && rect.top < window.innerHeight - 80;
  }

  /**
   * Extract the best plain-text value from an element.
   * Prefers innerText (rendered), falls back to textContent.
   */
  function getText(el) {
    return (el.innerText || el.textContent || "").trim();
  }

  // ── Pass 1: specific text-wrapper selectors (most precise) ──────────────────
  // LinkedIn rewrites class names regularly; we cast a wide net across known
  // naming patterns from 2023 → 2025.
  const TEXT_SELECTORS = [
    // Current feed (2024–2025)
    ".update-components-text span[dir]",
    ".update-components-text",
    // Older feed wrappers
    ".feed-shared-update-v2__description-wrapper .update-components-text",
    ".feed-shared-update-v2__description",
    // Text components
    ".feed-shared-text span[dir]",
    ".feed-shared-text-view span[dir]",
    ".feed-shared-text",
    // Article / re-share
    ".feed-shared-article__description",
    ".share-article__description",
    // Generic break-words spans LinkedIn uses for post body
    "span.break-words span[dir]",
    "span.break-words",
  ];

  // ── Pass 2: post-container selectors (structural fallback) ──────────────────
  // Find the visible post card first, then pull all text from inside it.
  const CONTAINER_SELECTORS = [
    ".feed-shared-update-v2",
    ".occludable-update",
    "[data-urn*='activity']",
    "article",
    "[data-finite-scroll-hot-spot]",
    ".main-feed-activity-card",
  ];

  function scrapeVisiblePost() {
    // ── Pass 1: direct text selectors ──────────────────────────────────────
    for (const selector of TEXT_SELECTORS) {
      const candidates = document.querySelectorAll(selector);
      for (const el of candidates) {
        if (!isInViewport(el)) continue;
        const text = getText(el);
        if (text.length > 30) return text;
      }
    }

    // ── Pass 2: container → inner text extraction ───────────────────────────
    for (const selector of CONTAINER_SELECTORS) {
      const containers = document.querySelectorAll(selector);
      for (const container of containers) {
        if (!isInViewport(container)) continue;

        // Try known text sub-selectors within this container
        for (const inner of [
          "[dir]", "span[dir]", "p", ".break-words", ".text-body-medium",
        ]) {
          const inner_el = container.querySelector(inner);
          if (inner_el) {
            const text = getText(inner_el);
            if (text.length > 30) return text;
          }
        }

        // Last resort: dump the whole container's text
        const text = getText(container);
        if (text.length > 60) return text;
      }
    }

    // ── Pass 3: broadest possible — any visible span[dir] with real text ────
    for (const el of document.querySelectorAll("span[dir], p[dir]")) {
      if (!isInViewport(el)) continue;
      const text = getText(el);
      if (text.length > 80) return text;
    }

    return null;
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
