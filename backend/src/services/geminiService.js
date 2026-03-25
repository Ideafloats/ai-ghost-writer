"use strict";

/**
 * Low-level Gemini API client.
 *
 * Exports a single `callGemini` function that:
 *  - Builds the request body from a system instruction + user prompt
 *  - Executes the call with exponential-backoff retry
 *  - Returns the generated text string
 */

const config  = require("../config");
const logger  = require("../utils/logger");
const { sleep } = require("../utils/sleep");

const { gemini } = config;

/**
 * Core retry loop — shared by all callers.
 * @param {object} requestBody - fully-formed Gemini API request body
 * @returns {Promise<string>}
 */
async function geminiRequest(requestBody) {
  let lastError;

  for (let attempt = 0; attempt <= gemini.maxRetries; attempt++) {
    if (attempt > 0) {
      const jitter = Math.random() * 200;
      const delay  = gemini.baseDelayMs * Math.pow(2, attempt - 1) + jitter;
      logger.debug("Gemini", `Retry ${attempt}/${gemini.maxRetries} after ${Math.round(delay)}ms…`);
      await sleep(delay);
    }

    let response;
    try {
      response = await fetch(gemini.url, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(requestBody),
      });
    } catch (networkErr) {
      lastError = new Error(`Network error: ${networkErr.message}`);
      logger.error("Gemini", `Attempt ${attempt} — network error: ${networkErr.message}`);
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

    const errorBody = await response.text();
    lastError = new Error(`Gemini API error ${response.status}: ${errorBody.slice(0, 300)}`);
    logger.error("Gemini", `Attempt ${attempt} — HTTP ${response.status}: ${errorBody.slice(0, 200)}`);

    if (!gemini.retryableCodes.has(response.status)) {
      throw lastError; // non-retryable (400, 401, 403…)
    }
  }

  throw lastError || new Error("Gemini API failed after maximum retries.");
}

/**
 * Calls Gemini with a system instruction and a user prompt.
 *
 * @param {string} systemInstruction
 * @param {string} userPrompt
 * @param {object} [generationConfig] - overrides for temperature, maxOutputTokens, topP, etc.
 * @returns {Promise<string>}
 */
async function callGemini(systemInstruction, userPrompt, generationConfig = {}) {
  return geminiRequest({
    system_instruction: { parts: [{ text: systemInstruction }] },
    contents: [{ role: "user", parts: [{ text: userPrompt }] }],
    generationConfig: {
      temperature:     0.85,
      maxOutputTokens: 512,
      topP:            0.95,
      ...generationConfig,
    },
  });
}

module.exports = { callGemini };
