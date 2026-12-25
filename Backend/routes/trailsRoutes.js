
const express = require("express");
const router = express.Router();

const { getAllTrails } = require("../controllers/trailsController");

router.get("/", getAllTrails);

module.exports = router;
