const express = require("express");
const router  = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { uploadReviewImage: uploadMiddleware } = require("../config/cloudinary");

const {
  getProductReviews,
  getMyReview,
  createReview,
  updateReview,
  deleteReview,
  uploadReviewImage,
} = require("../controllers/reviewController");

// Public
router.get("/product/:productId", getProductReviews);

// Protected — static routes first, so they don't get swallowed by /:productId below
router.get("/mine/:productId", protect, getMyReview);

router.post("/upload-image", protect, (req, res, next) => {
  uploadMiddleware.single("image")(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message });
    next();
  });
}, uploadReviewImage);

router.post("/:productId",     protect, createReview);
router.put("/:id",             protect, updateReview);
router.delete("/:id",          protect, deleteReview);

module.exports = router;