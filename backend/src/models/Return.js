const mongoose = require("mongoose");

// One line item being returned/exchanged. A single request can cover
// several items from the same order.
const returnItemSchema = new mongoose.Schema(
  {
    product:  { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name:     { type: String, required: true },
    image:    { type: String, default: "" },
    price:    { type: Number, required: true },
    quantity: { type: Number, required: true },
    size:     { type: String, default: "" },
    reason:   { type: String, default: "" },
    // Exchange-only — the new size the customer wants instead of `size`.
    exchangeToSize: { type: String, default: "" },
  },
  { _id: false }
);

const returnSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
    user:  { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    type: {
      type: String,
      enum: ["return", "exchange"],
      required: true,
    },

    items: {
      type: [returnItemSchema],
      validate: (v) => Array.isArray(v) && v.length > 0,
    },

    // ── Return-only fields ─────────────────────────────────────────────────
    // Chosen by the customer at request time, not changeable afterwards.
    refundPreference: {
      type: String,
      enum: ["refund", "wallet", ""],
      default: "",
    },
    // Only collected when paymentMethod on the order was COD *and* the
    // customer chose "refund" (no original online payment to refund to).
    customerUpiId: { type: String, default: "" },

    refundAmount: { type: Number, default: 0 },
    // How the refund was actually released — decided by the admin action,
    // constrained by refundPreference + the order's original payment method.
    refundMethod: {
      type: String,
      enum: ["razorpay_auto", "manual_upi", "wallet", ""],
      default: "",
    },
    razorpayRefundId: { type: String, default: "" },

    // ── Status machine ──────────────────────────────────────────────────────
    // requested -> approved -> picked_up -> received -> (return: refunded)
    //                                                 -> (exchange: exchange_shipped)
    //           -> rejected / cancelled  (terminal, no money/stock movement)
    status: {
      type: String,
      enum: [
        "requested",
        "approved",
        "rejected",
        "picked_up",
        "received",
        "refunded",
        "exchange_shipped",
        "completed",
        "cancelled",
      ],
      default: "requested",
    },

    adminNotes:       { type: String, default: "" },
    rejectionReason:  { type: String, default: "" },

    // Exchange-only — the freshly-created replacement order, generated once
    // the original item is marked "received" back at the warehouse.
    exchangeOrder: { type: mongoose.Schema.Types.ObjectId, ref: "Order", default: null },

    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Return", returnSchema);
