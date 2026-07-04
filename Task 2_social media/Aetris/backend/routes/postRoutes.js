const express = require("express");
const router = express.Router();

const {
    createPost,
    getPosts,
    getPost,
    updatePost,
    deletePost,
    searchPosts
} = require("../controllers/postController");
const {
    likePost,
    unlikePost,
    getPostLikes
} = require("../controllers/likeController");
const {
    repostPost,
    unrepostPost,
    getPostReposts
} = require("../controllers/repostController");
const {
    bookmarkPost,
    unbookmarkPost
} = require("../controllers/bookmarkController");
const { authenticate, optionalAuth } = require("../middleware/auth");

router.post("/", authenticate, createPost);
router.get("/", optionalAuth, getPosts);
router.get("/search", optionalAuth, searchPosts);
router.get("/:id", optionalAuth, getPost);
router.put("/:id", authenticate, updatePost);
router.delete("/:id", authenticate, deletePost);

router.post("/:postId/like", authenticate, likePost);
router.delete("/:postId/like", authenticate, unlikePost);
router.get("/:postId/likes", optionalAuth, getPostLikes);

router.post("/:postId/repost", authenticate, repostPost);
router.delete("/:postId/repost", authenticate, unrepostPost);
router.get("/:postId/reposts", optionalAuth, getPostReposts);

router.post("/:postId/bookmark", authenticate, bookmarkPost);
router.delete("/:postId/bookmark", authenticate, unbookmarkPost);

module.exports = router;
