"use strict";

/**
 * Minimal structured logger.
 * Uses console under the hood — swap for winston/pino in production.
 *
 * Log levels (ascending verbosity): error < warn < info < debug
 * In production only error/warn/info are emitted.
 */

const LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };
const currentLevel = process.env.NODE_ENV === "production" ? LEVELS.info : LEVELS.debug;

function format(level, tag, msg) {
  return `[${new Date().toISOString()}] [${level.toUpperCase().padEnd(5)}] [${tag}] ${msg}`;
}

const logger = {
  error: (tag, msg) => currentLevel >= LEVELS.error && console.error(format("error", tag, msg)),
  warn:  (tag, msg) => currentLevel >= LEVELS.warn  && console.warn(format("warn",  tag, msg)),
  info:  (tag, msg) => currentLevel >= LEVELS.info  && console.log(format("info",  tag, msg)),
  debug: (tag, msg) => currentLevel >= LEVELS.debug && console.log(format("debug", tag, msg)),
};

module.exports = logger;
