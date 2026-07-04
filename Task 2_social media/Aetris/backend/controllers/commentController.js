const db = require("../database/db");
const { getIO } = require("../socket/socketManager");

const createComment = (req, res) => {
    try {
        const { postId, content, parentCommentId } = req.body;

        if (!postId || typeof postId !== "number") {
            return res.status(400).json({
                success: false,
                message: "Post ID is required.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        if (!content || typeof content !== "string" || content.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: "Comment content is required.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        const post = db.prepare("SELECT id FROM posts WHERE id = ?").get(postId);
        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        if (parentCommentId) {
            const parent = db.prepare("SELECT id FROM comments WHERE id = ? AND postId = ?").get(parentCommentId, postId);
            if (!parent) {
                return res.status(404).json({
                    success: false,
                    message: "Parent comment not found.",
                    error: { code: "NOT_FOUND" }
                });
            }
        }

        const result = db.prepare(
            "INSERT INTO comments (postId, userId, content, parentCommentId) VALUES (?, ?, ?, ?)"
        ).run(postId, req.user.id, content.trim(), parentCommentId || null);

        const comment = db.prepare(`
            SELECT c.*, u.fullName, u.username, u.profileImage
            FROM comments c
            JOIN users u ON c.userId = u.id
            WHERE c.id = ?
        `).get(result.lastInsertRowid);

        res.status(201).json({
            success: true,
            message: "Comment added successfully.",
            data: { comment }
        });
    } catch (error) {
        console.error("createComment Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const getPostComments = (req, res) => {
    try {
        const { postId } = req.params;
        const userId = req.user ? req.user.id : null;

        const post = db.prepare("SELECT id FROM posts WHERE id = ?").get(postId);
        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        const comments = db.prepare(`
            SELECT c.*, u.fullName, u.username, u.profileImage,
                   (SELECT COUNT(*) FROM comment_likes WHERE commentId = c.id) AS likesCount,
                   COALESCE((SELECT 1 FROM comment_likes WHERE commentId = c.id AND userId = ?), 0) AS isLiked
            FROM comments c
            JOIN users u ON c.userId = u.id
            WHERE c.postId = ?
            ORDER BY c.isPinned DESC, c.createdAt ASC
        `).all(userId, postId);

        const parentMap = {};
        const parents = [];

        for (const c of comments) {
            if (c.parentCommentId) {
                if (!parentMap[c.parentCommentId]) parentMap[c.parentCommentId] = [];
                parentMap[c.parentCommentId].push(c);
            } else {
                parents.push(c);
            }
        }

        const result = parents.map(p => ({
            ...p,
            replies: parentMap[p.id] || []
        }));

        res.json({
            success: true,
            message: "Comments retrieved successfully.",
            data: { comments: result }
        });
    } catch (error) {
        console.error("getPostComments Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const updateComment = (req, res) => {
    try {
        const { id } = req.params;
        const { content } = req.body;

        if (!content || typeof content !== "string" || content.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: "Comment content is required.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        const comment = db.prepare("SELECT * FROM comments WHERE id = ?").get(id);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        if (comment.userId !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You can only edit your own comments.",
                error: { code: "FORBIDDEN" }
            });
        }

        db.prepare("UPDATE comments SET content = ? WHERE id = ?").run(content.trim(), id);

        const updatedComment = db.prepare(`
            SELECT c.*, u.fullName, u.username, u.profileImage
            FROM comments c
            JOIN users u ON c.userId = u.id
            WHERE c.id = ?
        `).get(id);

        res.json({
            success: true,
            message: "Comment updated successfully.",
            data: { comment: updatedComment }
        });
    } catch (error) {
        console.error("updateComment Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const deleteComment = (req, res) => {
    try {
        const { id } = req.params;

        const comment = db.prepare("SELECT * FROM comments WHERE id = ?").get(id);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        if (comment.userId !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You can only delete your own comments.",
                error: { code: "FORBIDDEN" }
            });
        }

        db.prepare("DELETE FROM comments WHERE id = ? OR parentCommentId = ?").run(id, id);

        res.json({
            success: true,
            message: "Comment deleted successfully.",
            data: {}
        });
    } catch (error) {
        console.error("deleteComment Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const pinComment = (req, res) => {
    try {
        const { id } = req.params;

        const comment = db.prepare(`
            SELECT c.*, p.userId AS postOwnerId
            FROM comments c
            JOIN posts p ON c.postId = p.id
            WHERE c.id = ?
        `).get(id);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        if (comment.postOwnerId !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Only the post owner can pin comments.",
                error: { code: "FORBIDDEN" }
            });
        }

        db.prepare("UPDATE comments SET isPinned = 0 WHERE postId = ? AND isPinned = 1").run(comment.postId);

        db.prepare("UPDATE comments SET isPinned = 1 WHERE id = ?").run(id);

        res.json({
            success: true,
            message: "Comment pinned successfully.",
            data: {}
        });
    } catch (error) {
        console.error("pinComment Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const unpinComment = (req, res) => {
    try {
        const { id } = req.params;

        const comment = db.prepare(`
            SELECT c.*, p.userId AS postOwnerId
            FROM comments c
            JOIN posts p ON c.postId = p.id
            WHERE c.id = ?
        `).get(id);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        if (comment.postOwnerId !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Only the post owner can unpin comments.",
                error: { code: "FORBIDDEN" }
            });
        }

        db.prepare("UPDATE comments SET isPinned = 0 WHERE id = ?").run(id);

        res.json({
            success: true,
            message: "Comment unpinned successfully.",
            data: {}
        });
    } catch (error) {
        console.error("unpinComment Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const likeComment = (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const comment = db.prepare("SELECT id, userId, content, postId FROM comments WHERE id = ?").get(id);
        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        const existing = db.prepare(
            "SELECT id FROM comment_likes WHERE commentId = ? AND userId = ?"
        ).get(id, userId);

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Comment already liked.",
                error: { code: "ALREADY_LIKED" }
            });
        }

        db.prepare(
            "INSERT INTO comment_likes (commentId, userId) VALUES (?, ?)"
        ).run(id, userId);

        const likesCount = db.prepare(
            "SELECT COUNT(*) AS count FROM comment_likes WHERE commentId = ?"
        ).get(id).count;

        if (comment.userId !== userId) {
            const existingNotif = db.prepare(
                "SELECT id FROM notifications WHERE senderId = ? AND type = 'comment_like' AND commentId = ? AND recipientId = ?"
            ).get(userId, id, comment.userId);

            if (!existingNotif) {
                const liker = db.prepare("SELECT id, fullName, username, profileImage FROM users WHERE id = ?").get(userId);
                const commentPreview = comment.content.length > 50 ? comment.content.substring(0, 50) + "..." : comment.content;

                const notifResult = db.prepare(
                    "INSERT INTO notifications (recipientId, senderId, type, message, relatedId, commentId) VALUES (?, ?, 'comment_like', ?, ?, ?)"
                ).run(comment.userId, userId, `❤️ ${liker.fullName} liked your comment: "${commentPreview}"`, comment.postId, id);

                const notification = db.prepare("SELECT * FROM notifications WHERE id = ?").get(notifResult.lastInsertRowid);

                try {
                    const io = getIO();
                    io.to(`user:${comment.userId}`).emit("notification:new", {
                        ...notification,
                        sender: { id: liker.id, fullName: liker.fullName, username: liker.username, profileImage: liker.profileImage }
                    });
                } catch { }
            }
        }

        res.status(201).json({
            success: true,
            message: "Comment liked successfully.",
            data: { likesCount, isLiked: true }
        });
    } catch (error) {
        console.error("likeComment Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const unlikeComment = (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const comment = db.prepare("SELECT id FROM comments WHERE id = ?").get(id);
        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        const existing = db.prepare(
            "SELECT id FROM comment_likes WHERE commentId = ? AND userId = ?"
        ).get(id, userId);

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Like not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        db.prepare(
            "DELETE FROM comment_likes WHERE commentId = ? AND userId = ?"
        ).run(id, userId);

        const likesCount = db.prepare(
            "SELECT COUNT(*) AS count FROM comment_likes WHERE commentId = ?"
        ).get(id).count;

        res.json({
            success: true,
            message: "Like removed successfully.",
            data: { likesCount, isLiked: false }
        });
    } catch (error) {
        console.error("unlikeComment Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

module.exports = {
    createComment,
    getPostComments,
    updateComment,
    deleteComment,
    pinComment,
    unpinComment,
    likeComment,
    unlikeComment
};
