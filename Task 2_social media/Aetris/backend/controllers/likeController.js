const db = require("../database/db");

const likePost = (req, res) => {
    try {
        const { postId } = req.params;
        const userId = req.user.id;

        const post = db.prepare("SELECT id FROM posts WHERE id = ?").get(postId);
        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        const existing = db.prepare(
            "SELECT id FROM likes WHERE postId = ? AND userId = ?"
        ).get(postId, userId);

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Post already liked.",
                error: { code: "ALREADY_LIKED" }
            });
        }

        db.prepare(
            "INSERT INTO likes (postId, userId) VALUES (?, ?)"
        ).run(postId, userId);

        const likesCount = db.prepare(
            "SELECT COUNT(*) AS count FROM likes WHERE postId = ?"
        ).get(postId).count;

        res.status(201).json({
            success: true,
            message: "Post liked successfully.",
            data: { likesCount, isLiked: true }
        });
    } catch (error) {
        console.error("likePost Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const unlikePost = (req, res) => {
    try {
        const { postId } = req.params;
        const userId = req.user.id;

        const post = db.prepare("SELECT id FROM posts WHERE id = ?").get(postId);
        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        const existing = db.prepare(
            "SELECT id FROM likes WHERE postId = ? AND userId = ?"
        ).get(postId, userId);

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Like not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        db.prepare(
            "DELETE FROM likes WHERE postId = ? AND userId = ?"
        ).run(postId, userId);

        const likesCount = db.prepare(
            "SELECT COUNT(*) AS count FROM likes WHERE postId = ?"
        ).get(postId).count;

        res.json({
            success: true,
            message: "Like removed successfully.",
            data: { likesCount, isLiked: false }
        });
    } catch (error) {
        console.error("unlikePost Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const getPostLikes = (req, res) => {
    try {
        const { postId } = req.params;

        const post = db.prepare("SELECT id FROM posts WHERE id = ?").get(postId);
        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        const likesCount = db.prepare(
            "SELECT COUNT(*) AS count FROM likes WHERE postId = ?"
        ).get(postId).count;

        let isLiked = false;
        if (req.user) {
            const like = db.prepare(
                "SELECT id FROM likes WHERE postId = ? AND userId = ?"
            ).get(postId, req.user.id);
            isLiked = !!like;
        }

        res.json({
            success: true,
            message: "Likes retrieved successfully.",
            data: { totalLikes: likesCount, isLiked }
        });
    } catch (error) {
        console.error("getPostLikes Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

module.exports = { likePost, unlikePost, getPostLikes };
