const Product = require("../models/Product");
const { cloudinary } = require("../config/cloudinary");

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
        const product = await Product.create(req.body);
        res.status(201).json({ message: "Product created successfully.", product });
    } catch (error) {
        res.status(500).json({ message: "Server error.", error: error.message });
    }
};

// PUT update product
const updateProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });
    if (!product)
        return res.status(404).json({ message: "Product not found." });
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

// ADD these 2 functions in adminController.js

// GET all public products
const getPublicProducts = async (req, res) => {
  try {
    const products = await Product.find({ inStock: true }).sort({ createdAt: -1 });
    res.json({ products });
  } catch (error) {
    res.status(500).json({ message: "Server error." });
  }
};

// GET single public product
const getPublicProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, inStock: true });
    if (!product) return res.status(404).json({ message: "Product not found." });
    res.json({ product });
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