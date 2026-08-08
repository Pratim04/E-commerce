const User = require("../models/User");
const WalletTransaction = require("../models/WalletTransaction");

// ── Credit the store wallet (e.g. return refunded as wallet cash). ─────────
// Always succeeds as long as amount > 0 — there's no upper bound on how much
// a wallet can hold.
const creditWallet = async (userId, amount, reason, { relatedOrder = null, relatedReturn = null } = {}) => {
  if (!amount || amount <= 0) return null;

  const user = await User.findByIdAndUpdate(
    userId,
    { $inc: { walletBalance: amount } },
    { returnDocument: "after" }
  );
  if (!user) throw new Error("User not found for wallet credit.");

  await WalletTransaction.create({
    user: userId,
    type: "credit",
    amount,
    balanceAfter: user.walletBalance,
    reason,
    relatedOrder,
    relatedReturn,
  });

  return user.walletBalance;
};

// ── Debit the store wallet (e.g. spent at checkout). ────────────────────────
// Atomic conditional update — only succeeds if the user actually has enough
// balance, so two simultaneous checkouts can't both spend the same rupee.
const debitWallet = async (userId, amount, reason, { relatedOrder = null, relatedReturn = null } = {}) => {
  if (!amount || amount <= 0) return null;

  const user = await User.findOneAndUpdate(
    { _id: userId, walletBalance: { $gte: amount } },
    { $inc: { walletBalance: -amount } },
    { returnDocument: "after" }
  );
  if (!user) {
    const err = new Error("Insufficient wallet balance.");
    err.isWalletError = true;
    throw err;
  }

  await WalletTransaction.create({
    user: userId,
    type: "debit",
    amount,
    balanceAfter: user.walletBalance,
    reason,
    relatedOrder,
    relatedReturn,
  });

  return user.walletBalance;
};

module.exports = { creditWallet, debitWallet };
