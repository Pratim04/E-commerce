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
            required: [true, "Category is required"],
        },
        type: {
            type: String,
            enum: ["Customized", "Non-Customized"],
            default: "Non-Customized",
        },
        description: {
            type: String,
            default: "",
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