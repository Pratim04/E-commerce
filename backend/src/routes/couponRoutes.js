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
  getActiveCoupons,
} = require("../controllers/couponController");

// Public — welcome popup + checkout
router.get("/welcome", getWelcomeCoupon);
router.post("/claim-welcome", optionalAuth, claimWelcomeCoupon);
router.post("/validate", optionalAuth, validateCoupon);
// Public "Available Offers" widget — Product Details page + Checkout page.
// optionalAuth lets it personalize (drop already-used coupons) when logged in,
// while still working for guests browsing a product.
router.get("/active", optionalAuth, getActiveCoupons);

// Logged-in user — Account -> Coupons tab
router.get("/my-coupons", protect, getMyCoupons);

// Admin CRUD
router.get("/admin", adminOnly, getCoupons);
router.post("/admin", adminOnly, createCoupon);
router.put("/admin/:id", adminOnly, updateCoupon);
router.delete("/admin/:id", adminOnly, deleteCoupon);

module.exports = router;
