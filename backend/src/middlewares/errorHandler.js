"use strict";

const logger = require("../utils/logger");

/**
 * Centralised error handler — must be registered LAST in Express.
 * Catches errors forwarded via next(err) from controllers.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, _next) {
  logger.error("Server", `${req.method} ${req.path} — ${err.message}`);
  const status = err.statusCode || 502;
  return res.status(status).json({ error: err.message || "An unexpected error occurred." });
}

module.exports = errorHandler;
