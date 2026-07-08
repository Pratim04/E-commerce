const express = require("express");
const router = express.Router();
const { addNotifyRequest } = require("../controllers/notifyController");

// Public — anyone can submit their email for a "Notify Me" request
router.post("/", addNotifyRequest);

module.exports = router;
