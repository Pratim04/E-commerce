const express = require("express");
const router  = express.Router();
const { protect }    = require("../middleware/authMiddleware");
const { adminOnly }  = require("../middleware/adminMiddleware");
const {
  placeOrder,
  verifyPayment,
  getMyOrders,
  getOrder,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
  downloadInvoice,
} = require("../controllers/orderController");

// ── USER ROUTES (must be logged in) ─────────────────────────────────
router.post("/",                protect, placeOrder);
router.post("/verify-payment",  protect, verifyPayment);
router.get("/my",               protect, getMyOrders);
router.get("/:id",              protect, getOrder);
router.put("/:id/cancel",       protect, cancelOrder);
router.get("/:id/invoice",      protect, downloadInvoice);

// ── ADMIN ROUTES ─────────────────────────────────────────────────────
router.get("/admin/all",            adminOnly, getAllOrders);
router.put("/admin/:id/status",     adminOnly, updateOrderStatus);

module.exports = router;