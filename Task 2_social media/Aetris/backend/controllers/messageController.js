const db = require("../database/db");
const { getIO } = require("../socket/socketManager");

const getConversations = (req, res) => {
    try {
        const conversations = db.prepare(`
            SELECT c.id, c.lastMessage, c.lastMessageAt, c.lastSenderId,
                   cp2.userId as otherUserId,
                   u.fullName as otherFullName, u.username as otherUsername,
                   u.profileImage as otherProfileImage, u.online as otherOnline, u.lastSeen as otherLastSeen,
                   (SELECT COUNT(*) FROM messages m
                    WHERE m.conversationId = c.id AND m.senderId != ? AND m.seen = 0) as unreadCount
            FROM conversations c
            JOIN conversation_participants cp ON cp.conversationId = c.id AND cp.userId = ?
            JOIN conversation_participants cp2 ON cp2.conversationId = c.id AND cp2.userId != ?
            JOIN users u ON u.id = cp2.userId
            ORDER BY c.lastMessageAt DESC
        `).all(req.user.id, req.user.id, req.user.id);

        res.json({
            success: true,
            data: { conversations }
        });
    } catch (error) {
        console.error("getConversations Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const getOrCreateConversation = (req, res) => {
    try {
        const { userId: otherUserId } = req.body;

        if (Number(otherUserId) === req.user.id) {
            return res.status(400).json({
                success: false,
                message: "Cannot chat with yourself.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        const targetUser = db.prepare("SELECT id FROM users WHERE id = ?").get(otherUserId);
        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
                error: { code: "NOT_FOUND" }
            });
        }

        const existing = db.prepare(`
            SELECT c.id FROM conversations c
            JOIN conversation_participants cp1 ON cp1.conversationId = c.id AND cp1.userId = ?
            JOIN conversation_participants cp2 ON cp2.conversationId = c.id AND cp2.userId = ?
            WHERE (SELECT COUNT(*) FROM conversation_participants WHERE conversationId = c.id) = 2
        `).get(req.user.id, Number(otherUserId));

        if (existing) {
            const conversation = db.prepare(`
                SELECT c.*, u.fullName as otherFullName, u.username as otherUsername,
                       u.profileImage as otherProfileImage, u.online as otherOnline, u.lastSeen as otherLastSeen
                FROM conversations c
                JOIN conversation_participants cp ON cp.conversationId = c.id AND cp.userId != ?
                JOIN users u ON u.id = cp.userId
                WHERE c.id = ?
            `).get(req.user.id, existing.id);

            return res.json({
                success: true,
                message: "Conversation found.",
                data: { conversation, isNew: false }
            });
        }

        const result = db.prepare(
            "INSERT INTO conversations (lastMessage, lastMessageAt) VALUES ('', CURRENT_TIMESTAMP)"
        ).run();

        const conversationId = result.lastInsertRowid;

        db.prepare(
            "INSERT INTO conversation_participants (conversationId, userId) VALUES (?, ?)"
        ).run(conversationId, req.user.id);

        db.prepare(
            "INSERT INTO conversation_participants (conversationId, userId) VALUES (?, ?)"
        ).run(conversationId, Number(otherUserId));

        const conversation = db.prepare(`
            SELECT c.*, u.fullName as otherFullName, u.username as otherUsername,
                   u.profileImage as otherProfileImage, u.online as otherOnline, u.lastSeen as otherLastSeen
            FROM conversations c
            JOIN users u ON u.id = ?
            WHERE c.id = ?
        `).get(Number(otherUserId), conversationId);

        res.status(201).json({
            success: true,
            message: "Conversation created.",
            data: { conversation, isNew: true }
        });
    } catch (error) {
        console.error("getOrCreateConversation Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const getMessages = (req, res) => {
    try {
        const { conversationId } = req.params;
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 50));
        const offset = (page - 1) * limit;

        const participant = db.prepare(
            "SELECT id FROM conversation_participants WHERE conversationId = ? AND userId = ?"
        ).get(conversationId, req.user.id);

        if (!participant) {
            return res.status(403).json({
                success: false,
                message: "Not a participant of this conversation.",
                error: { code: "FORBIDDEN" }
            });
        }

        const total = db.prepare(
            "SELECT COUNT(*) as count FROM messages WHERE conversationId = ?"
        ).get(conversationId).count;

        const messages = db.prepare(`
            SELECT m.*, u.fullName as senderFullName, u.username as senderUsername,
                   u.profileImage as senderProfileImage
            FROM messages m
            JOIN users u ON u.id = m.senderId
            WHERE m.conversationId = ?
            ORDER BY m.createdAt DESC
            LIMIT ? OFFSET ?
        `).all(conversationId, limit, offset);

        const messageIds = messages.map((message) => message.id);
        const reactionsByMessageId = {};

        if (messageIds.length > 0) {
            const placeholders = messageIds.map(() => "?").join(",");
            const reactions = db.prepare(`
                SELECT mr.id, mr.messageId, mr.userId, mr.emoji, mr.createdAt,
                       u.fullName, u.username, u.profileImage
                FROM message_reactions mr
                JOIN users u ON u.id = mr.userId
                WHERE mr.messageId IN (${placeholders})
                ORDER BY mr.createdAt ASC
            `).all(...messageIds);

            for (const reaction of reactions) {
                if (!reactionsByMessageId[reaction.messageId]) {
                    reactionsByMessageId[reaction.messageId] = [];
                }
                reactionsByMessageId[reaction.messageId].push(reaction);
            }
        }

        const messagesWithReactions = messages.map((message) => ({
            ...message,
            reactions: reactionsByMessageId[message.id] || []
        }));

        db.prepare(
            "UPDATE messages SET seen = 1 WHERE conversationId = ? AND senderId != ? AND seen = 0"
        ).run(conversationId, req.user.id);

        try {
            const io = getIO();
            io.to(`user:${req.user.id}`).emit("messages:seen", { conversationId, userId: req.user.id });
        } catch { }

        res.json({
            success: true,
            data: {
                messages: messagesWithReactions.reverse(),
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error("getMessages Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

const getUnreadConversationsCount = (req, res) => {
    try {
        const count = db.prepare(`
            SELECT COUNT(*) as count FROM conversations c
            JOIN conversation_participants cp ON cp.conversationId = c.id AND cp.userId = ?
            WHERE EXISTS (
                SELECT 1 FROM messages m
                WHERE m.conversationId = c.id AND m.senderId != ? AND m.seen = 0
            )
        `).get(req.user.id, req.user.id).count;

        res.json({
            success: true,
            data: { count }
        });
    } catch (error) {
        console.error("getUnreadConversationsCount Error:", error.message);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred.",
            error: { message: error.message }
        });
    }
};

module.exports = { getConversations, getOrCreateConversation, getMessages, getUnreadConversationsCount };
