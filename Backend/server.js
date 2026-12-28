
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const trailsRoutes = require("./routes/trailsRoutes");
const path = require("path");
const pool = require("./config/db");
const authenticateToken = require("./middleware/authMiddleware");
const app = express();

const authRoutes = require("./routes/authroutes");
const onboardingRoutes = require("./routes/onboardingRoutes");
app.use(cors({
  origin: "http://localhost:5173"
}));
const equipmentRoutes = require("./routes/equipmentRoutes");

const recommendationsRoutes = require("./routes/recommendationsRoutes");
app.use("/api/recommendations", recommendationsRoutes);
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/onboarding", onboardingRoutes);
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);
app.get("/", (req, res) => {
  res.send("Welcome to TrailCamp API!");
});
app.use("/api/trails", trailsRoutes);
app.get("/api", (req, res) => {
  res.json({
    success: true,
    message: "TrailCamp backend is running!"
  });
});
app.use("/api/equipment", equipmentRoutes);
app.get("/api/db-test", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");

    res.json({
      success: true,
      message: "PostgreSQL connected successfully!",
      databaseTime: result.rows[0].now
    });
  } catch (error) {
    console.error("Database connection failed:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed"
    });
  }
});
// Protected route - requires a valid JWT
app.get("/api/auth/me", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT user_id, full_name, email, created_at
       FROM users
       WHERE user_id = $1`,
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    return res.status(200).json({
      success: true,
      user: result.rows[0]
    });

  } catch (error) {
    console.error("Authentication check error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Something went wrong."
    });
  }
});
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`TrailCamp API running on port ${PORT}`);
});
