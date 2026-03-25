"use strict";

const { generateComment } = require("../services/commentService");
const logger              = require("../utils/logger");

/**
 * POST /api/generate-comment
 * Body: { postContent: string, userIntention: string }
 */
async function generateCommentHandler(req, res, next) {
  const { postContent, userIntention } = req.body;

  if (!postContent || typeof postContent !== "string" || postContent.trim().length < 10) {
    return res.status(400).json({ error: "postContent is required and must be meaningful text." });
  }
  if (!userIntention || typeof userIntention !== "string" || userIntention.trim().length < 3) {
    return res.status(400).json({ error: "userIntention is required." });
  }

  try {
    logger.info("Comment", `Generating | intention: "${userIntention.slice(0, 60)}"`);
    const comment = await generateComment(postContent.trim(), userIntention.trim());
    logger.info("Comment", `Done | length: ${comment.length}`);
    return res.json({ comment });
  } catch (err) {
    next(err);
  }
}

module.exports = { generateCommentHandler };
