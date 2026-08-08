const express = require("express");
const router  = express.Router();
const { adminOnly } = require("../middleware/adminMiddleware");
const {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
} = require("../controllers/notificationController");

router.get("/",                  adminOnly, getNotifications);
router.get("/unread-count",      adminOnly, getUnreadCount);
router.patch("/:id/read",        adminOnly, markAsRead);
router.patch("/mark-all-read",   adminOnly, markAllAsRead);

module.exports = router;