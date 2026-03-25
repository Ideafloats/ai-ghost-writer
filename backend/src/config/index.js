"use strict";

require("dotenv").config();

const GEMINI_MODEL   = "gemini-3.1-flash-lite-preview";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";

const config = {
  port: parseInt(process.env.PORT, 10) || 3005,
  env: process.env.NODE_ENV || "development",

  gemini: {
    apiKey: GEMINI_API_KEY,
    model:  GEMINI_MODEL,
    url: `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
    maxRetries:     5,
    baseDelayMs:    500,
    retryableCodes: new Set([429, 500, 502, 503, 504]),
  },
};

module.exports = config;
