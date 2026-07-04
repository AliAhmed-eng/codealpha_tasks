const db = require("../database/db");

const bookmarkPost = (req, res) => {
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
            "SELECT id FROM bookmarks WHERE userId = ? AND postId = ?"
        ).get(userId, postId);

        if (existing) {
            return res.json({
                success: true,
                message: "Post already bookmarked.",
                data: { isBookmarked: true }
            });
        }

        db.prepare(
            "INSERT INTO bookmarks (userId, postId) VALUES (?, ?)"
        ).run(userId, postId);

        res.json({
            success: true,
            message: "Post bookmarked.",
            data: { isBookmarked: true }
        });
    } catch (error) {
        console.error("bookmarkPost Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const unbookmarkPost = (req, res) => {
    try {
        const { postId } = req.params;
        const userId = req.user.id;

        const existing = db.prepare(
            "SELECT id FROM bookmarks WHERE userId = ? AND postId = ?"
        ).get(userId, postId);

        if (!existing) {
            return res.json({
                success: true,
                message: "Bookmark not found.",
                data: { isBookmarked: false }
            });
        }

        db.prepare(
            "DELETE FROM bookmarks WHERE userId = ? AND postId = ?"
        ).run(userId, postId);

        res.json({
            success: true,
            message: "Bookmark removed.",
            data: { isBookmarked: false }
        });
    } catch (error) {
        console.error("unbookmarkPost Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const getUserBookmarks = (req, res) => {
    try {
        const userId = req.user.id;

        const posts = db.prepare(`
            SELECT p.*, u.fullName, u.username, u.profileImage,
                (SELECT COUNT(*) FROM likes WHERE postId = p.id) AS likesCount,
                (SELECT COUNT(*) FROM comments WHERE postId = p.id) AS commentsCount,
                (SELECT COUNT(*) FROM reposts WHERE postId = p.id) AS repostsCount,
                1 AS isBookmarked,
                CASE WHEN EXISTS (SELECT 1 FROM likes WHERE postId = p.id AND userId = ?) THEN 1 ELSE 0 END AS isLiked,
                CASE WHEN EXISTS (SELECT 1 FROM reposts WHERE postId = p.id AND userId = ?) THEN 1 ELSE 0 END AS isReposted,
                CASE WHEN EXISTS (SELECT 1 FROM followers WHERE followerId = ? AND followingId = u.id) THEN 1 ELSE 0 END AS isFollowing
            FROM bookmarks b
            JOIN posts p ON p.id = b.postId
            JOIN users u ON u.id = p.userId
            WHERE b.userId = ?
            ORDER BY b.createdAt DESC
        `).all(userId, userId, userId, userId);

        const mapped = posts.map((p) => ({
            ...p,
            isLiked: !!p.isLiked,
            isReposted: !!p.isReposted,
            isFollowing: !!p.isFollowing
        }));

        res.json({
            success: true,
            message: "Bookmarks retrieved successfully.",
            data: { posts: mapped }
        });
    } catch (error) {
        console.error("getUserBookmarks Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

module.exports = { bookmarkPost, unbookmarkPost, getUserBookmarks };
