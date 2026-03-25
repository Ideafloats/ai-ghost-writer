"use strict";

const { Router }                = require("express");
const { generateCommentHandler } = require("../controllers/commentController");

const router = Router();

router.post("/generate-comment", generateCommentHandler);

module.exports = router;
