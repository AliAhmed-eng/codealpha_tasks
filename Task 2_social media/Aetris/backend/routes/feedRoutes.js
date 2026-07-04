const express = require("express");
const router = express.Router();

const { getFeed } = require("../controllers/postController");
const { optionalAuth } = require("../middleware/auth");

router.get("/", optionalAuth, getFeed);

module.exports = router;
