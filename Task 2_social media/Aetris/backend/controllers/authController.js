const db = require("../database/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const register = async (req, res) => {
    try {
        const { fullName, username, email, password, timezone } = req.body;

        if (!fullName || !username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email format.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        if (username.length < 3) {
            return res.status(400).json({
                success: false,
                message: "Username must be at least 3 characters.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        const existingUser = db.prepare(
            "SELECT id FROM users WHERE email = ? OR username = ?"
        ).get(email, username);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "A user with this email or username already exists.",
                error: { code: "CONFLICT" }
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const tz = timezone || 'UTC';
        db.prepare(`
            INSERT INTO users (fullName, username, email, password, timezone)
            VALUES (?, ?, ?, ?, ?)
        `).run(fullName, username, email, hashedPassword, tz);

        res.status(201).json({
            success: true,
            message: "Registration successful.",
            data: {}
        });

    } catch (error) {
        console.error("Register Error:", error.message);

        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const login = async (req, res) => {
    try {
        const { email, username, password } = req.body;
        console.log(`[Login] Attempt ${email ? "email: " + email : "username: " + username}`);

        if ((!email && !username) || !password) {
            console.log("[Login] Validation failed: missing fields");
            return res.status(400).json({
                success: false,
                message: "Email or username and password are required.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        let user;
        if (email) {
            user = db.prepare(
                "SELECT id, fullName, username, email, password, bio, profileImage, coverImage, location, website, timezone, createdAt FROM users WHERE email = ?"
            ).get(email);
        } else {
            user = db.prepare(
                "SELECT id, fullName, username, email, password, bio, profileImage, coverImage, location, website, timezone, createdAt FROM users WHERE username = ?"
            ).get(username);
        }

        if (!user) {
            console.log("[Login] User not found");
            return res.status(404).json({
                success: false,
                message: "User not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        console.log("[Login] User found, comparing password");
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            console.log("[Login] Password mismatch");
            return res.status(401).json({
                success: false,
                message: "Invalid credentials.",
                error: { code: "INVALID_CREDENTIALS" }
            });
        }

        console.log("[Login] Password matched, generating token");
        const token = jwt.sign(
            { id: user.id, username: user.username, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        const followersCount = db.prepare(
            "SELECT COUNT(*) AS count FROM followers WHERE followingId = ?"
        ).get(user.id).count;

        const followingCount = db.prepare(
            "SELECT COUNT(*) AS count FROM followers WHERE followerId = ?"
        ).get(user.id).count;

        console.log("[Login] Success for user:", user.id);
        res.json({
            success: true,
            message: "Login successful.",
            data: {
                token,
                user: {
                    id: user.id,
                    fullName: user.fullName,
                    username: user.username,
                    email: user.email,
                    bio: user.bio,
                    profileImage: user.profileImage,
                    coverImage: user.coverImage,
                    location: user.location,
                    website: user.website,
                    timezone: user.timezone,
                    createdAt: user.createdAt,
                    followersCount,
                    followingCount
                }
            }
        });

    } catch (error) {
        console.error("[Login] Error:", error.message, error.stack);

        if (res.headersSent) {
            console.error("[Login] Headers already sent, cannot send error response");
            return;
        }

        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const getMe = (req, res) => {
    try {
        const user = db.prepare(
            "SELECT id, fullName, username, email, bio, profileImage, coverImage, location, website, timezone, createdAt FROM users WHERE id = ?"
        ).get(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        const followersCount = db.prepare(
            "SELECT COUNT(*) AS count FROM followers WHERE followingId = ?"
        ).get(req.user.id).count;

        const followingCount = db.prepare(
            "SELECT COUNT(*) AS count FROM followers WHERE followerId = ?"
        ).get(req.user.id).count;

        res.json({
            success: true,
            message: "User retrieved successfully.",
            data: {
                user: {
                    ...user,
                    followersCount,
                    followingCount
                }
            }
        });

    } catch (error) {
        console.error("getMe Error:", error.message);

        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

module.exports = {
    register,
    login,
    getMe
};