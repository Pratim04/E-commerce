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
    // Which size the customer wants restocked. Null/omitted means the
    // signup is for the whole product going back in stock (the old,
    // pre-size-level-notify behaviour) rather than one specific size.
    size: {
      type: String,
      default: null,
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

// One pending request per (product, size, email) — prevents duplicate
// signups from the same person spamming the collection. Size is included
// so a customer can sign up for multiple out-of-stock sizes of the same
// product independently.
notifyRequestSchema.index({ product: 1, size: 1, email: 1 }, { unique: true });

module.exports = mongoose.model("NotifyRequest", notifyRequestSchema);
