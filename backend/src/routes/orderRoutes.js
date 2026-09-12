const express = require("express");
const router  = express.Router();
const { protect }    = require("../middleware/authMiddleware");
const { adminOnly }  = require("../middleware/adminMiddleware");
const { requireUnlocked } = require("../middleware/launchLockMiddleware");
const {
  placeOrder,
  verifyPayment,
  getMyOrders,
  getOrder,
  cancelOrder,
  cancelPendingPayment,
  getAllOrders,
  updateOrderStatus,
  downloadInvoice,
  adminCreateOrder,
} = require("../controllers/orderController");

// ── USER ROUTES (must be logged in) ─────────────────────────────────
router.post("/",                protect, requireUnlocked, placeOrder);
router.post("/verify-payment",  protect, requireUnlocked, verifyPayment);
router.get("/my",               protect, getMyOrders);
router.get("/:id",              protect, getOrder);
router.put("/:id/cancel",         protect, cancelOrder);
router.put("/:id/cancel-pending", protect, cancelPendingPayment);
router.get("/:id/invoice",      protect, downloadInvoice);

// ── ADMIN ROUTES ─────────────────────────────────────────────────────
router.get("/admin/all",            adminOnly, getAllOrders);
router.post("/admin/create",        adminOnly, adminCreateOrder);
router.put("/admin/:id/status",     adminOnly, updateOrderStatus);

module.exports = router;