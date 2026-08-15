// Shared helper — single source of truth for the auto out-of-stock rule.
// `stockQuantity` is the real, admin-only inventory count. Whenever it lands
// at 0 or below (always via an order decrementing it), the product should
// automatically flip `inStock` to false so it can no longer be purchased.
// This never auto-flips `inStock` back to true — restocking is always a
// manual admin action.
const isDepleted = (stockQuantity) => Number(stockQuantity) <= 0;

module.exports = { isDepleted };