const express = require("express");
const router = express.Router();

const { getMe } = require("../controllers/authController");
const { getProfile, updateProfile, searchUsers } = require("../controllers/profileController");
const { getUserPosts } = require("../controllers/postController");
const { followUser, unfollowUser, getFollowers, getFollowing, getMutualFollowers } = require("../controllers/followController");
const { getUserBookmarks } = require("../controllers/bookmarkController");
const { authenticate, optionalAuth } = require("../middleware/auth");

router.get("/search", optionalAuth, searchUsers);
router.get("/me", authenticate, getMe);
router.put("/me", authenticate, updateProfile);
router.get("/:id/posts", optionalAuth, getUserPosts);
router.post("/:id/follow", authenticate, followUser);
router.delete("/:id/follow", authenticate, unfollowUser);
router.get("/:id/followers", optionalAuth, getFollowers);
router.get("/:id/following", optionalAuth, getFollowing);
router.get("/:id/mutual-followers", authenticate, getMutualFollowers);
router.get("/me/bookmarks", authenticate, getUserBookmarks);
router.get("/:id", optionalAuth, getProfile);

module.exports = router;
