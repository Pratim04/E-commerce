const express = require("express");
const router = express.Router();
const {
  signup,
  login,
  forgotPassword,
  resetPassword,
} = require("../controllers/authController");

router.post("/signup", signup);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

// router.post("/make-admin", async (req, res) => {
//   try {
//     const User = require("../models/User");
//     const user = await User.findOneAndUpdate(
//       { email: req.body.email },
//       { role: "admin" },
//       { new: true },
//     );
//     res.json({ message: "Done", role: user.role });
//   } catch (err) {
//     res.json({ error: err.message });
//   }
// });


module.exports = router;
