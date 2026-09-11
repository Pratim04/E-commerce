const NotifyRequest = require("../models/NotifyRequest");
const Product = require("../models/Product");
const sendEmail = require("../utils/sendEmail");
const { restockEmail } = require("../utils/notifyEmailTemplates");
const { isSizeDepleted } = require("../utils/stockHelpers");

// POST /api/notify
// Public — called from the "Notify Me" button. `size` is optional: when
// present, this is a signup for one specific out-of-stock size (product
// overall may still be inStock); when omitted, it's the whole product.
const addNotifyRequest = async (req, res) => {
  try {
    const { productId, email, size } = req.body;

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

    // Nothing to notify about if the thing they're signing up for is
    // already available — checked per-size when a size was given,
    // otherwise against the product's overall inStock flag.
    if (size ? !isSizeDepleted(product, size) : product.inStock) {
      return res.status(400).json({
        message: size ? "This size is already in stock." : "This product is already in stock.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedSize = size || null;

    // Upsert so the same person clicking twice doesn't create duplicates
    // or throw a duplicate-key error.
    const existing = await NotifyRequest.findOne({
      product: productId,
      size: normalizedSize,
      email: normalizedEmail,
    });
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

    await NotifyRequest.create({ product: productId, size: normalizedSize, email: normalizedEmail });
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
// Emails everyone who signed up for the whole product (size: null), then
// marks them as notified.
const sendRestockNotifications = async (product) => {
  try {
    const pending = await NotifyRequest.find({ product: product._id, size: null, notified: false });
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

// Internal helper (not a route) — called from adminController.updateProduct
// for each size whose quantity went from 0 to >0. Emails everyone who
// signed up for that specific size, then marks them as notified.
const sendSizeRestockNotifications = async (product, size) => {
  try {
    const pending = await NotifyRequest.find({ product: product._id, size, notified: false });
    if (pending.length === 0) return;

    const html = restockEmail(product, size);

    await Promise.all(
      pending.map((entry) => sendEmail(entry.email, `${product.name} (size ${size}) is back in stock!`, html))
    );

    await NotifyRequest.updateMany(
      { _id: { $in: pending.map((p) => p._id) } },
      { $set: { notified: true, notifiedAt: new Date() } }
    );
  } catch (error) {
    // Never let a notification failure break the product update itself.
    console.error("Failed to send size restock notifications:", error.message);
  }
};

module.exports = { addNotifyRequest, sendRestockNotifications, sendSizeRestockNotifications };
