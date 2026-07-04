const db = require("../database/db");
const { getIO } = require("../socket/socketManager");

const followUser = (req, res) => {
    try {
        const { id } = req.params;
        const followerId = req.user.id;

        if (Number(id) === followerId) {
            return res.status(400).json({
                success: false,
                message: "You cannot follow yourself.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        const targetUser = db.prepare("SELECT id, fullName, username FROM users WHERE id = ?").get(id);
        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        const existing = db.prepare(
            "SELECT id FROM followers WHERE followerId = ? AND followingId = ?"
        ).get(followerId, Number(id));

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Already following this user.",
                error: { code: "CONFLICT" }
            });
        }

        db.prepare(
            "INSERT INTO followers (followerId, followingId) VALUES (?, ?)"
        ).run(followerId, Number(id));

        const followersCount = db.prepare(
            "SELECT COUNT(*) AS count FROM followers WHERE followingId = ?"
        ).get(Number(id)).count;

        const followingCount = db.prepare(
            "SELECT COUNT(*) AS count FROM followers WHERE followerId = ?"
        ).get(Number(id)).count;

        const follower = db.prepare("SELECT id, fullName, username, profileImage FROM users WHERE id = ?").get(followerId);

        const notifResult = db.prepare(
            "INSERT INTO notifications (recipientId, senderId, type, message) VALUES (?, ?, 'follow', ?)"
        ).run(Number(id), followerId, `${follower.fullName} started following you.`);

        const notification = db.prepare("SELECT * FROM notifications WHERE id = ?").get(notifResult.lastInsertRowid);

        try {
            const io = getIO();
            io.to(`user:${Number(id)}`).emit("notification:new", {
                ...notification,
                sender: { id: follower.id, fullName: follower.fullName, username: follower.username, profileImage: follower.profileImage }
            });
        } catch { }

        res.status(201).json({
            success: true,
            message: "User followed successfully.",
            data: { isFollowing: true, followersCount, followingCount }
        });
    } catch (error) {
        console.error("followUser Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const unfollowUser = (req, res) => {
    try {
        const { id } = req.params;
        const followerId = req.user.id;

        if (Number(id) === followerId) {
            return res.status(400).json({
                success: false,
                message: "You cannot unfollow yourself.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        const targetUser = db.prepare("SELECT id FROM users WHERE id = ?").get(id);
        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        const existing = db.prepare(
            "SELECT id FROM followers WHERE followerId = ? AND followingId = ?"
        ).get(followerId, Number(id));

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Not following this user.",
                error: { code: "NOT_FOUND" }
            });
        }

        db.prepare(
            "DELETE FROM followers WHERE followerId = ? AND followingId = ?"
        ).run(followerId, Number(id));

        const followersCount = db.prepare(
            "SELECT COUNT(*) AS count FROM followers WHERE followingId = ?"
        ).get(Number(id)).count;

        const followingCount = db.prepare(
            "SELECT COUNT(*) AS count FROM followers WHERE followerId = ?"
        ).get(Number(id)).count;

        res.json({
            success: true,
            message: "User unfollowed successfully.",
            data: { isFollowing: false, followersCount, followingCount }
        });
    } catch (error) {
        console.error("unfollowUser Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const getFollowers = (req, res) => {
    try {
        const { id } = req.params;

        const user = db.prepare("SELECT id FROM users WHERE id = ?").get(id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        const followers = db.prepare(`
            SELECT u.id, u.fullName, u.username, u.profileImage, u.bio
            FROM followers f
            JOIN users u ON u.id = f.followerId
            WHERE f.followingId = ?
            ORDER BY f.createdAt DESC
        `).all(Number(id));

        if (req.user) {
            const followerIds = followers.map(f => f.id);
            if (followerIds.length > 0) {
                const placeholders = followerIds.map(() => '?').join(',');
                const follows = db.prepare(
                    `SELECT followingId FROM followers WHERE followerId = ? AND followingId IN (${placeholders})`
                ).all(req.user.id, ...followerIds);
                const followingSet = new Set(follows.map(f => f.followingId));
                followers.forEach(f => { f.isFollowing = followingSet.has(f.id); });
            }
        } else {
            followers.forEach(f => { f.isFollowing = false; });
        }

        res.json({
            success: true,
            message: "Followers retrieved successfully.",
            data: { followers }
        });
    } catch (error) {
        console.error("getFollowers Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const getFollowing = (req, res) => {
    try {
        const { id } = req.params;

        const user = db.prepare("SELECT id FROM users WHERE id = ?").get(id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        const following = db.prepare(`
            SELECT u.id, u.fullName, u.username, u.profileImage, u.bio
            FROM followers f
            JOIN users u ON u.id = f.followingId
            WHERE f.followerId = ?
            ORDER BY f.createdAt DESC
        `).all(Number(id));

        if (req.user) {
            const followingIds = following.map(f => f.id);
            if (followingIds.length > 0) {
                const placeholders = followingIds.map(() => '?').join(',');
                const follows = db.prepare(
                    `SELECT followingId FROM followers WHERE followerId = ? AND followingId IN (${placeholders})`
                ).all(req.user.id, ...followingIds);
                const followingSet = new Set(follows.map(f => f.followingId));
                following.forEach(f => { f.isFollowing = followingSet.has(f.id); });
            }
        } else {
            following.forEach(f => { f.isFollowing = false; });
        }

        res.json({
            success: true,
            message: "Following retrieved successfully.",
            data: { following }
        });
    } catch (error) {
        console.error("getFollowing Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const getMutualFollowers = (req, res) => {
    try {
        const { id } = req.params;

        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required.",
                error: { code: "UNAUTHORIZED" }
            });
        }

        if (Number(id) === req.user.id) {
            return res.json({
                success: true,
                message: "Mutual followers retrieved successfully.",
                data: { mutualFollowers: [], totalCount: 0 }
            });
        }

        const user = db.prepare("SELECT id FROM users WHERE id = ?").get(id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        const mutualFollowers = db.prepare(`
            SELECT u.id, u.fullName, u.username, u.profileImage, u.bio
            FROM followers f_profile
            JOIN followers f_current ON f_profile.followerId = f_current.followingId
            JOIN users u ON u.id = f_profile.followerId
            WHERE f_profile.followingId = ? AND f_current.followerId = ?
            ORDER BY u.fullName ASC
        `).all(id, req.user.id);

        const followerIds = mutualFollowers.map(f => f.id);
        if (followerIds.length > 0) {
            const placeholders = followerIds.map(() => '?').join(',');
            const follows = db.prepare(
                `SELECT followingId FROM followers WHERE followerId = ? AND followingId IN (${placeholders})`
            ).all(req.user.id, ...followerIds);
            const followingSet = new Set(follows.map(f => f.followingId));
            mutualFollowers.forEach(f => { f.isFollowing = followingSet.has(f.id); });
        }

        res.json({
            success: true,
            message: "Mutual followers retrieved successfully.",
            data: { mutualFollowers, totalCount: mutualFollowers.length }
        });
    } catch (error) {
        console.error("getMutualFollowers Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

module.exports = { followUser, unfollowUser, getFollowers, getFollowing, getMutualFollowers };
