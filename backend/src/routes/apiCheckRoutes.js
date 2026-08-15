const express = require("express");
const router = express.Router();
const {apiStatus}= require("../controllers/healthController");

router.get("/",apiStatus);

module.exports = router;