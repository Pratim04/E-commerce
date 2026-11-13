const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema({
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    subName: { type: String, default: "" }, // bracket text shown beside the name
    image: { type: String, default: "" },
    price: { type: Number, required: true },
    originalPrice: { type: Number, default: 0 }, // pre-discount MRP, for "Original MRP" / savings display; 0/absent = same as price
    category: { type: String, default: "" },
    colors: { type: [String], default: [] },
    selectedSize: { type: String, required: true },
    quantity: { type: Number, default: 1, min: 1 },
});

const cartSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
        items: [cartItemSchema],
    },
    { timestamps: true }
);

module.exports = mongoose.model("Cart", cartSchema);