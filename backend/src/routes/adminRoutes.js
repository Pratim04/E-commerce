const express  = require("express");
const router   = express.Router();
const { adminOnly } = require("../middleware/adminMiddleware");
const { upload }    = require("../config/cloudinary");
const { getProducts, getProduct, getPublicProducts, getPublicProduct, createProduct, updateProduct, deleteProduct, uploadImage } = require("../controllers/adminController");

// Public
router.get("/public/products",     getPublicProducts);
router.get("/public/products/:id", getPublicProduct);

// Upload
router.post("/upload", adminOnly, (req, res, next) => {
  upload.single("image")(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message });
    next();
  });
}, uploadImage);

// Admin CRUD
router.get("/products",        adminOnly, getProducts);
router.get("/products/:id",    adminOnly, getProduct);
router.post("/products",       adminOnly, createProduct);
router.put("/products/:id",    adminOnly, updateProduct);
router.delete("/products/:id", adminOnly, deleteProduct);

module.exports = router;