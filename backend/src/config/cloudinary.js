const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    return {
      folder:          "retroriwaaz/products",
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
      transformation:  [{ width: 800, height: 1000, crop: "limit", quality: "auto" }],
      timestamp:       Math.round(Date.now() / 1000),
    };
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
});

// Separate storage config for customer review photos — own folder, smaller
// transform since these are just review thumbnails, not product hero shots.
const reviewStorage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    return {
      folder:          "retroriwaaz/reviews",
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
      transformation:  [{ width: 600, height: 600, crop: "limit", quality: "auto" }],
      timestamp:       Math.round(Date.now() / 1000),
    };
  },
});

const uploadReviewImage = multer({
  storage: reviewStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
});

module.exports = { cloudinary, upload, uploadReviewImage };