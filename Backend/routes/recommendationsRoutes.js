
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");
const {
  getRecommendedTrails,
} = require("../controllers/recommendationsController");

// Protected route: get recommendations for the logged-in user
router.get("/", authenticateToken, getRecommendedTrails);

module.exports = router;
