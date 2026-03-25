"use strict";

/**
 * server.js — Entry point
 *
 * Responsibility: start the HTTP server and log startup info.
 * All application logic lives in src/.
 */

const config = require("./src/config");
const app    = require("./src/app");
const logger = require("./src/utils/logger");

app.listen(config.port, () => {
  logger.info("Server", `Running on http://localhost:${config.port}`);
  logger.info("Server", `Gemini model : ${config.gemini.model}`);
  logger.info("Server", `API key      : ${config.gemini.apiKey ? "set ✓" : "MISSING — set GEMINI_API_KEY in .env"}`);
  logger.info("Server", `Environment  : ${config.env}`);
});
