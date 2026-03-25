"use strict";

const { generatePost, refinePost } = require("../services/postService");
const logger                       = require("../utils/logger");

/**
 * POST /api/generate-post
 * Body: { userPrompt: string, preferences?: object }
 */
async function generatePostHandler(req, res, next) {
  const { userPrompt, preferences } = req.body;

  if (!userPrompt || typeof userPrompt !== "string" || userPrompt.trim().length < 10) {
    return res.status(400).json({ error: "userPrompt is required and must be meaningful." });
  }

  try {
    logger.info("Post", `Generating | prompt: "${userPrompt.slice(0, 60)}"`);
    const post = await generatePost(userPrompt.trim(), preferences || null);
    logger.info("Post", `Done | length: ${post.length}`);
    return res.json({ post });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/refine-post
 * Body: { originalPost: string, feedback: string, userPrompt: string, preferences?: object }
 */
async function refinePostHandler(req, res, next) {
  const { originalPost, feedback, userPrompt, preferences } = req.body;

  if (!originalPost || typeof originalPost !== "string" || originalPost.trim().length < 10) {
    return res.status(400).json({ error: "originalPost is required." });
  }
  if (!feedback || typeof feedback !== "string" || feedback.trim().length < 3) {
    return res.status(400).json({ error: "feedback is required." });
  }
  if (!userPrompt || typeof userPrompt !== "string") {
    return res.status(400).json({ error: "userPrompt is required." });
  }

  try {
    logger.info("Refine", `| feedback: "${feedback.slice(0, 60)}"`);
    const post = await refinePost(
      originalPost.trim(),
      feedback.trim(),
      userPrompt.trim(),
      preferences || null
    );
    logger.info("Refine", `Done | length: ${post.length}`);
    return res.json({ post });
  } catch (err) {
    next(err);
  }
}

module.exports = { generatePostHandler, refinePostHandler };
