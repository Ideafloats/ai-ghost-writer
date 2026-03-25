"use strict";

const express       = require("express");
const cors          = require("cors");
const routes        = require("./routes");
const errorHandler  = require("./middlewares/errorHandler");
const requestLogger = require("./middlewares/requestLogger");

const app = express();

// ─── Core middleware ──────────────────────────────────────────────────────────

// Chrome extensions don't have a predictable origin, so we allow all.
// Restrict this to specific origins if you expose this backend publicly.
app.use(cors({ origin: "*" }));
app.use(express.json());
app.use(requestLogger);

// ─── Routes ───────────────────────────────────────────────────────────────────

app.use(routes);

// ─── Error handler (must be registered last) ──────────────────────────────────

app.use(errorHandler);

module.exports = app;
