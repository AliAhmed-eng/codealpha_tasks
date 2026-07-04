const express = require("express");
const router = express.Router();
const { authenticate } = require("../middleware/auth");
const { getNotifications, getUnreadCount, markAsRead, deleteNotification } = require("../controllers/notificationController");

router.get("/", authenticate, getNotifications);
router.get("/unread-count", authenticate, getUnreadCount);
router.put("/:id/read", authenticate, markAsRead);
router.delete("/:id", authenticate, deleteNotification);

module.exports = router;
