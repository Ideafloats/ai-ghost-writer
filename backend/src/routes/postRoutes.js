"use strict";

const { Router }                                   = require("express");
const { generatePostHandler, refinePostHandler }   = require("../controllers/postController");

const router = Router();

router.post("/generate-post", generatePostHandler);
router.post("/refine-post",   refinePostHandler);

module.exports = router;
