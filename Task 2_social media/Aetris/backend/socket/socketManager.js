const jwt = require("jsonwebtoken");
const db = require("../database/db");

let io;

function initSocket(httpServer) {
    const { Server } = require("socket.io");

    io = new Server(httpServer, {
        cors: {
            origin: process.env.CORS_ORIGIN || "http://localhost:5173",
            credentials: true
        }
    });

    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth?.token;
            if (!token) {
                return next(new Error("Authentication required"));
            }
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            socket.userId = decoded.id;
            next();
        } catch {
            next(new Error("Invalid token"));
        }
    });

    io.on("connection", (socket) => {
        const userId = socket.userId;
        socket.join(`user:${userId}`);

        db.prepare("UPDATE users SET online = 1 WHERE id = ?").run(userId);
        io.emit("user:online", { userId });

        socket.on("disconnect", () => {
            db.prepare("UPDATE users SET online = 0, lastSeen = CURRENT_TIMESTAMP WHERE id = ?").run(userId);
            io.emit("user:offline", { userId });
        });

        socket.on("message:send", (data) => {
            const { conversationId, text, image, voice } = data;
            try {
                const result = db.prepare(
                    "INSERT INTO messages (conversationId, senderId, text, image, voice, delivered) VALUES (?, ?, ?, ?, ?, 1)"
                ).run(conversationId, userId, text || "", image || "", voice || "");

                const message = db.prepare("SELECT * FROM messages WHERE id = ?").get(result.lastInsertRowid);

                const lastMsg = voice ? "Voice message" : (image ? "Image" : text);
                db.prepare(
                    "UPDATE conversations SET lastMessage = ?, lastMessageAt = CURRENT_TIMESTAMP, lastSenderId = ? WHERE id = ?"
                ).run(lastMsg, userId, conversationId);

                const participants = db.prepare(
                    "SELECT userId FROM conversation_participants WHERE conversationId = ? AND userId != ?"
                ).all(conversationId, userId);

                const sender = db.prepare(
                    "SELECT id, fullName, username, profileImage FROM users WHERE id = ?"
                ).get(userId);

                const enriched = { ...message, sender };

                io.to(`conversation:${conversationId}`).emit("message:new", enriched);

                for (const p of participants) {
                    const unreadCount = db.prepare(`
                        SELECT COUNT(*) as count FROM messages
                        WHERE conversationId = ? AND senderId != ? AND seen = 0
                    `).get(conversationId, p.userId).count;

                    io.to(`user:${p.userId}`).emit("conversation:update", {
                        conversationId,
                        lastMessage: enriched,
                        unreadCount
                    });

                    if (userId !== p.userId) {
                        const notification = db.prepare(
                            "INSERT INTO notifications (recipientId, senderId, type, message, relatedId) VALUES (?, ?, 'message', ?, ?)"
                        ).run(
                            p.userId,
                            userId,
                            `${sender.fullName} sent you a message.`,
                            conversationId
                        );

                        const notif = db.prepare("SELECT * FROM notifications WHERE id = ?").get(notification.lastInsertRowid);

                        io.to(`user:${p.userId}`).emit("notification:new", {
                            ...notif,
                            sender
                        });
                    }
                }
            } catch (err) {
                socket.emit("message:error", { error: err.message });
            }
        });

        socket.on("message:seen", (data) => {
            const { conversationId } = data;
            db.prepare(
                "UPDATE messages SET seen = 1 WHERE conversationId = ? AND senderId != ? AND seen = 0"
            ).run(conversationId, userId);

            io.to(`conversation:${conversationId}`).emit("messages:seen", {
                conversationId,
                userId
            });
        });

        socket.on("message:react", (data) => {
            const { messageId, emoji } = data;
            try {
                const msg = db.prepare("SELECT conversationId FROM messages WHERE id = ?").get(messageId);
                if (!msg) return;

                const existing = db.prepare(
                    "SELECT * FROM message_reactions WHERE messageId = ? AND userId = ?"
                ).get(messageId, userId);

                if (existing) {
                    if (existing.emoji === emoji) {
                        db.prepare("DELETE FROM message_reactions WHERE id = ?").run(existing.id);
                    } else {
                        db.prepare("UPDATE message_reactions SET emoji = ? WHERE id = ?").run(emoji, existing.id);
                    }
                } else {
                    db.prepare(
                        "INSERT INTO message_reactions (messageId, userId, emoji) VALUES (?, ?, ?)"
                    ).run(messageId, userId, emoji);
                }

                const reactions = db.prepare(`
                    SELECT mr.emoji, mr.userId, u.fullName, u.username, u.profileImage
                    FROM message_reactions mr
                    JOIN users u ON mr.userId = u.id
                    WHERE mr.messageId = ?
                `).all(messageId);

                io.to(`conversation:${msg.conversationId}`).emit("message:reaction:update", {
                    messageId,
                    reactions
                });
            } catch (err) {
                socket.emit("message:error", { error: err.message });
            }
        });

        socket.on("typing:start", (data) => {
            const { conversationId } = data;
            socket.to(`conversation:${conversationId}`).emit("typing:start", {
                conversationId,
                userId
            });
        });

        socket.on("typing:stop", (data) => {
            const { conversationId } = data;
            socket.to(`conversation:${conversationId}`).emit("typing:stop", {
                conversationId,
                userId
            });
        });

        socket.on("conversation:join", (data) => {
            const { conversationId } = data;
            socket.join(`conversation:${conversationId}`);
        });

        socket.on("conversation:leave", (data) => {
            const { conversationId } = data;
            socket.leave(`conversation:${conversationId}`);
        });
    });

    return io;
}

function getIO() {
    if (!io) {
        throw new Error("Socket.io not initialized");
    }
    return io;
}

module.exports = { initSocket, getIO };
