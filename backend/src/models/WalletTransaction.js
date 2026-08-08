const mongoose = require("mongoose");

// Immutable audit log of every wallet movement. User.walletBalance is the
// live/authoritative balance; this collection exists so the customer (and
// admin) can see a full history of how that balance got there.
const walletTransactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["credit", "debit"], required: true },
    amount: { type: Number, required: true, min: 0 },
    balanceAfter: { type: Number, required: true },
    reason: { type: String, required: true }, // human-readable, e.g. "Return refund — Order #RR123"
    relatedOrder:  { type: mongoose.Schema.Types.ObjectId, ref: "Order", default: null },
    relatedReturn: { type: mongoose.Schema.Types.ObjectId, ref: "Return", default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("WalletTransaction", walletTransactionSchema);
