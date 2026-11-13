const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Product name is required"],
            trim: true,
        },
        // Optional admin-controlled bracket text shown right beside the product
        // name everywhere it appears, in a smaller size — e.g. name "Midnight
        // Sakura" + subName "Hand Embroidery" renders as
        // "Midnight Sakura (Hand Embroidery)". Stored WITHOUT brackets; the
        // storefront adds them. Also matched by storefront search.
        subName: {
            type: String,
            default: "",
            trim: true,
        },
        category: {
            type: String,
            required: [false, "Category is required"],
        },
        type: {
            type: String,
            enum: ["Customized", "Non-Customized"],
            default: "Non-Customized",
        },
        // Legacy single-block description — kept so older products created
        // before descriptionSections existed still have their text. New
        // products should use descriptionSections instead.
        description: {
            type: String,
            default: "",
        },
        // Dynamic, admin-defined description blocks — e.g. "Fit", "Material",
        // "Care Guide", "Exchange Policy". Heading is optional (purely
        // presentational); body holds the actual text. Rendered in this same
        // order on the product details page.
        descriptionSections: {
            type: [
                {
                    heading: { type: String, default: "", trim: true },
                    body:    { type: String, default: "" },
                },
            ],
            default: [],
        },
        price: {
            type: Number,
            required: [true, "Selling price is required"],
        },
        originalPrice: {
            type: Number,
            required: [true, "MRP is required"],
        },
        sizes: {
            type: [String],
            default: [],
        },
        // Real, admin-only per-size inventory. One entry per size the admin
        // has selected in `sizes`. This is what actually gates whether a
        // given size can be added to cart / ordered — NOT `stockQuantity`,
        // which is now just the auto-computed sum of these (kept around for
        // backward compatibility with anything that reads a single total).
        // A size hitting 0 does not remove it from `sizes` or delete the
        // product's overall in-stock status — it just makes that one size
        // unselectable on the storefront, same as any normal size-based
        // e-commerce site. Never sent to the public API — see
        // getPublicProducts/getPublicProduct, which strip this and instead
        // send a computed `sizeAvailability` (size + boolean) so the
        // storefront knows which sizes to grey out without ever seeing
        // exact counts.
        sizeQuantities: {
            type: [
                {
                    size: { type: String, required: true, trim: true },
                    quantity: { type: Number, default: 0, min: 0 },
                },
            ],
            default: [],
        },
        colors: {
            type: [String],
            default: [],
        },
        images: {
            type: [String],
            default: [],
        },
        badge: {
            type: String,
            default: "",
        },
        stock: {
            type: Number,
            default: 0,
        },
        // Real, admin-only inventory count. This is the actual number of
        // units available to sell — never exposed on public product API
        // responses (see getPublicProducts/getPublicProduct), unlike `stock`
        // which is a display-only "N left" marketing hint. Cart quantity and
        // order placement are both hard-gated against this number so the
        // storefront can never sell more units than actually exist. Decremented
        // automatically on every order, restored on cancellation, and — if it
        // ever lands at 0 — auto-flips `inStock` to false. It never auto-flips
        // `inStock` back to true; restocking (raising this number) is manual,
        // and re-enabling `inStock` afterward is a separate manual admin step.
        stockQuantity: {
            type: Number,
            default: 0,
        },
        inStock: {
            type: Boolean,
            default: true,
        },
        // Admin-controlled flag — only products marked exchangeable can be
        // requested for a size exchange by the customer. Exchange is
        // strictly size-for-size on the same product, never a swap to a
        // different product.
        exchangeable: {
            type: Boolean,
            default: false,
        },
        // Admin-controlled flag — when false, the star rating + review count
        // is hidden everywhere it's shown (product card, product details
        // page). This only hides the little star/number display, not the
        // reviews section itself — customers can still read/write reviews.
        showRating: {
            type: Boolean,
            default: true,
        },
        // Which of the brand's structured size charts to show on the
        // product page (see frontend/src/data/sizeCharts.js for the actual
        // measurement data behind each key — new charts can be added there
        // without touching this schema).
        sizeChart: {
            type: String,
            enum: ["chart1", "chart2"],
            default: "chart1",
        },
        rating: {
            type: Number,
            default: 0,
        },
        reviews: {
            type: Number,
            default: 0,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);