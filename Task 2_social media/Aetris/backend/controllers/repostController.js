const db = require("../database/db");
const { getIO } = require("../socket/socketManager");

const repostPost = (req, res) => {
    try {
        const { postId } = req.params;
        const userId = req.user.id;

        const post = db.prepare("SELECT * FROM posts WHERE id = ?").get(postId);
        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        const existing = db.prepare(
            "SELECT id FROM reposts WHERE postId = ? AND userId = ?"
        ).get(postId, userId);

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Already reposted this post.",
                error: { code: "CONFLICT" }
            });
        }

        const result = db.prepare(
            "INSERT INTO reposts (postId, userId) VALUES (?, ?)"
        ).run(postId, userId);

        const repostsCount = db.prepare(
            "SELECT COUNT(*) AS count FROM reposts WHERE postId = ?"
        ).get(postId).count;

        const reposter = db.prepare(
            "SELECT id, fullName, username, profileImage FROM users WHERE id = ?"
        ).get(userId);

        if (post.userId !== userId) {
            const notifResult = db.prepare(
                "INSERT INTO notifications (recipientId, senderId, type, message, relatedId) VALUES (?, ?, 'repost', ?, ?)"
            ).run(post.userId, userId, `${reposter.fullName} reposted your post.`, postId);

            const notification = db.prepare("SELECT * FROM notifications WHERE id = ?").get(notifResult.lastInsertRowid);

            try {
                const io = getIO();
                io.to(`user:${post.userId}`).emit("notification:new", {
                    ...notification,
                    sender: reposter
                });
            } catch { }
        }

        res.status(201).json({
            success: true,
            message: "Post reposted successfully.",
            data: { isReposted: true, repostsCount }
        });
    } catch (error) {
        console.error("repostPost Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const unrepostPost = (req, res) => {
    try {
        const { postId } = req.params;
        const userId = req.user.id;

        const existing = db.prepare(
            "SELECT id FROM reposts WHERE postId = ? AND userId = ?"
        ).get(postId, userId);

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "You have not reposted this post.",
                error: { code: "NOT_FOUND" }
            });
        }

        db.prepare("DELETE FROM reposts WHERE postId = ? AND userId = ?").run(postId, userId);

        const repostsCount = db.prepare(
            "SELECT COUNT(*) AS count FROM reposts WHERE postId = ?"
        ).get(postId).count;

        res.json({
            success: true,
            message: "Repost undone successfully.",
            data: { isReposted: false, repostsCount }
        });
    } catch (error) {
        console.error("unrepostPost Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const getPostReposts = (req, res) => {
    try {
        const { postId } = req.params;
        const userId = req.user ? req.user.id : null;

        const repostsCount = db.prepare(
            "SELECT COUNT(*) AS count FROM reposts WHERE postId = ?"
        ).get(postId).count;

        let isReposted = false;
        if (userId) {
            const repost = db.prepare(
                "SELECT id FROM reposts WHERE postId = ? AND userId = ?"
            ).get(postId, userId);
            isReposted = !!repost;
        }

        res.json({
            success: true,
            message: "Repost status retrieved successfully.",
            data: { repostsCount, isReposted }
        });
    } catch (error) {
        console.error("getPostReposts Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

module.exports = { repostPost, unrepostPost, getPostReposts };
