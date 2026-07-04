const express = require("express");
const router = express.Router();

const {
    createComment,
    getPostComments,
    updateComment,
    deleteComment,
    pinComment,
    unpinComment,
    likeComment,
    unlikeComment
} = require("../controllers/commentController");
const { authenticate } = require("../middleware/auth");

router.post("/", authenticate, createComment);
router.get("/post/:postId", getPostComments);
router.put("/:id", authenticate, updateComment);
router.delete("/:id", authenticate, deleteComment);

router.put("/:id/pin", authenticate, pinComment);
router.delete("/:id/pin", authenticate, unpinComment);
router.post("/:id/like", authenticate, likeComment);
router.delete("/:id/like", authenticate, unlikeComment);

module.exports = router;
