const NotifyRequest = require("../models/NotifyRequest");
const Product = require("../models/Product");
const sendEmail = require("../utils/sendEmail");
const { restockEmail } = require("../utils/notifyEmailTemplates");

// POST /api/notify
// Public — called from the "Notify Me" button when a product is out of stock.
const addNotifyRequest = async (req, res) => {
  try {
    const { productId, email } = req.body;

    if (!productId || !email) {
      return res.status(400).json({ message: "Product and email are required." });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    // Nothing to notify about if it's already in stock.
    if (product.inStock) {
      return res.status(400).json({ message: "This product is already in stock." });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Upsert so the same person clicking twice doesn't create duplicates
    // or throw a duplicate-key error.
    const existing = await NotifyRequest.findOne({ product: productId, email: normalizedEmail });
    if (existing) {
      // If they'd already been notified before (e.g. they signed up for
      // a previous restock) and it's out of stock again, re-arm it.
      if (existing.notified) {
        existing.notified = false;
        existing.notifiedAt = null;
        await existing.save();
      }
      return res.json({ message: "You're already on the list — we'll email you when it's back." });
    }

    await NotifyRequest.create({ product: productId, email: normalizedEmail });
    res.status(201).json({ message: "Got it! We'll email you the moment it's back in stock." });
  } catch (error) {
    // Duplicate-key race condition safety net
    if (error.code === 11000) {
      return res.json({ message: "You're already on the list — we'll email you when it's back." });
    }
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// Internal helper (not a route) — called from adminController.updateProduct
// whenever a product transitions from out-of-stock back to in-stock.
// Emails everyone who asked to be notified, then marks them as notified.
const sendRestockNotifications = async (product) => {
  try {
    const pending = await NotifyRequest.find({ product: product._id, notified: false });
    if (pending.length === 0) return;

    const html = restockEmail(product);

    await Promise.all(
      pending.map((entry) => sendEmail(entry.email, `${product.name} is back in stock!`, html))
    );

    await NotifyRequest.updateMany(
      { _id: { $in: pending.map((p) => p._id) } },
      { $set: { notified: true, notifiedAt: new Date() } }
    );
  } catch (error) {
    // Never let a notification failure break the product update itself.
    console.error("Failed to send restock notifications:", error.message);
  }
};

module.exports = { addNotifyRequest, sendRestockNotifications };
