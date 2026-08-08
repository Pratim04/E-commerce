const WalletTransaction = require("../models/WalletTransaction");

// ── GET MY WALLET ─────────────────────────────────────────────────────────────
// GET /api/wallet
// req.user already carries walletBalance (set by authMiddleware's User lookup).
const getMyWallet = async (req, res) => {
  try {
    const transactions = await WalletTransaction.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({
      balance: req.user.walletBalance || 0,
      transactions,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

module.exports = { getMyWallet };
