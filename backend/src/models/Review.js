const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    title: {
      type: String,
      default: "",
      trim: true,
    },
    text: {
      type: String,
      required: [true, "Review text is required"],
      trim: true,
    },
    images: {
      type: [String],
      default: [],
    },
    // true if this user has a delivered order containing this product
    verified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// One review per user per product — stores reviews separately per user,
// and prevents the same person submitting duplicate reviews for one product.
reviewSchema.index({ product: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("Review", reviewSchema);