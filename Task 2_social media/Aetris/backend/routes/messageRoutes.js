const express = require("express");
const router = express.Router();
const { authenticate } = require("../middleware/auth");
const { getConversations, getOrCreateConversation, getMessages, getUnreadConversationsCount } = require("../controllers/messageController");

router.get("/conversations/unread-count", authenticate, getUnreadConversationsCount);
router.get("/conversations", authenticate, getConversations);
router.post("/conversations", authenticate, getOrCreateConversation);
router.get("/conversations/:conversationId/messages", authenticate, getMessages);

module.exports = router;
