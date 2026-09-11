const Product = require("../models/Product");
const { cloudinary } = require("../config/cloudinary");
const { sendRestockNotifications, sendSizeRestockNotifications } = require("./notifyController");
const { computeStockQuantity, buildSizeAvailability, getSizeQuantity } = require("../utils/stockHelpers");

// Real per-size inventory (sizeQuantities) is the source of truth whenever
// it's provided — `stockQuantity` (the old single total) is always
// recomputed from it server-side so the two can never drift out of sync,
// no matter what the client sends.
const withComputedStockQuantity = (body) => {
    if (Array.isArray(body.sizeQuantities)) {
        return { ...body, stockQuantity: computeStockQuantity(body.sizeQuantities) };
    }
    return body;
};

// Strips admin-only inventory data (exact per-size counts + the total) from
// a product before it's sent to the storefront, replacing it with a
// public-safe `sizeAvailability` list (size + in-stock boolean only).
const toPublicProduct = (productDoc) => {
    const obj = productDoc.toObject ? productDoc.toObject() : { ...productDoc };
    obj.sizeAvailability = buildSizeAvailability(obj);
    delete obj.stockQuantity;
    delete obj.sizeQuantities;
    return obj;
};

// GET all products
const getProducts = async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.json({ products });
    } catch (error) {
        res.status(500).json({ message: "Server error.", error: error.message });
    }
};

// GET single product
const getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product)
            return res.status(404).json({ message: "Product not found." });
        res.json({ product });
    } catch (error) {
        res.status(500).json({ message: "Server error.", error: error.message });
    }
};

// POST create product
const createProduct = async (req, res) => {
    try {
        const product = await Product.create(withComputedStockQuantity(req.body));
        res.status(201).json({ message: "Product created successfully.", product });
    } catch (error) {
        res.status(500).json({ message: "Server error.", error: error.message });
    }
};

// PUT update product
const updateProduct = async (req, res) => {
    try {
        // Grab the pre-update state so we can detect an out-of-stock → in-stock
        // transition (that's the moment pending "Notify Me" emails should fire).
        // This is driven purely by the `inStock` toggle — the `stock` number
        // is just a display-only "N left" hint and plays no part here.
        const before = await Product.findById(req.params.id);
        if (!before) return res.status(404).json({ message: "Product not found." });

        const product = await Product.findByIdAndUpdate(req.params.id, withComputedStockQuantity(req.body), {
        returnDocument: "after",
        runValidators: true,
    });
    if (!product)
        return res.status(404).json({ message: "Product not found." });

    const wasOutOfStock = !before.inStock;
    const isNowInStock = product.inStock;
    if (wasOutOfStock && isNowInStock) {
        // Fire-and-forget — don't make the admin wait on email sending,
        // and never let it block/break the product update response.
        sendRestockNotifications(product);
    }

    // Per-size restock — for each size that went from 0 to >0, notify
    // whoever signed up for that specific size (independent of whether
    // the product's overall inStock flag changed at all).
    for (const sq of product.sizeQuantities || []) {
        const wasDepleted = getSizeQuantity(before, sq.size) <= 0;
        const isNowAvailable = (Number(sq.quantity) || 0) > 0;
        if (wasDepleted && isNowAvailable) {
            sendSizeRestockNotifications(product, sq.size);
        }
    }

    res.json({ message: "Product updated successfully.", product });
    } catch (error) {
        res.status(500).json({ message: "Server error.", error: error.message });
    }
};

// DELETE product
const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product)
            return res.status(404).json({ message: "Product not found." });

    // Delete images from Cloudinary
    for (const imageUrl of product.images) {
        const publicId = imageUrl.split("/").slice(-2).join("/").split(".")[0];
        await cloudinary.uploader.destroy(publicId);
    }

    await product.deleteOne();
    res.json({ message: "Product deleted successfully." });
    } catch (error) {
        res.status(500).json({ message: "Server error.", error: error.message });
    }
};

// POST upload image to Cloudinary
const uploadImage = async (req, res) => {
  try {
    console.log("FILE PATH:", req.file?.path);
    console.log("FILE URL:", req.file?.secure_url);
    console.log("FILE KEYS:", req.file ? Object.keys(req.file) : "no file");
    if (!req.file)
      return res.status(400).json({ message: "No image provided." });
    res.json({ url: req.file.path });
  } catch (error) {
    res.status(500).json({ message: "Image upload failed.", error: error.message });
  }
};

// GET all public products
// NOTE: out-of-stock products are intentionally included here — they should
// still be visible on the storefront (with an "Out of Stock" / "Notify Me"
// state on the frontend), not disappear from listings.
const getPublicProducts = async (req, res) => {
  try {
    // stockQuantity + sizeQuantities are insider inventory data — never sent
    // to the storefront as-is. toPublicProduct strips them and attaches a
    // computed sizeAvailability list instead.
    const products = await Product.find().sort({ createdAt: -1 });
    res.json({ products: products.map(toPublicProduct) });
  } catch (error) {
    res.status(500).json({ message: "Server error." });
  }
};

// GET single public product
// Same reasoning as above — don't 404 an out-of-stock product's detail page.
const getPublicProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found." });
    res.json({ product: toPublicProduct(product) });
  } catch (error) {
    res.status(500).json({ message: "Server error." });
  }
};

// Add to exports:
module.exports = {
    getProducts,
    getProduct,
    getPublicProducts,
    getPublicProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    uploadImage
};