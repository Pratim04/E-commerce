// ADD THESE 2 PUBLIC ROUTES to adminRoutes.js
// Place them BEFORE the adminOnly protected routes
// These don't need auth — customers can access them

const Product = require("../models/Product");

// GET all public products (for shop pages)
router.get("/public/products", async (req, res) => {
  try {
    const products = await Product.find({ inStock: true }).sort({ createdAt: -1 });
    res.json({ products });
  } catch (error) {
    res.status(500).json({ message: "Server error." });
  }
});

// GET single public product (for product details page)
router.get("/public/products/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found." });
    res.json({ product });
  } catch (error) {
    res.status(500).json({ message: "Server error." });
  }
});
