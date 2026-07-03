const mongoose = require("mongoose");

// Tracks a coupon that was handed out to a visitor (usually via the "Welcome"
// popup, before they had an account). Once they sign up / log in with the
// same email, we link this claim to their User so it shows up under
// Account -> Coupons.
const couponClaimSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    coupon: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Coupon",
      required: true,
    },
    code: {
      type: String,
      required: true,
      uppercase: true,
    },
    source: {
      type: String,
      enum: ["welcome_popup", "admin"],
      default: "welcome_popup",
    },
    user: {
      // Filled in once a matching account exists / is created.
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    used: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CouponClaim", couponClaimSchema);
