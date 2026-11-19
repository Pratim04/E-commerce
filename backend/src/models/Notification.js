const mongoose = require("mongoose");

// ── Admin-facing notification log. Every customer-initiated storefront event
// the admin needs to know about (new order, cancellation, return/exchange
// request) writes one of these, which powers both the in-app bell dropdown
// and (via notifyAdmin.js) the admin email alert. ───────────────────────────
const notificationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["order_placed", "order_cancelled", "return_requested", "exchange_requested", "payment_issue"],
      required: true,
    },
    title:   { type: String, required: true },
    message: { type: String, required: true },

    relatedOrder:  { type: mongoose.Schema.Types.ObjectId, ref: "Order",  default: null },
    relatedReturn: { type: mongoose.Schema.Types.ObjectId, ref: "Return", default: null },

    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ read: 1 });

module.exports = mongoose.model("Notification", notificationSchema);