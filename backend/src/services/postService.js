"use strict";

const { callGemini } = require("./geminiService");
const {
  buildResearchPrompt,
  buildGenerationPrompt,
  buildRefinementPrompt,
} = require("../prompts/postPrompts");
const config = require("../config");
const logger = require("../utils/logger");

/**
 * Generates a LinkedIn post using a two-phase pipeline:
 *   1. Research  — Gemini analyses trending angles and content patterns
 *   2. Generate  — Gemini writes the post informed by those insights
 *
 * @param {string}      userPrompt  - user's intent, topic, tone
 * @param {object|null} preferences - optional stored user preferences
 * @returns {Promise<string>} generated post text
 */
async function generatePost(userPrompt, preferences = null) {
  if (!config.gemini.apiKey) {
    throw new Error("GEMINI_API_KEY is not set in the server environment.");
  }

  // ── Step 1: Research ──────────────────────────────────────────────────────
  const { systemInstruction: resSys, userMsg: resMsg } = buildResearchPrompt(userPrompt);
  const researchRaw = await callGemini(resSys, resMsg, {
    temperature:     0.7,
    maxOutputTokens: 512,
  });

  let researchData;
  try {
    // Strip any accidental markdown code fences before parsing
    const cleaned = researchRaw
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    researchData = JSON.parse(cleaned);
  } catch {
    logger.warn("PostService", "Research JSON parse failed — using raw text as fallback context");
    researchData = { insights: researchRaw };
  }

  // ── Step 2: Generate ──────────────────────────────────────────────────────
  const { systemInstruction: genSys, userMsg: genMsg } = buildGenerationPrompt(
    userPrompt,
    researchData,
    preferences
  );

  return callGemini(genSys, genMsg, {
    temperature:     0.88,
    maxOutputTokens: 400,
    topP:            0.95,
  });
}

/**
 * Refines an existing LinkedIn post based on user feedback.
 * Preserves what worked and surgically addresses the feedback.
 *
 * @param {string}      originalPost
 * @param {string}      feedback
 * @param {string}      userPrompt   - original user intent (for context)
 * @param {object|null} preferences
 * @returns {Promise<string>} refined post text
 */
async function refinePost(originalPost, feedback, userPrompt, preferences = null) {
  if (!config.gemini.apiKey) {
    throw new Error("GEMINI_API_KEY is not set in the server environment.");
  }

  const { systemInstruction, userMsg } = buildRefinementPrompt(
    originalPost,
    feedback,
    userPrompt,
    preferences
  );

  return callGemini(systemInstruction, userMsg, {
    temperature:     0.85,
    maxOutputTokens: 400,
  });
}

module.exports = { generatePost, refinePost };
