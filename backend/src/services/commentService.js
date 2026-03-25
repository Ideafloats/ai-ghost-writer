"use strict";

const { callGemini }        = require("./geminiService");
const { buildCommentPrompt } = require("../prompts/commentPrompts");
const config                = require("../config");

/**
 * Generates a LinkedIn comment for a given post and user intention.
 *
 * @param {string} postContent   - text of the LinkedIn post
 * @param {string} userIntention - desired tone / angle from the user
 * @returns {Promise<string>} generated comment text
 */
async function generateComment(postContent, userIntention) {
  if (!config.gemini.apiKey) {
    throw new Error("GEMINI_API_KEY is not set in the server environment.");
  }

  const { systemInstruction, userPrompt } = buildCommentPrompt(postContent, userIntention);

  return callGemini(systemInstruction, userPrompt, {
    temperature:     0.85,
    maxOutputTokens: 256,
    topP:            0.95,
  });
}

module.exports = { generateComment };
