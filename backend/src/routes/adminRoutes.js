const express  = require("express");
const router   = express.Router();
const { adminOnly } = require("../middleware/adminMiddleware");
const { upload }    = require("../config/cloudinary");
const {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    uploadImage,
} = require("../controllers/adminController");

// Image upload
router.post("/upload", adminOnly, upload.single("image"), uploadImage);

// Products CRUD
router.get("/products",         adminOnly, getProducts);
router.get("/products/:id",     adminOnly, getProduct);
router.post("/products",        adminOnly, createProduct);
router.put("/products/:id",     adminOnly, updateProduct);
router.delete("/products/:id",  adminOnly, deleteProduct);

module.exports = router;