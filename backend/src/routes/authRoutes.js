const express = require("express");
const router = express.Router();
const {
  signup,
  login,
  forgotPassword,
  resetPassword,
  verifyOtp,
  resendOtp,
  googleAuth,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const User = require("../models/User");
const bcrypt = require("bcryptjs");



// router.get("/verify-email/:token", verifyEmail);
router.post("/google", googleAuth);
router.post("/verify-otp", verifyOtp);
router.post("/resend-otp", resendOtp);
router.post("/signup", signup);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

// GET /api/auth/profile
router.get("/profile", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("name email phone createdAt");
    res.json({
      user: {
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        joined: user.createdAt
          ? new Date(user.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })
          : "",
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch profile" });
  }
});

// PUT /api/auth/profile
router.put("/profile", protect, async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, email, phone },
      { returnDocument: "after", runValidators: true }
    ).select("name email phone createdAt");
    res.json({
      user: {
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        joined: user.createdAt
          ? new Date(user.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })
          : "",
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to update profile" });
  }
});

// GET /api/auth/address
router.get("/address", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("savedAddress");
    res.json({ address: user.savedAddress || {} });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch address" });
  }
});

// PUT /api/auth/address
router.put("/address", protect, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { savedAddress: req.body },
      { returnDocument: "after", runValidators: false }
    ).select("savedAddress");
    res.json({ address: user.savedAddress });
  } catch (err) {
    res.status(500).json({ message: "Failed to save address" });
  }
});

// PUT /api/auth/change-password
router.put("/change-password", protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id);
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) return res.status(400).json({ message: "Current password is incorrect" });
    user.password = newPassword;
    await user.save(); // triggers the pre-save hash
    res.json({ message: "Password changed successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to change password" });
  }
});

// PUT /api/auth/set-password (Google users setting a password for the first time)
router.put("/set-password", protect, async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters." });
    }
    const user = await User.findById(req.user.id);
    if (user.authProvider !== "google") {
      return res.status(400).json({ message: "Use change-password instead." });
    }
    user.password = newPassword;
    user.authProvider = "local"; // now has a password — treat as local going forward
    await user.save();
    res.json({ message: "Password set successfully! You can now also log in with your email and password.", authProvider: "local" });
  } catch (err) {
    res.status(500).json({ message: "Failed to set password." });
  }
});

module.exports = router;