"use strict";

const { Router }   = require("express");
const commentRoutes = require("./commentRoutes");
const postRoutes    = require("./postRoutes");
const healthRoutes  = require("./healthRoutes");

const router = Router();

// API routes live under /api
router.use("/api", commentRoutes);
router.use("/api", postRoutes);

// Health check at root level
router.use(healthRoutes);

module.exports = router;
