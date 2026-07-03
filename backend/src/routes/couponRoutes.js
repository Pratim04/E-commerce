const express = require("express");
const router = express.Router();
const { adminOnly } = require("../middleware/adminMiddleware");
const { protect, optionalAuth } = require("../middleware/authMiddleware");
const {
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  getWelcomeCoupon,
  claimWelcomeCoupon,
  validateCoupon,
  getMyCoupons,
} = require("../controllers/couponController");

// Public — welcome popup + checkout
router.get("/welcome", getWelcomeCoupon);
router.post("/claim-welcome", optionalAuth, claimWelcomeCoupon);
router.post("/validate", optionalAuth, validateCoupon);

// Logged-in user — Account -> Coupons tab
router.get("/my-coupons", protect, getMyCoupons);

// Admin CRUD
router.get("/admin", adminOnly, getCoupons);
router.post("/admin", adminOnly, createCoupon);
router.put("/admin/:id", adminOnly, updateCoupon);
router.delete("/admin/:id", adminOnly, deleteCoupon);

module.exports = router;
