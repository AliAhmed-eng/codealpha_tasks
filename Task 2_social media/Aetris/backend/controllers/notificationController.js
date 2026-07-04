const db = require("../database/db");

const getNotifications = (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 20));
        const offset = (page - 1) * limit;

        const total = db.prepare(
            "SELECT COUNT(*) as count FROM notifications WHERE recipientId = ?"
        ).get(req.user.id).count;

        const notifications = db.prepare(`
            SELECT n.*, u.id as senderId, u.fullName as senderFullName,
                   u.username as senderUsername, u.profileImage as senderProfileImage
            FROM notifications n
            JOIN users u ON u.id = n.senderId
            WHERE n.recipientId = ?
            ORDER BY n.createdAt DESC
            LIMIT ? OFFSET ?
        `).all(req.user.id, limit, offset);

        const unreadCount = db.prepare(
            "SELECT COUNT(*) as count FROM notifications WHERE recipientId = ? AND isRead = 0"
        ).get(req.user.id).count;

        res.json({
            success: true,
            data: {
                notifications,
                unreadCount,
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error("getNotifications Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const getUnreadCount = (req, res) => {
    try {
        const unreadCount = db.prepare(
            "SELECT COUNT(*) as count FROM notifications WHERE recipientId = ? AND isRead = 0"
        ).get(req.user.id).count;

        res.json({
            success: true,
            data: { unreadCount }
        });
    } catch (error) {
        console.error("getUnreadCount Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const markAsRead = (req, res) => {
    try {
        const { id } = req.params;

        if (id === "all") {
            db.prepare(
                "UPDATE notifications SET isRead = 1 WHERE recipientId = ? AND isRead = 0"
            ).run(req.user.id);
        } else {
            const notification = db.prepare(
                "SELECT * FROM notifications WHERE id = ? AND recipientId = ?"
            ).get(id, req.user.id);

            if (!notification) {
                return res.status(404).json({
                    success: false,
                    message: "Notification not found.",
                    error: { code: "NOT_FOUND" }
                });
            }

            db.prepare("UPDATE notifications SET isRead = 1 WHERE id = ?").run(id);
        }

        const unreadCount = db.prepare(
            "SELECT COUNT(*) as count FROM notifications WHERE recipientId = ? AND isRead = 0"
        ).get(req.user.id).count;

        res.json({
            success: true,
            message: "Notifications marked as read.",
            data: { unreadCount }
        });
    } catch (error) {
        console.error("markAsRead Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const deleteNotification = (req, res) => {
    try {
        const { id } = req.params;

        const result = db.prepare(
            "DELETE FROM notifications WHERE id = ? AND recipientId = ?"
        ).run(id, req.user.id);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Notification not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        res.json({
            success: true,
            message: "Notification deleted."
        });
    } catch (error) {
        console.error("deleteNotification Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

module.exports = { getNotifications, getUnreadCount, markAsRead, deleteNotification };
