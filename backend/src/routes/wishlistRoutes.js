const express = require("express");
const router = express.Router();
const Wishlist = require("../models/WishList");
const { protect } = require("../middleware/authMiddleware");

async function getOrCreateWishlist(userId) {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) wishlist = await Wishlist.create({ user: userId, items: [] });
  return wishlist;
}

// GET /api/wishlist
router.get("/", protect, async (req, res) => {
  try {
    const wishlist = await getOrCreateWishlist(req.user.id);
    res.json({ wishlist });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch wishlist" });
  }
});

// POST /api/wishlist/add
router.post("/add", protect, async (req, res) => {
  try {
    const { productId, name, subName, images, price, originalPrice, category, badge, rating, reviews, sizes, colors } = req.body;
    if (!productId) return res.status(400).json({ message: "productId is required" });

    const wishlist = await getOrCreateWishlist(req.user.id);
    const exists = wishlist.items.find((i) => i.productId.toString() === productId);
    if (!exists) {
      wishlist.items.push({ productId, name, subName: subName || "", images, price, originalPrice, category, badge, rating, reviews, sizes, colors });
      await wishlist.save();
    }
    res.json({ wishlist });
  } catch (err) {
    res.status(500).json({ message: "Failed to add to wishlist" });
  }
});

// DELETE /api/wishlist/remove
router.delete("/remove", protect, async (req, res) => {
  try {
    const { productId } = req.body;
    const wishlist = await getOrCreateWishlist(req.user.id);
    wishlist.items = wishlist.items.filter((i) => i.productId.toString() !== productId);
    await wishlist.save();
    res.json({ wishlist });
  } catch (err) {
    res.status(500).json({ message: "Failed to remove from wishlist" });
  }
});

// POST /api/wishlist/merge — called once after login, with the guest wishlist from localStorage
router.post("/merge", protect, async (req, res) => {
  try {
    const { items } = req.body;
    const wishlist = await getOrCreateWishlist(req.user.id);

    (items || []).forEach((guestItem) => {
      const exists = wishlist.items.find((i) => i.productId.toString() === guestItem.productId);
      if (!exists) {
        wishlist.items.push({
          productId: guestItem.productId,
          name: guestItem.name,
          subName: guestItem.subName || "",
          images: guestItem.images,
          price: guestItem.price,
          originalPrice: guestItem.originalPrice,
          category: guestItem.category,
          badge: guestItem.badge,
          rating: guestItem.rating,
          reviews: guestItem.reviews,
          sizes: guestItem.sizes,
          colors: guestItem.colors,
        });
      }
    });

    await wishlist.save();
    res.json({ wishlist });
  } catch (err) {
    res.status(500).json({ message: "Failed to merge wishlist" });
  }
});

module.exports = router;