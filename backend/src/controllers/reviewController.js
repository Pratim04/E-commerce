const mongoose = require("mongoose");
const Review  = require("../models/Review");
const Product = require("../models/Product");
const Order   = require("../models/Order");

// Recalculates and saves a product's average rating + review count.
// Called any time a review is created, edited, or deleted.
const recalcProductRating = async (productId) => {
  const productObjectId = new mongoose.Types.ObjectId(productId);

  const stats = await Review.aggregate([
    { $match: { product: productObjectId } },
    { $group: { _id: "$product", avgRating: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);

  const { avgRating = 0, count = 0 } = stats[0] || {};

  await Product.findByIdAndUpdate(productId, {
    rating: Math.round(avgRating * 10) / 10, // one decimal place
    reviews: count,
  });
};

// Checks whether this user has a delivered order containing this product —
// used to award the "Verified Purchase" badge.
const checkVerifiedPurchase = async (userId, productId) => {
  const order = await Order.findOne({
    user: userId,
    orderStatus: "delivered",
    "items.product": productId,
  });
  return !!order;
};

// ── GET /api/reviews/product/:productId ─────────────────────────────────────
// Public — anyone can see a product's reviews.
const getProductReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ product: req.params.productId })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    const formatted = reviews.map((r) => ({
      id: r._id,
      author: r.user?.name || "Retroriwaaz Customer",
      userId: r.user?._id,
      rating: r.rating,
      title: r.title,
      text: r.text,
      images: r.images,
      verified: r.verified,
      date: r.createdAt,
    }));

    res.json({ reviews: formatted });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// ── GET /api/reviews/mine/:productId ────────────────────────────────────────
// Protected — lets the frontend know if the logged-in user already reviewed
// this product (so it can show "Edit your review" instead of the write form).
const getMyReview = async (req, res) => {
  try {
    const review = await Review.findOne({
      product: req.params.productId,
      user: req.user._id,
    });
    res.json({ review });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// ── POST /api/reviews/:productId ────────────────────────────────────────────
// Protected — create a new review. One per user per product (DB-enforced too).
const createReview = async (req, res) => {
  try {
    const { productId } = req.params;
    const { rating, title, text, images } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Please provide a rating between 1 and 5." });
    }
    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Review text is required." });
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found." });

    const existing = await Review.findOne({ product: productId, user: req.user._id });
    if (existing) {
      return res.status(400).json({ message: "You've already reviewed this product. Edit your existing review instead." });
    }

    const verified = await checkVerifiedPurchase(req.user._id, productId);

    const review = await Review.create({
      product: productId,
      user: req.user._id,
      rating,
      title: title?.trim() || "",
      text: text.trim(),
      images: Array.isArray(images) ? images.slice(0, 4) : [],
      verified,
    });

    await recalcProductRating(productId);

    const populated = await review.populate("user", "name");

    res.status(201).json({
      message: "Review submitted.",
      review: {
        id: populated._id,
        author: populated.user.name,
        userId: populated.user._id,
        rating: populated.rating,
        title: populated.title,
        text: populated.text,
        images: populated.images,
        verified: populated.verified,
        date: populated.createdAt,
      },
    });
  } catch (error) {
    // Duplicate key error — race condition where they submitted twice quickly
    if (error.code === 11000) {
      return res.status(400).json({ message: "You've already reviewed this product." });
    }
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// ── PUT /api/reviews/:id ─────────────────────────────────────────────────────
// Protected — owner only.
const updateReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: "Review not found." });

    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only edit your own review." });
    }

    const { rating, title, text, images } = req.body;
    if (rating !== undefined) {
      if (rating < 1 || rating > 5) {
        return res.status(400).json({ message: "Rating must be between 1 and 5." });
      }
      review.rating = rating;
    }
    if (title !== undefined) review.title = title.trim();
    if (text !== undefined) {
      if (!text.trim()) return res.status(400).json({ message: "Review text is required." });
      review.text = text.trim();
    }
    if (images !== undefined) review.images = images.slice(0, 4);

    await review.save();
    await recalcProductRating(review.product);

    res.json({ message: "Review updated.", review });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// ── DELETE /api/reviews/:id ──────────────────────────────────────────────────
// Protected — owner or admin.
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: "Review not found." });

    const isOwner = review.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not authorized to delete this review." });
    }

    const productId = review.product;
    await review.deleteOne();
    await recalcProductRating(productId);

    res.json({ message: "Review deleted." });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// ── POST /api/reviews/upload-image ──────────────────────────────────────────
// Protected — any logged-in user can upload a review photo (single file).
const uploadReviewImage = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No image provided." });
    res.json({ url: req.file.path });
  } catch (error) {
    res.status(500).json({ message: "Image upload failed.", error: error.message });
  }
};

module.exports = {
  getProductReviews,
  getMyReview,
  createReview,
  updateReview,
  deleteReview,
  uploadReviewImage,
};