const express = require("express");
const router = express.Router();
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const { protect } = require("../middleware/authMiddleware");
const { isDepleted } = require("../utils/stockHelpers");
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
        const { productId, name, image, price, originalPrice, category, colors, selectedSize, quantity } = req.body;
        if (!productId || !selectedSize) {
            return res.status(400).json({ message: "productId and selectedSize are required" });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: "This product is no longer available." });
        }

        const cart = await getOrCreateCart(req.user.id);
        const existing = cart.items.find(
            (i) => i.productId.toString() === productId && i.selectedSize === selectedSize
        );

        const requestedQty = quantity || 1;

        if (!product.inStock || isDepleted(product.stockQuantity)) {
            return res.status(400).json({ message: `"${product.name}" is out of stock.` });
        }

        // Cap total cart quantity (existing + requested) at the real stock
        // count so the cart can never hold more units than actually exist.
        const alreadyInCart = existing ? existing.quantity : 0;
        if (alreadyInCart + requestedQty > product.stockQuantity) {
            const remaining = Math.max(0, product.stockQuantity - alreadyInCart);
            return res.status(400).json({
                message: remaining > 0
                    ? `Only ${remaining} more of "${product.name}" can be added — that's all that's left in stock.`
                    : `You already have all the available stock of "${product.name}" in your cart.`,
            });
        }

        if (existing) {
            existing.quantity += requestedQty;
    } else {
            cart.items.push({ productId, name, image, price, originalPrice: originalPrice || 0, category, colors, selectedSize, quantity: requestedQty });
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
        const product = await Product.findById(productId);
        if (!product || !product.inStock || isDepleted(product.stockQuantity)) {
            return res.status(400).json({
                message: product
                    ? `"${product.name}" is out of stock.`
                    : "This product is no longer available.",
                cart,
            });
        }
        if (item.quantity + 1 > product.stockQuantity) {
            return res.status(400).json({
                message: `Only ${product.stockQuantity} of "${product.name}" available — that's all that's left in stock.`,
                cart,
            });
        }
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

    // Load every product being merged in one query so we don't trust
    // whatever the guest's localStorage cart claims — only `inStock` gates
    // whether an item survives the merge.
    const productIds = (items || []).map((i) => i.productId).filter(Boolean);
    const products = await Product.find({ _id: { $in: productIds } });
    const productById = new Map(products.map((p) => [p._id.toString(), p]));

    (items || []).forEach((guestItem) => {
        const product = productById.get(String(guestItem.productId));
        if (!product || !product.inStock || isDepleted(product.stockQuantity)) return; // skip unavailable items

        const existing = cart.items.find(
            (i) =>
            i.productId.toString() === guestItem.productId &&
            i.selectedSize === guestItem.selectedSize
        );
        const alreadyInCart = existing ? existing.quantity : 0;
        // Cap merged quantity at the real stock count, same rule as /add.
        const requestedQty = Math.max(
            0,
            Math.min(guestItem.quantity || 1, product.stockQuantity - alreadyInCart)
        );
        if (requestedQty === 0) return; // no room left for this item

        if (existing) {
            existing.quantity += requestedQty;
        } else {
            cart.items.push({
            productId: guestItem.productId,
            name: guestItem.name,
            image: guestItem.image,
            price: guestItem.price,
            originalPrice: guestItem.originalPrice || 0,
            category: guestItem.category,
            colors: guestItem.colors,
            selectedSize: guestItem.selectedSize,
            quantity: requestedQty,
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