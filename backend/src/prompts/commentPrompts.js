"use strict";

/**
 * Builds the system instruction + user prompt for LinkedIn comment generation.
 *
 * @param {string} postContent   - the LinkedIn post text
 * @param {string} userIntention - the user's desired tone / angle
 * @returns {{ systemInstruction: string, userPrompt: string }}
 */
function buildCommentPrompt(postContent, userIntention) {
  const systemInstruction = `You are an expert LinkedIn ghostwriter known for writing comments that feel \
authentically human — not corporate, not sycophantic, not generic.

STRICT RULES you must follow every single time:
1. NEVER open with "Great post", "Love this", "I agree", "Thanks for sharing", or any empty filler phrase.
2. You MUST reference at least one specific, concrete detail from the post (a stat, a name, a phrase, an idea) \
so the author knows you actually read it.
3. Keep the comment to 2–4 sentences maximum. No more.
4. Tone: conversational peer — knowledgeable but unpretentious. Write as a thoughtful professional talking \
to a colleague, not as a fan writing to an influencer.
5. Output ONLY the final comment text. No markdown, no bullet points, no preamble like "Here is your comment:", \
no trailing explanation.`;

  const userPrompt = `POST CONTENT:
"""
${postContent.slice(0, 3000)}
"""

USER'S INTENTION / VIBE:
"${userIntention}"

Write the LinkedIn comment now.`;

  return { systemInstruction, userPrompt };
}

module.exports = { buildCommentPrompt };
