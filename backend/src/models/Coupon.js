const mongoose = require("mongoose");

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, "Coupon code is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: {
      // Friendly label shown in the admin panel, e.g. "Diwali Sale"
      type: String,
      required: [true, "Coupon name is required"],
      trim: true,
    },
    discountType: {
      type: String,
      enum: ["percentage", "flat"],
      default: "percentage",
    },
    discountValue: {
      // 10 => 10% off (percentage) or ₹10 off (flat)
      type: Number,
      required: true,
      min: 0,
    },
    maxDiscount: {
      // Cap on the discount amount for percentage coupons. 0/null = no cap.
      type: Number,
      default: 0,
    },
    minOrderValue: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    usageLimit: {
      // Total number of times this coupon can be redeemed across all users. 0 = unlimited.
      type: Number,
      default: 0,
    },
    usedCount: {
      type: Number,
      default: 0,
    },
    perUserLimit: {
      type: Number,
      default: 1,
    },
    isWelcomeCoupon: {
      // Marks this as the coupon auto-served by the "Welcome" popup for new visitors.
      // Only one coupon should have this set to true at a time.
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Coupon", couponSchema);
