
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");
const { completeOnboarding } = require("../controllers/onboardingController");

// Protected onboarding endpoint
router.post("/", authenticateToken, completeOnboarding);

module.exports = router;
