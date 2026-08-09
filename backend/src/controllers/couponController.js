const Coupon = require("../models/Coupon");
const CouponClaim = require("../models/CouponClaim");
const { isExpired, isUsageExhausted, computeDiscount } = require("../utils/couponHelpers");

// ─────────────────────────────────────────────────────────────────────────────
// ADMIN — full CRUD
// ─────────────────────────────────────────────────────────────────────────────

// GET /api/coupons/admin  — list all coupons
const getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json({ coupons });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// POST /api/coupons/admin — create a coupon
const createCoupon = async (req, res) => {
  try {
    const {
      code, name, discountType, discountValue, maxDiscount,
      minOrderValue, expiresAt, usageLimit, perUserLimit,
      isActive, isWelcomeCoupon,
    } = req.body;

    if (!code || !name || !discountValue) {
      return res.status(400).json({ message: "Code, name and discount value are required." });
    }

    const existing = await Coupon.findOne({ code: code.trim().toUpperCase() });
    if (existing) {
      return res.status(400).json({ message: "A coupon with this code already exists." });
    }

    // Only one coupon can be the welcome coupon at a time.
    if (isWelcomeCoupon) {
      await Coupon.updateMany({ isWelcomeCoupon: true }, { isWelcomeCoupon: false });
    }

    const coupon = await Coupon.create({
      code: code.trim().toUpperCase(),
      name,
      discountType,
      discountValue,
      maxDiscount: maxDiscount || 0,
      minOrderValue: minOrderValue || 0,
      expiresAt: expiresAt || null,
      usageLimit: usageLimit || 0,
      perUserLimit: perUserLimit || 1,
      isActive: isActive !== undefined ? isActive : true,
      isWelcomeCoupon: !!isWelcomeCoupon,
    });

    res.status(201).json({ message: "Coupon created successfully.", coupon });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// PUT /api/coupons/admin/:id — edit a coupon (also used for on/off toggle)
const updateCoupon = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.code) updates.code = updates.code.trim().toUpperCase();

    if (updates.isWelcomeCoupon) {
      await Coupon.updateMany(
        { _id: { $ne: req.params.id }, isWelcomeCoupon: true },
        { isWelcomeCoupon: false }
      );
    }

    const coupon = await Coupon.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: "after",
      runValidators: true,
    });
    if (!coupon) return res.status(404).json({ message: "Coupon not found." });

    res.json({ message: "Coupon updated successfully.", coupon });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// DELETE /api/coupons/admin/:id
const deleteCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) return res.status(404).json({ message: "Coupon not found." });
    res.json({ message: "Coupon deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUBLIC / CHECKOUT
// ─────────────────────────────────────────────────────────────────────────────

// GET /api/coupons/welcome — the coupon the popup should advertise (if any)
const getWelcomeCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findOne({ isWelcomeCoupon: true, isActive: true });
    if (!coupon || isExpired(coupon) || isUsageExhausted(coupon)) {
      return res.json({ coupon: null });
    }
    res.json({
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// POST /api/coupons/claim-welcome  { email }
// Called from the welcome popup. Records the claim so it can be attached to
// the user's account (Account -> Coupons) as soon as they sign up / log in
// with the same email. If they're already logged in, link it immediately.
const claimWelcomeCoupon = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required." });

    const coupon = await Coupon.findOne({ isWelcomeCoupon: true, isActive: true });
    if (!coupon || isExpired(coupon) || isUsageExhausted(coupon)) {
      return res.status(404).json({ message: "No welcome offer is available right now." });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const alreadyClaimed = await CouponClaim.findOne({
      email: normalizedEmail,
      coupon: coupon._id,
    });
    if (alreadyClaimed) {
      return res.json({
        message: "You've already claimed this offer — check your account's Coupons tab.",
        code: coupon.code,
      });
    }

    // If a logged-in user is claiming this (e.g. token present), link it right away.
    let linkedUser = null;
    if (req.user) linkedUser = req.user._id;

    await CouponClaim.create({
      email: normalizedEmail,
      coupon: coupon._id,
      code: coupon.code,
      source: "welcome_popup",
      user: linkedUser,
    });

    res.status(201).json({
      message: "Discount claimed! Create an account with this email to use it.",
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// POST /api/coupons/validate  { code, subtotal }
// Used at checkout to check a code is real, active, and usable — and to
// compute the discount amount server-side so the client can't just fabricate one.
const validateCoupon = async (req, res) => {
  try {
    const { code, subtotal } = req.body;
    if (!code) return res.status(400).json({ message: "Coupon code is required." });

    const coupon = await Coupon.findOne({ code: code.trim().toUpperCase() });
    if (!coupon) return res.status(404).json({ message: "Invalid coupon code." });
    if (!coupon.isActive) return res.status(400).json({ message: "This coupon is no longer active." });
    if (isExpired(coupon)) return res.status(400).json({ message: "This coupon has expired." });
    if (isUsageExhausted(coupon)) return res.status(400).json({ message: "This coupon has reached its usage limit." });
    if (subtotal < coupon.minOrderValue) {
      return res.status(400).json({
        message: `Add items worth ₹${coupon.minOrderValue - subtotal} more to use this coupon.`,
      });
    }

    // Per-user limit check — only meaningful for logged-in users.
    if (req.user && coupon.perUserLimit > 0) {
      const claimCount = await CouponClaim.countDocuments({
        user: req.user._id,
        coupon: coupon._id,
        used: true,
      });
      if (claimCount >= coupon.perUserLimit) {
        return res.status(400).json({ message: "You've already used this coupon." });
      }
    }

    const discount = computeDiscount(coupon, subtotal);

    res.json({
      message: `${coupon.discountType === "percentage" ? coupon.discountValue + "%" : "₹" + coupon.discountValue} discount applied!`,
      code: coupon.code,
      discount,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// GET /api/coupons/my-coupons — protected, shown in Account -> Coupons
const getMyCoupons = async (req, res) => {
  try {
    // All currently-usable coupons anyone can apply at checkout.
    const publicCoupons = await Coupon.find({
      isActive: true,
      $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
    }).sort({ createdAt: -1 });

    const usableCoupons = publicCoupons.filter((c) => !isUsageExhausted(c));

    // Coupons specifically claimed by this user (e.g. via the welcome popup)
    // before or after they had an account.
    const claims = await CouponClaim.find({
      $or: [{ user: req.user._id }, { email: req.user.email }],
    }).populate("coupon");

    const claimedCoupons = claims
      .filter((c) => c.coupon)
      .map((c) => ({
        code: c.coupon.code,
        name: c.coupon.name,
        discountType: c.coupon.discountType,
        discountValue: c.coupon.discountValue,
        source: c.source,
        used: c.used,
        isActive: c.coupon.isActive && !isExpired(c.coupon) && !isUsageExhausted(c.coupon),
      }));

    res.json({
      claimedCoupons,
      availableCoupons: usableCoupons.map((c) => ({
        code: c.code,
        name: c.name,
        discountType: c.discountType,
        discountValue: c.discountValue,
        minOrderValue: c.minOrderValue,
        expiresAt: c.expiresAt,
      })),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// GET /api/coupons/active — public "Available Offers" list. Works for guests
// (general store-wide coupons only) and personalizes for logged-in users by
// dropping any coupon they've already used up to their per-user limit — a
// used coupon should disappear from the wallet, not keep showing.
// Used on the Product Details page and the Checkout page.
const getActiveCoupons = async (req, res) => {
  try {
    const publicCoupons = await Coupon.find({
      isActive: true,
      $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
    }).sort({ createdAt: -1 });

    let usableCoupons = publicCoupons.filter((c) => !isUsageExhausted(c));

    if (req.user) {
      const usedCounts = await CouponClaim.aggregate([
        { $match: { user: req.user._id, used: true } },
        { $group: { _id: "$coupon", count: { $sum: 1 } } },
      ]);
      const usedMap = new Map(usedCounts.map((u) => [String(u._id), u.count]));

      usableCoupons = usableCoupons.filter((c) => {
        if (!c.perUserLimit || c.perUserLimit <= 0) return true; // unlimited per-user
        const used = usedMap.get(String(c._id)) || 0;
        return used < c.perUserLimit;
      });
    }

    res.json({
      coupons: usableCoupons.map((c) => ({
        code: c.code,
        name: c.name,
        discountType: c.discountType,
        discountValue: c.discountValue,
        maxDiscount: c.maxDiscount,
        minOrderValue: c.minOrderValue,
        expiresAt: c.expiresAt,
      })),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

module.exports = {
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  getWelcomeCoupon,
  claimWelcomeCoupon,
  validateCoupon,
  getMyCoupons,
  getActiveCoupons,
};
