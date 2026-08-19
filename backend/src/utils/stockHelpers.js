// Shared helper — single source of truth for the auto out-of-stock rule.
// `stockQuantity` is the real, admin-only inventory count. Whenever it lands
// at 0 or below (always via an order decrementing it), the product should
// automatically flip `inStock` to false so it can no longer be purchased.
// This never auto-flips `inStock` back to true — restocking is always a
// manual admin action.
const isDepleted = (stockQuantity) => Number(stockQuantity) <= 0;

// Real per-size inventory count for a given size on a product. Falls back to
// 0 (treated as unavailable) if the product has no entry for that size —
// this can only happen for a mis-configured product, so failing "closed"
// (out of stock) is the safe default rather than silently allowing it.
const getSizeQuantity = (product, size) => {
    const entry = (product?.sizeQuantities || []).find((sq) => sq.size === size);
    return entry ? Number(entry.quantity) || 0 : 0;
};

const isSizeDepleted = (product, size) => getSizeQuantity(product, size) <= 0;

// The real total inventory for a product — sum of every size's quantity.
// This is what `stockQuantity` is auto-set to whenever sizeQuantities is
// provided (see adminController create/update), so anything still reading
// the old single `stockQuantity` total keeps working unchanged.
const computeStockQuantity = (sizeQuantities) =>
    (sizeQuantities || []).reduce((sum, sq) => sum + (Number(sq.quantity) || 0), 0);

// Build the public-safe view of a product's size stock — which sizes are
// currently purchasable, without ever revealing exact counts.
const buildSizeAvailability = (product) =>
    (product?.sizeQuantities || []).map((sq) => ({
        size: sq.size,
        inStock: (Number(sq.quantity) || 0) > 0,
    }));

module.exports = {
    isDepleted,
    getSizeQuantity,
    isSizeDepleted,
    computeStockQuantity,
    buildSizeAvailability,
};