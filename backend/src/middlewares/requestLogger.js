"use strict";

const logger = require("../utils/logger");

/**
 * Logs every incoming request at DEBUG level.
 * Low-noise in production (debug is suppressed when NODE_ENV=production).
 */
function requestLogger(req, _res, next) {
  logger.debug("HTTP", `${req.method} ${req.path}`);
  next();
}

module.exports = requestLogger;
