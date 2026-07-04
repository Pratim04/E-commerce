// Shared coupon rules — used by couponController (checkout preview) and
// orderController (authoritative order placement) so the two can never
// disagree about what a coupon is worth.

const isExpired = (coupon) => coupon.expiresAt && new Date(coupon.expiresAt) < new Date();

const isUsageExhausted = (coupon) =>
  coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit;

const computeDiscount = (coupon, subtotal) => {
  if (coupon.discountType === "flat") {
    return Math.min(coupon.discountValue, subtotal);
  }
  // percentage
  let discount = Math.round(subtotal * (coupon.discountValue / 100));
  if (coupon.maxDiscount > 0) discount = Math.min(discount, coupon.maxDiscount);
  return Math.min(discount, subtotal);
};

module.exports = { isExpired, isUsageExhausted, computeDiscount };
