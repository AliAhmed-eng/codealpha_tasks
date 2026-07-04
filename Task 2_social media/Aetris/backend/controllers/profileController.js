const db = require("../database/db");

const getProfile = (req, res) => {
    try {
        const { id } = req.params;

        const user = db.prepare(
            "SELECT id, fullName, username, email, bio, profileImage, coverImage, location, website, timezone, createdAt FROM users WHERE id = ?"
        ).get(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        const followersCount = db.prepare(
            "SELECT COUNT(*) AS count FROM followers WHERE followingId = ?"
        ).get(id).count;

        const followingCount = db.prepare(
            "SELECT COUNT(*) AS count FROM followers WHERE followerId = ?"
        ).get(id).count;

        let isFollowing = false;
        let mutualFollowersCount = 0;
        if (req.user) {
            const follow = db.prepare(
                "SELECT id FROM followers WHERE followerId = ? AND followingId = ?"
            ).get(req.user.id, id);
            isFollowing = !!follow;

            if (Number(req.user.id) !== Number(id)) {
                const mutual = db.prepare(`
                    SELECT COUNT(*) AS count
                    FROM followers f_profile
                    JOIN followers f_current ON f_profile.followerId = f_current.followingId
                    WHERE f_profile.followingId = ? AND f_current.followerId = ?
                `).get(id, req.user.id);
                mutualFollowersCount = mutual.count;
            }
        }

        res.json({
            success: true,
            message: "User retrieved successfully.",
            data: {
                user: {
                    ...user,
                    followersCount,
                    followingCount,
                    isFollowing,
                    mutualFollowersCount
                }
            }
        });

    } catch (error) {
        console.error("getProfile Error:", error.message);

        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const updateProfile = (req, res) => {
    try {
        const { fullName, bio, profileImage, coverImage, location, website, timezone, username: newUsername } = req.body;

        if (fullName !== undefined && (typeof fullName !== "string" || fullName.trim().length === 0)) {
            return res.status(400).json({
                success: false,
                message: "Full name cannot be empty.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        if (bio !== undefined && typeof bio !== "string") {
            return res.status(400).json({
                success: false,
                message: "Bio must be a string.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        if (profileImage !== undefined && typeof profileImage !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid profile image.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        if (coverImage !== undefined && typeof coverImage !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid cover image.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        if (timezone !== undefined && (typeof timezone !== "string" || !timezone.trim())) {
            return res.status(400).json({
                success: false,
                message: "Invalid timezone.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        if (newUsername !== undefined) {
            if (typeof newUsername !== "string" || newUsername.trim().length < 3) {
                return res.status(400).json({
                    success: false,
                    message: "Username must be at least 3 characters.",
                    error: { code: "VALIDATION_ERROR" }
                });
            }
            const existing = db.prepare("SELECT id FROM users WHERE username = ? AND id != ?").get(newUsername.trim(), req.user.id);
            if (existing) {
                return res.status(409).json({
                    success: false,
                    message: "Username already taken.",
                    error: { code: "CONFLICT" }
                });
            }
        }

        const updates = {};
        if (fullName !== undefined) updates.fullName = fullName.trim();
        if (bio !== undefined) updates.bio = bio;
        if (profileImage !== undefined) updates.profileImage = profileImage;
        if (coverImage !== undefined) updates.coverImage = coverImage;
        if (location !== undefined) updates.location = location;
        if (website !== undefined) updates.website = website;
        if (timezone !== undefined) updates.timezone = timezone.trim();
        if (newUsername !== undefined) updates.username = newUsername.trim();

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided to update.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        const setClauses = Object.keys(updates).map((key) => `${key} = ?`).join(", ");
        const values = Object.values(updates);

        db.prepare(
            `UPDATE users SET ${setClauses} WHERE id = ?`
        ).run(...values, req.user.id);

        const user = db.prepare(`
            SELECT id, fullName, username, email, bio, profileImage, coverImage, location, website, timezone, createdAt,
                (SELECT COUNT(*) FROM followers WHERE followingId = users.id) AS followersCount,
                (SELECT COUNT(*) FROM followers WHERE followerId = users.id) AS followingCount
            FROM users WHERE id = ?
        `).get(req.user.id);

        res.json({
            success: true,
            message: "Profile updated successfully.",
            data: { user }
        });

    } catch (error) {
        console.error("updateProfile Error:", error.message);

        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const searchUsers = (req, res) => {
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

        const users = db.prepare(`
            SELECT id, fullName, username, profileImage,
                (SELECT COUNT(*) FROM followers WHERE followingId = users.id) AS followersCount
            FROM users
            WHERE fullName LIKE ? COLLATE NOCASE OR username LIKE ? COLLATE NOCASE
            ORDER BY followersCount DESC
            LIMIT 20
        `).all(pattern, pattern);

        res.json({
            success: true,
            message: "Search completed successfully.",
            data: { users }
        });

    } catch (error) {
        console.error("searchUsers Error:", error.message);

        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

module.exports = { getProfile, updateProfile, searchUsers };
