const express = require("express");
const router = express.Router();
const { getLaunchStatus } = require("../controllers/launchController");

// Public — no auth required, the frontend polls this on load.
router.get("/status", getLaunchStatus);

module.exports = router;