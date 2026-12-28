
const pool = require("../config/db");
const fs = require("fs");
const path = require("path");
// Get all available equipment
const getAllEquipment = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        e.equipment_id,
        e.equipment_name,
        e.description,
        e.category,
        e.condition,
        e.price,
        e.image_url,
        e.location,
        e.status,
        e.created_at,
        e.user_id,
        u.full_name AS seller_name
      FROM equipment e
      JOIN users u ON e.user_id = u.user_id
      WHERE e.status = 'AVAILABLE'
      ORDER BY e.created_at DESC
    `);

    res.status(200).json({
      success: true,
      count: result.rows.length,
      equipment: result.rows
    });

  } catch (error) {
    console.error("Get equipment error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve equipment."
    });
  }
};


// Get equipment details by ID
const getEquipmentById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      SELECT
        e.*,
        u.full_name AS seller_name
      FROM equipment e
      JOIN users u ON e.user_id = u.user_id
      WHERE e.equipment_id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Equipment not found."
      });
    }

    res.status(200).json({
      success: true,
      equipment: result.rows[0]
    });

  } catch (error) {
    console.error("Get equipment details error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve equipment details."
    });
  }
};


// Add new equipment

const addEquipment = async (req, res) => {
  try {
    const {
      equipment_name,
      description,
      category,
      condition,
      price,
      location
    } = req.body;

    if (
      !equipment_name?.trim() ||
      !category?.trim() ||
      !condition?.trim() ||
      price === undefined ||
      price === null ||
      price === "" ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid equipment details and a price greater than zero."
      });
    }

    const imageUrls = (req.files || []).map(
      (file) => `/uploads/equipment/${file.filename}`
    );

    const mainImage = imageUrls.length > 0
      ? imageUrls[0]
      : null;

    const result = await pool.query(`
      INSERT INTO equipment (
        user_id,
        equipment_name,
        description,
        category,
        condition,
        price,
        image_url,
        image_urls,
        location
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `, [
      req.user.userId,
      equipment_name.trim(),
      description || null,
      category.trim(),
      condition.trim(),
      Number(price),
      mainImage,
      imageUrls,
      location || null
    ]);

    res.status(201).json({
      success: true,
      message: "Equipment added successfully.",
      equipment: result.rows[0]
    });

  } catch (error) {
    // Remove uploaded files if saving the equipment fails
    if (req.files) {
      req.files.forEach((file) => {
        fs.unlink(
          path.join(__dirname, "../uploads/equipment", file.filename),
          () => {}
        );
      });
    }

    console.error("Add equipment error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to add equipment."
    });
  }
};


// Get equipment listed by the logged-in user
const getMyEquipment = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM equipment
      WHERE user_id = $1
      ORDER BY created_at DESC
    `, [req.user.userId]);

    res.status(200).json({
      success: true,
      count: result.rows.length,
      equipment: result.rows
    });

  } catch (error) {
    console.error("Get my equipment error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve your listings."
    });
  }
};


// Update equipment

const updateEquipment = async (req, res) => {
  const uploadedFiles = req.files || [];

  try {
    const { id } = req.params;

    const {
      equipment_name,
      description,
      category,
      condition,
      price,
      location
    } = req.body;

    if (
      !equipment_name?.trim() ||
      !category?.trim() ||
      !condition?.trim() ||
      price === undefined ||
      price === null ||
      price === "" ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid equipment details and a price greater than zero."
      });
    }

    // Get the existing listing and verify ownership.
    const existingResult = await pool.query(
      `SELECT image_urls, image_url
       FROM equipment
       WHERE equipment_id = $1 AND user_id = $2`,
      [id, req.user.userId]
    );

    if (existingResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Equipment not found or you are not its owner."
      });
    }

    const existing = existingResult.rows[0];

    const oldImages =
      Array.isArray(existing.image_urls) && existing.image_urls.length > 0
        ? existing.image_urls
        : existing.image_url
          ? [existing.image_url]
          : [];

    // Parse the images the user wants to keep.
    let keptImages = [];

    try {
      const parsed = req.body.keptImages
        ? JSON.parse(req.body.keptImages)
        : oldImages;

      if (!Array.isArray(parsed)) {
        throw new Error("Invalid image list.");
      }

      // Only allow keeping images that already belong to this listing.
      keptImages = parsed.filter(
        (image) => typeof image === "string" && oldImages.includes(image)
      );
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid image selection."
      });
    }

    const newImages = uploadedFiles.map(
      (file) => `/uploads/equipment/${file.filename}`
    );

    const finalImages = [...keptImages, ...newImages];

    if (finalImages.length > 5) {
      return res.status(400).json({
        success: false,
        message: "You can upload a maximum of 5 images."
      });
    }

    const mainImage = finalImages[0] || null;

    const result = await pool.query(
      `UPDATE equipment
       SET
         equipment_name = $1,
         description = $2,
         category = $3,
         condition = $4,
         price = $5,
         image_url = $6,
         image_urls = $7,
         location = $8
       WHERE equipment_id = $9
         AND user_id = $10
       RETURNING *`,
      [
        equipment_name.trim(),
        description || null,
        category.trim(),
        condition.trim(),
        Number(price),
        mainImage,
        finalImages,
        location || null,
        id,
        req.user.userId
      ]
    );

    // Delete old image files that the user removed.
    const removedImages = oldImages.filter(
      (image) => !finalImages.includes(image)
    );

    removedImages.forEach((image) => {
      if (image.startsWith("/uploads/equipment/")) {
        const filePath = path.join(
          __dirname,
          "..",
          image.replace(/^\/uploads\//, "uploads/")
        );

        fs.unlink(filePath, () => {});
      }
    });

    res.status(200).json({
      success: true,
      message: "Equipment updated successfully.",
      equipment: result.rows[0]
    });

  } catch (error) {
    // Remove newly uploaded files if the update fails.
    uploadedFiles.forEach((file) => {
      fs.unlink(
        path.join(__dirname, "../uploads/equipment", file.filename),
        () => {}
      );
    });

    console.error("Update equipment error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update equipment."
    });
  }
};



// Delete equipment
const deleteEquipment = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      DELETE FROM equipment
      WHERE equipment_id = $1
        AND user_id = $2
      RETURNING equipment_id
    `, [id, req.user.userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Equipment not found or you are not its owner."
      });
    }

    res.status(200).json({
      success: true,
      message: "Equipment deleted successfully."
    });

  } catch (error) {
    console.error("Delete equipment error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to delete equipment."
    });
  }
};


const buyEquipment = async (req, res) => {
  let client;

  try {
    client = await pool.connect();

    await client.query("BEGIN");

    const buyerId = req.user.userId;
    const equipmentId = req.params.id;

    // Lock the equipment row during the purchase.
    const equipmentResult = await client.query(
      `SELECT equipment_id, user_id, price, status
       FROM equipment
       WHERE equipment_id = $1
       FOR UPDATE`,
      [equipmentId]
    );

    if (equipmentResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Equipment not found."
      });
    }

    const equipment = equipmentResult.rows[0];
    const sellerId = equipment.user_id;

    // Prevent purchasing your own equipment.
    if (Number(buyerId) === Number(sellerId)) {
      await client.query("ROLLBACK");

      return res.status(403).json({
        success: false,
        message: "You cannot buy your own equipment."
      });
    }

    // Prevent purchasing equipment that is already sold.
    if (equipment.status !== "AVAILABLE") {
      await client.query("ROLLBACK");

      return res.status(409).json({
        success: false,
        message: "This equipment is no longer available."
      });
    }

    // Record the purchase.
    const purchaseResult = await client.query(
      `INSERT INTO purchases
       (equipment_id, buyer_id, seller_id, purchase_price)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        equipment.equipment_id,
        buyerId,
        sellerId,
        equipment.price
      ]
    );

    // Mark equipment as sold.
    await client.query(
      `UPDATE equipment
       SET status = 'SOLD'
       WHERE equipment_id = $1`,
      [equipmentId]
    );

    await client.query("COMMIT");

    return res.status(201).json({
      success: true,
      message: "Equipment purchased successfully!",
      purchase: purchaseResult.rows[0]
    });

  } catch (error) {
    if (client) {
      await client.query("ROLLBACK").catch(() => {});
    }

    console.error("Purchase error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to complete the purchase."
    });

  } finally {
    if (client) {
      client.release();
    }
  }
};

const getMyPurchases = async (req, res) => {
  try {
    const buyerId = req.user.userId;

    const result = await pool.query(
      `SELECT
          p.purchase_id,
          p.equipment_id,
          p.purchase_price,
          p.purchased_at,
          e.equipment_name,
          e.description,
          e.category,
          e.condition,
          e.image_url,
          e.location,
          seller.full_name AS seller_name
       FROM purchases p
       JOIN equipment e
         ON p.equipment_id = e.equipment_id
       JOIN users seller
         ON p.seller_id = seller.user_id
       WHERE p.buyer_id = $1
       ORDER BY p.purchased_at DESC`,
      [buyerId]
    );

    return res.status(200).json({
      success: true,
      purchases: result.rows
    });

  } catch (error) {
    console.error("Get my purchases error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your purchases."
    });
  }
};

module.exports = {
  getAllEquipment,
  getEquipmentById,
  addEquipment,
  getMyEquipment,
  updateEquipment,
  deleteEquipment,
  buyEquipment,
  getMyPurchases
};
