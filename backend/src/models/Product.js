const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Product name is required"],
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