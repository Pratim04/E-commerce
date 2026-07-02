const express = require("express");
const router = express.Router();
const { adminOnly } = require("../middleware/adminMiddleware");
const {
  subscribe,
  getSubscribers,
  deleteSubscriber,
} = require("../controllers/subscriberController");

// ── PUBLIC ─────────────────────────────────────────────────────────
router.post("/subscribe", subscribe);

// ── ADMIN ──────────────────────────────────────────────────────────
router.get("/", adminOnly, getSubscribers);
router.delete("/:id", adminOnly, deleteSubscriber);

module.exports = router;