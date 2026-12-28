
const express = require("express");
const router = express.Router();
const upload = require("../middleware/uploadMiddleware");
const authenticateToken = require("../middleware/authMiddleware");

const {
  getAllEquipment,
  getEquipmentById,
  addEquipment,
  getMyEquipment,
  updateEquipment,
  deleteEquipment,
    buyEquipment,
      getMyPurchases
} = require("../controllers/equipmentController");

// Public routes
router.get("/", getAllEquipment);

// Protected routes
router.get("/my-listings", authenticateToken, getMyEquipment);
router.get("/my-purchases", authenticateToken, getMyPurchases);
router.post(
  "/",
  authenticateToken,
  upload.array("images", 5),
  addEquipment
);
router.put(
  "/:id",
  authenticateToken,
  upload.array("images", 5),
  updateEquipment
);
router.delete("/:id", authenticateToken, deleteEquipment);
router.post("/:id/buy", authenticateToken, buyEquipment);
// Keep this route after /my-listings
router.get("/:id", getEquipmentById);

module.exports = router;
