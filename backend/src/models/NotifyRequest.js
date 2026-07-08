const mongoose = require("mongoose");

// Stores customers who asked to be emailed when an out-of-stock
// product is back in stock. Kept as a separate collection (not on
// Product/User) so it doesn't bloat those documents and can be
// queried/cleared independently.
const notifyRequestSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
    },
    notified: {
      type: Boolean,
      default: false, // flipped to true once the restock email has been sent
    },
    notifiedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// One pending request per (product, email) — prevents duplicate signups
// from the same person spamming the collection.
notifyRequestSchema.index({ product: 1, email: 1 }, { unique: true });

module.exports = mongoose.model("NotifyRequest", notifyRequestSchema);
