const express = require("express");
const router = express.Router();
const Cart = require("../models/Cart");
const { protect } = require("../middleware/authMiddleware");
// ⚠️ Adjust this import to match whatever your existing auth middleware
// file/function is called — the one that already verifies the JWT cookie
// and sets req.user on your other protected routes (e.g. AccountPage routes).

async function getOrCreateCart(userId) {
    let cart = await Cart.findOne({ user: userId });
    if (!cart) cart = await Cart.create({ user: userId, items: [] });
    return cart;
}

// GET /api/cart
router.get("/", protect, async (req, res) => {
    try {
        const cart = await getOrCreateCart(req.user.id);
        res.json({ cart });
    } catch (err) {
        res.status(500).json({ message: "Failed to fetch cart" });
    }
});

// POST /api/cart/add
router.post("/add", protect, async (req, res) => {
    try {
        const { productId, name, image, price, category, colors, selectedSize, quantity } = req.body;
        if (!productId || !selectedSize) {
            return res.status(400).json({ message: "productId and selectedSize are required" });
        }
        const cart = await getOrCreateCart(req.user.id);
        const existing = cart.items.find(
            (i) => i.productId.toString() === productId && i.selectedSize === selectedSize
        );
        if (existing) {
            existing.quantity += quantity || 1;
    } else {
            cart.items.push({ productId, name, image, price, category, colors, selectedSize, quantity: quantity || 1 });
        }
    await cart.save();
        res.json({ cart });
    } catch (err) {
        res.status(500).json({ message: "Failed to add to cart" });
    }
});

// PUT /api/cart/increase
router.put("/increase", protect, async (req, res) => {
    try {
        const { productId, selectedSize } = req.body;
        const cart = await getOrCreateCart(req.user.id);
        const item = cart.items.find(
            (i) => i.productId.toString() === productId && i.selectedSize === selectedSize
        );
    if (item) {
        item.quantity += 1;
        await cart.save();
    }
    res.json({ cart });
    } catch (err) {
        res.status(500).json({ message: "Failed to update quantity" });
    }
});

// PUT /api/cart/decrease
router.put("/decrease", protect, async (req, res) => {
    try {
        const { productId, selectedSize } = req.body;
        const cart = await getOrCreateCart(req.user.id);
        const item = cart.items.find(
            (i) => i.productId.toString() === productId && i.selectedSize === selectedSize
        );
    if (item) {
        item.quantity -= 1;
        if (item.quantity <= 0) {
            cart.items = cart.items.filter(
            (i) => !(i.productId.toString() === productId && i.selectedSize === selectedSize)
            );
        }
        await cart.save();
    }
    res.json({ cart });
    } catch (err) {
        res.status(500).json({ message: "Failed to update quantity" });
    }
});

// DELETE /api/cart/remove
router.delete("/remove", protect, async (req, res) => {
    try {
        const { productId, selectedSize } = req.body;
        const cart = await getOrCreateCart(req.user.id);
        cart.items = cart.items.filter(
            (i) => !(i.productId.toString() === productId && i.selectedSize === selectedSize)
        );
    await cart.save();
        res.json({ cart });
    } catch (err) {
        res.status(500).json({ message: "Failed to remove item" });
    }
});

// DELETE /api/cart/clear
router.delete("/clear", protect, async (req, res) => {
    try {
        const cart = await getOrCreateCart(req.user.id);
        cart.items = [];
        await cart.save();
        res.json({ cart });
    } catch (err) {
        res.status(500).json({ message: "Failed to clear cart" });
    }
});

// POST /api/cart/merge — called once, right after login, with the guest cart from localStorage
router.post("/merge", protect, async (req, res) => {
    try {
        const { items } = req.body;
        const cart = await getOrCreateCart(req.user.id);

    (items || []).forEach((guestItem) => {
        const existing = cart.items.find(
            (i) =>
            i.productId.toString() === guestItem.productId &&
            i.selectedSize === guestItem.selectedSize
        );
        if (existing) {
            existing.quantity += guestItem.quantity || 1;
        } else {
            cart.items.push({
            productId: guestItem.productId,
            name: guestItem.name,
            image: guestItem.image,
            price: guestItem.price,
            category: guestItem.category,
            colors: guestItem.colors,
            selectedSize: guestItem.selectedSize,
            quantity: guestItem.quantity || 1,
            });
        }
    });

    await cart.save();
    res.json({ cart });
    } catch (err) {
        res.status(500).json({ message: "Failed to merge cart" });
    }
});

module.exports = router;