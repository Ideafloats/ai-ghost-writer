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

      <!-- Tab navigation -->
      <div id="lgw-tab-nav">
        <button id="lgw-tab-comment-btn" class="lgw-tab-btn lgw-tab-active" title="Comment Generator">Comment</button>
        <button id="lgw-tab-post-btn" class="lgw-tab-btn" title="Post Generator">Post</button>
      </div>

      <!-- ── Comment panel (existing) ─────────────────────────────────── -->
      <div id="lgw-panel-comment">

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

      <!-- ── Post panel (new) ──────────────────────────────────────────── -->
      <div id="lgw-panel-post" class="lgw-hidden-panel">

        <!-- Prompt input -->
        <div>
          <label class="lgw-label" for="lgw-post-prompt-input">Describe Your Post</label>
          <textarea
            id="lgw-post-prompt-input"
            class="lgw-textarea"
            placeholder="e.g. Write about how AI is changing SaaS growth, storytelling style, short and insightful…"
          ></textarea>
        </div>

        <!-- Generate button -->
        <button id="lgw-post-generate-btn" class="lgw-btn lgw-btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
          Generate Post
        </button>

        <!-- Progress indicator -->
        <div id="lgw-post-progress" style="display:none">
          <div class="lgw-post-spinner"></div>
          <span id="lgw-post-progress-text">Step 1/2: Researching trends…</span>
        </div>

        <!-- Status -->
        <div id="lgw-post-status"></div>

        <!-- Output wrapper — hidden until first generation -->
        <div id="lgw-post-output-wrapper" style="display:none">

          <div>
            <label class="lgw-label" for="lgw-post-result-output">Generated Post</label>
            <textarea
              id="lgw-post-result-output"
              class="lgw-textarea"
              placeholder="Your LinkedIn post will appear here…"
              readonly
            ></textarea>
          </div>

          <!-- Feedback / refine area -->
          <div id="lgw-post-feedback-area" style="display:none">
            <label class="lgw-label" for="lgw-post-feedback-input">Refine This Post</label>
            <textarea
              id="lgw-post-feedback-input"
              class="lgw-textarea"
              placeholder="e.g. Make it sharper, add a real example, too generic…"
            ></textarea>
            <button id="lgw-post-refine-btn" class="lgw-btn lgw-btn-primary" style="margin-top:8px">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/>
              </svg>
              Refine
            </button>
          </div>

          <!-- Action buttons -->
          <div class="lgw-btn-row">
            <button id="lgw-post-copy-btn" class="lgw-btn lgw-btn-secondary" disabled>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                <path d="M16 1H4C2.9 1 2 1.9 2 3v14h2V3h12V1zm3
                  4H8C6.9 5 6 5.9 6 7v14c0 1.1.9 2 2 2h11c1.1 0
                  2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
              </svg>
              Copy
            </button>
            <button id="lgw-post-reset-btn" class="lgw-btn lgw-btn-ghost">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69
                  6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58
                  8-8-3.58-8-8-8z"/>
              </svg>
              Reset
            </button>
          </div>

        </div>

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

  // Tab elements
  const tabCommentBtn   = document.getElementById("lgw-tab-comment-btn");
  const tabPostBtn      = document.getElementById("lgw-tab-post-btn");
  const panelComment    = document.getElementById("lgw-panel-comment");
  const panelPost       = document.getElementById("lgw-panel-post");

  // Post generator elements
  const postPromptInput    = document.getElementById("lgw-post-prompt-input");
  const postGenerateBtn    = document.getElementById("lgw-post-generate-btn");
  const postProgress       = document.getElementById("lgw-post-progress");
  const postProgressText   = document.getElementById("lgw-post-progress-text");
  const postOutputWrapper  = document.getElementById("lgw-post-output-wrapper");
  const postResultOutput   = document.getElementById("lgw-post-result-output");
  const postFeedbackArea   = document.getElementById("lgw-post-feedback-area");
  const postFeedbackInput  = document.getElementById("lgw-post-feedback-input");
  const postRefineBtn      = document.getElementById("lgw-post-refine-btn");
  const postCopyBtn        = document.getElementById("lgw-post-copy-btn");
  const postResetBtn       = document.getElementById("lgw-post-reset-btn");
  const postStatusEl       = document.getElementById("lgw-post-status");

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

  // ─── Tab switching ───────────────────────────────────────────────────────────

  tabCommentBtn.addEventListener("click", () => {
    tabCommentBtn.classList.add("lgw-tab-active");
    tabPostBtn.classList.remove("lgw-tab-active");
    panelComment.classList.remove("lgw-hidden-panel");
    panelPost.classList.add("lgw-hidden-panel");
  });

  tabPostBtn.addEventListener("click", () => {
    tabPostBtn.classList.add("lgw-tab-active");
    tabCommentBtn.classList.remove("lgw-tab-active");
    panelPost.classList.remove("lgw-hidden-panel");
    panelComment.classList.add("lgw-hidden-panel");
  });

  // ─── Post generator helpers ──────────────────────────────────────────────────

  function setPostStatus(msg, type = "") {
    postStatusEl.textContent = msg;
    postStatusEl.className = "";
    if (type === "success") postStatusEl.className = "lgw-success";
    if (type === "error")   postStatusEl.className = "lgw-error";
  }

  let postProgressTimer = null;

  function setPostLoading(isLoading, isRefine = false) {
    if (isLoading) {
      postGenerateBtn.disabled = true;
      postRefineBtn.disabled = true;
      postProgress.style.display = "flex";
      if (!isRefine) {
        postOutputWrapper.style.display = "none";
        postProgressText.textContent = "Step 1/2: Researching trends…";
        postProgressTimer = setTimeout(() => {
          postProgressText.textContent = "Step 2/2: Crafting your post…";
        }, 2500);
      } else {
        postProgressText.textContent = "Refining your post…";
      }
    } else {
      clearTimeout(postProgressTimer);
      postGenerateBtn.disabled = false;
      postRefineBtn.disabled = false;
      postProgress.style.display = "none";
    }
  }

  async function getStoredPreferences() {
    try {
      const result = await chrome.storage.local.get("lgw_preferences");
      return result.lgw_preferences || null;
    } catch {
      return null;
    }
  }

  async function savePreferences(updates) {
    try {
      const existing = await getStoredPreferences();
      await chrome.storage.local.set({ lgw_preferences: { ...existing, ...updates } });
    } catch {
      // storage unavailable — continue silently
    }
  }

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

  // ─── Post generator: generate ────────────────────────────────────────────────

  postGenerateBtn.addEventListener("click", async () => {
    const prompt = postPromptInput.value.trim();
    if (!prompt) {
      setPostStatus("Describe your post topic, tone, and audience first.", "error");
      postPromptInput.focus();
      return;
    }

    const preferences = await getStoredPreferences();

    setPostLoading(true);
    setPostStatus("");
    postResultOutput.value = "";
    postCopyBtn.disabled = true;
    postFeedbackArea.style.display = "none";

    try {
      const response = await chrome.runtime.sendMessage({
        type: "GENERATE_POST",
        payload: { userPrompt: prompt, preferences },
      });

      if (response.error) throw new Error(response.error);

      postResultOutput.value = response.post;
      postOutputWrapper.style.display = "block";
      postCopyBtn.disabled = false;
      postFeedbackArea.style.display = "block";
      setPostStatus("Post ready!", "success");

      await savePreferences({ lastPrompt: prompt });
    } catch (err) {
      setPostStatus(`Error: ${err.message}`, "error");
      postOutputWrapper.style.display = "none";
    } finally {
      setPostLoading(false);
    }
  });

  // ─── Post generator: refine ───────────────────────────────────────────────────

  postRefineBtn.addEventListener("click", async () => {
    const feedback = postFeedbackInput.value.trim();
    if (!feedback) {
      setPostStatus("Enter your feedback first.", "error");
      postFeedbackInput.focus();
      return;
    }

    const originalPost = postResultOutput.value;
    const prompt = postPromptInput.value.trim();
    const preferences = await getStoredPreferences();

    setPostLoading(true, true);
    setPostStatus("");

    try {
      const response = await chrome.runtime.sendMessage({
        type: "REFINE_POST",
        payload: { originalPost, feedback, userPrompt: prompt, preferences },
      });

      if (response.error) throw new Error(response.error);

      postResultOutput.value = response.post;
      postFeedbackInput.value = "";
      setPostStatus("Post refined!", "success");
    } catch (err) {
      setPostStatus(`Error: ${err.message}`, "error");
    } finally {
      setPostLoading(false, true);
    }
  });

  // ─── Post generator: copy ─────────────────────────────────────────────────────

  postCopyBtn.addEventListener("click", () => {
    const text = postResultOutput.value;
    if (!text) return;

    navigator.clipboard.writeText(text).then(async () => {
      const original = postCopyBtn.innerHTML;
      postCopyBtn.innerHTML = `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
        </svg>
        Copied!
      `;
      setTimeout(() => { postCopyBtn.innerHTML = original; }, 2000);

      // Track that user was satisfied with this post
      await savePreferences({ lastCopied: text.slice(0, 200) });
    });
  });

  // ─── Post generator: reset ────────────────────────────────────────────────────

  postResetBtn.addEventListener("click", () => {
    postPromptInput.value = "";
    postResultOutput.value = "";
    postFeedbackInput.value = "";
    postOutputWrapper.style.display = "none";
    postFeedbackArea.style.display = "none";
    postCopyBtn.disabled = true;
    setPostStatus("");
    postPromptInput.focus();
  });

  // ─── Listen for results pushed from background ───────────────────────────────
  // (Handled above via sendMessage promise — no extra listener needed.)

})();
