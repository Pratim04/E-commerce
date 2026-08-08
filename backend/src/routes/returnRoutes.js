const express = require("express");
const router  = express.Router();
const { protect }   = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");
const {
  createReturnRequest,
  getMyReturns,
  getReturn,
  cancelReturnRequest,
  getAllReturns,
  updateReturnStatus,
  releaseReturnRefund,
} = require("../controllers/returnController");

// ── USER ROUTES (must be logged in) ─────────────────────────────────────────
router.post("/",              protect, createReturnRequest);
router.get("/my",             protect, getMyReturns);
router.get("/:id",            protect, getReturn);
router.put("/:id/cancel",     protect, cancelReturnRequest);

// ── ADMIN ROUTES ─────────────────────────────────────────────────────────────
router.get("/admin/all",                  adminOnly, getAllReturns);
router.put("/admin/:id/status",           adminOnly, updateReturnStatus);
router.post("/admin/:id/release-refund",  adminOnly, releaseReturnRefund);

module.exports = router;
