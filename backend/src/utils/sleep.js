"use strict";

/**
 * Promise-based sleep.
 * @param {number} ms - milliseconds to wait
 */
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

module.exports = { sleep };
