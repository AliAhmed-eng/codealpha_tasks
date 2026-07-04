const db = require("../database/db");

const createPost = (req, res) => {
    try {
        const { content, image } = req.body;

        if (!content || typeof content !== "string" || content.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: "Content is required.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        if (content.trim().length > 500) {
            return res.status(400).json({
                success: false,
                message: "Content must be under 500 characters.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        const result = db.prepare(
            "INSERT INTO posts (userId, content, image) VALUES (?, ?, ?)"
        ).run(req.user.id, content.trim(), image || "");

        const post = db.prepare(`
            SELECT p.*, u.fullName, u.username, u.profileImage,
                0 AS repostsCount,
                0 AS isReposted
            FROM posts p
            JOIN users u ON p.userId = u.id
            WHERE p.id = ?
        `).get(result.lastInsertRowid);

        res.status(201).json({
            success: true,
            message: "Post created successfully.",
            data: { post }
        });
    } catch (error) {
        console.error("createPost Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const getPosts = (req, res) => {
    try {
        const userId = req.user ? req.user.id : null;

        const posts = db.prepare(`
            SELECT p.*, u.fullName, u.username, u.profileImage,
                (SELECT COUNT(*) FROM likes WHERE postId = p.id) AS likesCount,
                (SELECT COUNT(*) FROM comments WHERE postId = p.id) AS commentsCount,
                (SELECT COUNT(*) FROM reposts WHERE postId = p.id) AS repostsCount,
                CASE WHEN ? IS NOT NULL AND EXISTS (SELECT 1 FROM likes WHERE postId = p.id AND userId = ?) THEN 1 ELSE 0 END AS isLiked,
                CASE WHEN ? IS NOT NULL AND EXISTS (SELECT 1 FROM reposts WHERE postId = p.id AND userId = ?) THEN 1 ELSE 0 END AS isReposted,
                CASE WHEN ? IS NOT NULL AND EXISTS (SELECT 1 FROM bookmarks WHERE postId = p.id AND userId = ?) THEN 1 ELSE 0 END AS isBookmarked
            FROM posts p
            JOIN users u ON p.userId = u.id
            ORDER BY p.createdAt DESC
        `).all(userId, userId, userId, userId, userId, userId);

        res.json({
            success: true,
            message: "Posts retrieved successfully.",
            data: { posts }
        });
    } catch (error) {
        console.error("getPosts Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const getPost = (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user ? req.user.id : null;

        const post = db.prepare(`
            SELECT p.*, u.fullName, u.username, u.profileImage,
                (SELECT COUNT(*) FROM likes WHERE postId = p.id) AS likesCount,
                (SELECT COUNT(*) FROM comments WHERE postId = p.id) AS commentsCount,
                (SELECT COUNT(*) FROM reposts WHERE postId = p.id) AS repostsCount,
                CASE WHEN ? IS NOT NULL AND EXISTS (SELECT 1 FROM likes WHERE postId = p.id AND userId = ?) THEN 1 ELSE 0 END AS isLiked,
                CASE WHEN ? IS NOT NULL AND EXISTS (SELECT 1 FROM reposts WHERE postId = p.id AND userId = ?) THEN 1 ELSE 0 END AS isReposted,
                CASE WHEN ? IS NOT NULL AND EXISTS (SELECT 1 FROM bookmarks WHERE postId = p.id AND userId = ?) THEN 1 ELSE 0 END AS isBookmarked
            FROM posts p
            JOIN users u ON p.userId = u.id
            WHERE p.id = ?
        `).get(userId, userId, userId, userId, userId, userId, id);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        res.json({
            success: true,
            message: "Post retrieved successfully.",
            data: { post }
        });
    } catch (error) {
        console.error("getPost Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const getUserPosts = (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user ? req.user.id : null;

        const posts = db.prepare(`
            SELECT p.*, u.fullName, u.username, u.profileImage,
                (SELECT COUNT(*) FROM likes WHERE postId = p.id) AS likesCount,
                (SELECT COUNT(*) FROM comments WHERE postId = p.id) AS commentsCount,
                (SELECT COUNT(*) FROM reposts WHERE postId = p.id) AS repostsCount,
                CASE WHEN ? IS NOT NULL AND EXISTS (SELECT 1 FROM likes WHERE postId = p.id AND userId = ?) THEN 1 ELSE 0 END AS isLiked,
                CASE WHEN ? IS NOT NULL AND EXISTS (SELECT 1 FROM reposts WHERE postId = p.id AND userId = ?) THEN 1 ELSE 0 END AS isReposted,
                CASE WHEN ? IS NOT NULL AND EXISTS (SELECT 1 FROM bookmarks WHERE postId = p.id AND userId = ?) THEN 1 ELSE 0 END AS isBookmarked
            FROM posts p
            JOIN users u ON p.userId = u.id
            WHERE p.userId = ?
            ORDER BY p.createdAt DESC
        `).all(userId, userId, userId, userId, userId, userId, id);

        res.json({
            success: true,
            message: "User posts retrieved successfully.",
            data: { posts }
        });
    } catch (error) {
        console.error("getUserPosts Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const updatePost = (req, res) => {
    try {
        const { id } = req.params;
        const { content, image } = req.body;

        const post = db.prepare("SELECT * FROM posts WHERE id = ?").get(id);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        if (post.userId !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You can only edit your own posts.",
                error: { code: "FORBIDDEN" }
            });
        }

        if (content !== undefined && (typeof content !== "string" || content.trim().length === 0)) {
            return res.status(400).json({
                success: false,
                message: "Content cannot be empty.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        const updates = {};
        if (content !== undefined) updates.content = content.trim();
        if (image !== undefined) updates.image = image;

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided to update.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        const setClauses = Object.keys(updates).map((key) => `${key} = ?`).join(", ");
        const values = Object.values(updates);

        db.prepare(`UPDATE posts SET ${setClauses} WHERE id = ?`).run(...values, id);

        const updatedPost = db.prepare(`
            SELECT p.*, u.fullName, u.username, u.profileImage
            FROM posts p
            JOIN users u ON p.userId = u.id
            WHERE p.id = ?
        `).get(id);

        res.json({
            success: true,
            message: "Post updated successfully.",
            data: { post: updatedPost }
        });
    } catch (error) {
        console.error("updatePost Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const deletePost = (req, res) => {
    try {
        const { id } = req.params;

        const post = db.prepare("SELECT * FROM posts WHERE id = ?").get(id);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        if (post.userId !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You can only delete your own posts.",
                error: { code: "FORBIDDEN" }
            });
        }

        db.prepare("DELETE FROM posts WHERE id = ?").run(id);

        res.json({
            success: true,
            message: "Post deleted successfully.",
            data: {}
        });
    } catch (error) {
        console.error("deletePost Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const getFeed = (req, res) => {
    try {
        const userId = req.user ? req.user.id : null;

        const posts = db.prepare(`
            SELECT p.id, p.userId, p.content, p.image, p.createdAt,
                u.id AS authorId, u.fullName, u.username, u.profileImage,
                (SELECT COUNT(*) FROM likes WHERE postId = p.id) AS likesCount,
                (SELECT COUNT(*) FROM comments WHERE postId = p.id) AS commentsCount,
                (SELECT COUNT(*) FROM reposts WHERE postId = p.id) AS repostsCount,
                CASE WHEN ? IS NOT NULL AND EXISTS (SELECT 1 FROM likes WHERE postId = p.id AND userId = ?) THEN 1 ELSE 0 END AS isLiked,
                CASE WHEN ? IS NOT NULL AND EXISTS (SELECT 1 FROM reposts WHERE postId = p.id AND userId = ?) THEN 1 ELSE 0 END AS isReposted,
                CASE WHEN ? IS NOT NULL AND EXISTS (SELECT 1 FROM bookmarks WHERE postId = p.id AND userId = ?) THEN 1 ELSE 0 END AS isBookmarked,
                CASE WHEN ? IS NOT NULL AND EXISTS (SELECT 1 FROM followers WHERE followerId = ? AND followingId = u.id) THEN 1 ELSE 0 END AS isFollowing
            FROM posts p
            JOIN users u ON p.userId = u.id
            ORDER BY p.createdAt DESC
        `).all(userId, userId, userId, userId, userId, userId, userId, userId);

        const mapped = posts.map((p) => ({
            ...p,
            isLiked: !!p.isLiked,
            isReposted: !!p.isReposted,
            isBookmarked: !!p.isBookmarked,
            isFollowing: !!p.isFollowing
        }));

        res.json({
            success: true,
            message: "Feed retrieved successfully.",
            data: { posts: mapped }
        });
    } catch (error) {
        console.error("getFeed Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const searchPosts = (req, res) => {
    try {
        const { q } = req.query;

        if (!q || typeof q !== "string" || q.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: "Search query is required.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        const pattern = `%${q.trim()}%`;

        const posts = db.prepare(`
            SELECT p.*, u.fullName, u.username, u.profileImage,
                CASE WHEN ? IS NOT NULL AND EXISTS (SELECT 1 FROM bookmarks WHERE postId = p.id AND userId = ?) THEN 1 ELSE 0 END AS isBookmarked
            FROM posts p
            JOIN users u ON p.userId = u.id
            WHERE p.content LIKE ? COLLATE NOCASE
               OR u.fullName LIKE ? COLLATE NOCASE
               OR u.username LIKE ? COLLATE NOCASE
            ORDER BY p.createdAt DESC
            LIMIT 20
        `).all(req.user?.id, req.user?.id, pattern, pattern, pattern);

        res.json({
            success: true,
            message: "Posts search completed successfully.",
            data: { posts }
        });
    } catch (error) {
        console.error("searchPosts Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

module.exports = {
    createPost,
    getPosts,
    getPost,
    getUserPosts,
    updatePost,
    deletePost,
    getFeed,
    searchPosts
};
