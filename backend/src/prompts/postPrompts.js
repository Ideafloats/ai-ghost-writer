"use strict";

/**
 * Builds the research prompt — asks Gemini to analyse content patterns
 * in the given domain without writing any post.
 *
 * @param {string} userPrompt
 * @returns {{ systemInstruction: string, userMsg: string }}
 */
function buildResearchPrompt(userPrompt) {
  const systemInstruction = `You are a LinkedIn content strategist. You analyse what content patterns work in a given domain.
You do NOT write posts. You only surface insights.
Respond ONLY with valid JSON — no markdown, no explanation, no code fences.`;

  const userMsg = `USER INTENT: "${userPrompt}"

Analyse the domain and topic above. Return exactly this JSON:
{
  "trendingAngles": ["angle1", "angle2", "angle3"],
  "hookPatterns": ["hook type 1", "hook type 2"],
  "writingPatterns": ["storytelling", "contrarian", "data-backed"],
  "toneSignals": ["how authentic voices in this space sound"]
}

Be specific, not generic. Base insights on real professional content patterns.`;

  return { systemInstruction, userMsg };
}

/**
 * Builds the generation prompt — turns research insights into a finished post.
 *
 * @param {string} userPrompt
 * @param {object} researchData
 * @param {object|null} preferences
 * @returns {{ systemInstruction: string, userMsg: string }}
 */
function buildGenerationPrompt(userPrompt, researchData, preferences) {
  const systemInstruction = `You are a founder or operator writing on LinkedIn.

STRICT RULES:
1. Strong hook in first 1-2 lines — make someone stop scrolling.
2. NEVER use: "game-changer", "thrilled", "excited to share", "delighted", "passionate", "leveraging".
3. Short sentences. White space. Easy to skim.
4. Sound human — real voice, real perspective. Not AI-generated.
5. 150-250 words maximum.
6. No hashtags unless explicitly requested.
7. Output ONLY the post text. No preamble, no "Here is your post:".`;

  const prefsText = preferences
    ? `\n\nUSER PREFERENCES:\n${JSON.stringify(preferences)}`
    : "";

  const userMsg = `USER INTENT: "${userPrompt}"

RESEARCH INSIGHTS:
${JSON.stringify(researchData, null, 2)}${prefsText}

Write the LinkedIn post now.`;

  return { systemInstruction, userMsg };
}

/**
 * Builds the refinement prompt — rewrites a post based on user feedback
 * while preserving what already works.
 *
 * @param {string} originalPost
 * @param {string} feedback
 * @param {string} userPrompt
 * @param {object|null} preferences
 * @returns {{ systemInstruction: string, userMsg: string }}
 */
function buildRefinementPrompt(originalPost, feedback, userPrompt, preferences) {
  const systemInstruction = `You are a founder or operator rewriting a LinkedIn post based on feedback.

STRICT RULES:
1. DO NOT start from scratch — preserve what worked in the original.
2. Address the feedback specifically and directly.
3. Maintain a strong hook in first 1-2 lines.
4. Short sentences, white space, human voice.
5. 150-250 words maximum.
6. Output ONLY the revised post text. No preamble.`;

  const prefsText = preferences
    ? `\n\nUSER PREFERENCES:\n${JSON.stringify(preferences)}`
    : "";

  const userMsg = `ORIGINAL INTENT: "${userPrompt}"

ORIGINAL POST:
"""
${originalPost}
"""

USER FEEDBACK: "${feedback}"${prefsText}

Rewrite the post now.`;

  return { systemInstruction, userMsg };
}

module.exports = { buildResearchPrompt, buildGenerationPrompt, buildRefinementPrompt };
