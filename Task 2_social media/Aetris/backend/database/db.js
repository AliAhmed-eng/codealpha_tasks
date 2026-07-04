const path = require("path");
const Database = require("better-sqlite3");

const dbPath = path.join(__dirname, "aetris.db");
const db = new Database(dbPath);

db.prepare(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fullName TEXT NOT NULL,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        bio TEXT DEFAULT '',
        profileImage TEXT DEFAULT '',
        coverImage TEXT DEFAULT '',
        location TEXT DEFAULT '',
        website TEXT DEFAULT '',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`).run();

// Migration: add new columns to users if they don't exist
const tableInfo = db.prepare("PRAGMA table_info(users)").all();
const existingColumns = tableInfo.map(col => col.name);
const newColumns = ['coverImage', 'location', 'website', 'online', 'timezone', 'lastSeen'];
newColumns.forEach(col => {
    if (!existingColumns.includes(col)) {
        let type;
        if (col === 'online') type = 'INTEGER DEFAULT 0';
        else if (col === 'timezone') type = "TEXT DEFAULT 'UTC'";
        else if (col === 'lastSeen') type = 'DATETIME';
        else type = "TEXT DEFAULT ''";
        db.prepare(`ALTER TABLE users ADD COLUMN ${col} ${type}`).run();
    }
});

db.prepare(`
    CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER NOT NULL,
        content TEXT NOT NULL,
        image TEXT DEFAULT '',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    )
`).run();

db.prepare(`
    CREATE INDEX IF NOT EXISTS idx_posts_userId ON posts(userId)
`).run();

db.prepare(`
    CREATE INDEX IF NOT EXISTS idx_posts_createdAt ON posts(createdAt)
`).run();

db.prepare(`
    CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        postId INTEGER NOT NULL,
        userId INTEGER NOT NULL,
        content TEXT NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    )
`).run();

db.prepare(`
    CREATE INDEX IF NOT EXISTS idx_comments_postId ON comments(postId)
`).run();

db.prepare(`
    CREATE INDEX IF NOT EXISTS idx_comments_createdAt ON comments(createdAt)
`).run();

// Add parentCommentId column for replies if not exists
const commentCols = db.prepare("PRAGMA table_info(comments)").all();
if (!commentCols.some(col => col.name === 'parentCommentId')) {
    db.prepare("ALTER TABLE comments ADD COLUMN parentCommentId INTEGER DEFAULT NULL").run();
    db.prepare("CREATE INDEX IF NOT EXISTS idx_comments_parentCommentId ON comments(parentCommentId)").run();
}

db.prepare(`
    CREATE TABLE IF NOT EXISTS likes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        postId INTEGER NOT NULL,
        userId INTEGER NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE(postId, userId)
    )
`).run();

db.prepare(`CREATE INDEX IF NOT EXISTS idx_likes_postId ON likes(postId)`).run();
db.prepare(`CREATE INDEX IF NOT EXISTS idx_likes_userId ON likes(userId)`).run();

db.prepare(`
    CREATE TABLE IF NOT EXISTS followers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        followerId INTEGER NOT NULL,
        followingId INTEGER NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (followerId) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (followingId) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE(followerId, followingId)
    )
`).run();

db.prepare(`CREATE INDEX IF NOT EXISTS idx_followers_followerId ON followers(followerId)`).run();
db.prepare(`CREATE INDEX IF NOT EXISTS idx_followers_followingId ON followers(followingId)`).run();

db.prepare(`CREATE INDEX IF NOT EXISTS idx_users_fullName ON users(fullName)`).run();
db.prepare(`CREATE INDEX IF NOT EXISTS idx_users_username ON users(username)`).run();

db.prepare(`
    CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        recipientId INTEGER NOT NULL,
        senderId INTEGER NOT NULL,
        type TEXT NOT NULL DEFAULT 'follow',
        message TEXT NOT NULL,
        relatedId INTEGER DEFAULT NULL,
        isRead INTEGER DEFAULT 0,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (recipientId) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (senderId) REFERENCES users(id) ON DELETE CASCADE
    )
`).run();

db.prepare(`CREATE INDEX IF NOT EXISTS idx_notifications_recipientId ON notifications(recipientId)`).run();
db.prepare(`CREATE INDEX IF NOT EXISTS idx_notifications_isRead ON notifications(isRead)`).run();
db.prepare(`CREATE INDEX IF NOT EXISTS idx_notifications_createdAt ON notifications(createdAt)`).run();

// Add commentId column for comment_like notifications if not exists
const notificationCols = db.prepare("PRAGMA table_info(notifications)").all();
if (!notificationCols.some(col => col.name === 'commentId')) {
    db.prepare("ALTER TABLE notifications ADD COLUMN commentId INTEGER DEFAULT NULL").run();
    db.prepare("CREATE INDEX IF NOT EXISTS idx_notifications_commentId ON notifications(commentId)").run();
}

db.prepare(`
    CREATE TABLE IF NOT EXISTS conversations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lastMessage TEXT DEFAULT '',
        lastMessageAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        lastSenderId INTEGER DEFAULT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`).run();

db.prepare(`
    CREATE TABLE IF NOT EXISTS conversation_participants (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        conversationId INTEGER NOT NULL,
        userId INTEGER NOT NULL,
        FOREIGN KEY (conversationId) REFERENCES conversations(id) ON DELETE CASCADE,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE(conversationId, userId)
    )
`).run();

db.prepare(`CREATE INDEX IF NOT EXISTS idx_cp_conversationId ON conversation_participants(conversationId)`).run();
db.prepare(`CREATE INDEX IF NOT EXISTS idx_cp_userId ON conversation_participants(userId)`).run();

db.prepare(`
    CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        conversationId INTEGER NOT NULL,
        senderId INTEGER NOT NULL,
        text TEXT NOT NULL DEFAULT '',
        image TEXT DEFAULT '',
        seen INTEGER DEFAULT 0,
        delivered INTEGER DEFAULT 0,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (conversationId) REFERENCES conversations(id) ON DELETE CASCADE,
        FOREIGN KEY (senderId) REFERENCES users(id) ON DELETE CASCADE
    )
`).run();

db.prepare(`CREATE INDEX IF NOT EXISTS idx_messages_conversationId ON messages(conversationId)`).run();
db.prepare(`CREATE INDEX IF NOT EXISTS idx_messages_senderId ON messages(senderId)`).run();
db.prepare(`CREATE INDEX IF NOT EXISTS idx_messages_createdAt ON messages(createdAt)`).run();

// Add voice column to messages if not exists
const msgCols = db.prepare("PRAGMA table_info(messages)").all();
if (!msgCols.some(col => col.name === 'voice')) {
    db.prepare("ALTER TABLE messages ADD COLUMN voice TEXT DEFAULT ''").run();
}

// Add isPinned column to comments if not exists
if (!commentCols.some(col => col.name === 'isPinned')) {
    db.prepare("ALTER TABLE comments ADD COLUMN isPinned INTEGER DEFAULT 0").run();
    db.prepare("CREATE INDEX IF NOT EXISTS idx_comments_isPinned ON comments(isPinned)").run();
}

db.prepare(`
    CREATE TABLE IF NOT EXISTS comment_likes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        commentId INTEGER NOT NULL,
        userId INTEGER NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (commentId) REFERENCES comments(id) ON DELETE CASCADE,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE(commentId, userId)
    )
`).run();

db.prepare(`CREATE INDEX IF NOT EXISTS idx_comment_likes_commentId ON comment_likes(commentId)`).run();
db.prepare(`CREATE INDEX IF NOT EXISTS idx_comment_likes_userId ON comment_likes(userId)`).run();

db.prepare(`
    CREATE TABLE IF NOT EXISTS reposts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        postId INTEGER NOT NULL,
        userId INTEGER NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE(postId, userId)
    )
`).run();

db.prepare(`CREATE INDEX IF NOT EXISTS idx_reposts_postId ON reposts(postId)`).run();
db.prepare(`CREATE INDEX IF NOT EXISTS idx_reposts_userId ON reposts(userId)`).run();

db.prepare(`
    CREATE TABLE IF NOT EXISTS bookmarks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER NOT NULL,
        postId INTEGER NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE,
        UNIQUE(userId, postId)
    )
`).run();

db.prepare(`CREATE INDEX IF NOT EXISTS idx_bookmarks_userId ON bookmarks(userId)`).run();
db.prepare(`CREATE INDEX IF NOT EXISTS idx_bookmarks_postId ON bookmarks(postId)`).run();

db.prepare(`
    CREATE TABLE IF NOT EXISTS message_reactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        messageId INTEGER NOT NULL,
        userId INTEGER NOT NULL,
        emoji TEXT NOT NULL,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (messageId) REFERENCES messages(id) ON DELETE CASCADE,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE(messageId, userId)
    )
`).run();
db.prepare(`CREATE INDEX IF NOT EXISTS idx_message_reactions_messageId ON message_reactions(messageId)`).run();

console.log("✅ Database connected and tables ready");

module.exports = db;