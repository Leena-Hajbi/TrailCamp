
const pool = require("../config/db");

// Complete user onboarding
const completeOnboarding = async (req, res) => {
const client = await pool.connect();

try {
    const { activities, city, fitnessLevel, bio } = req.body;
    const userId = req.user.userId;
console.log("Received onboarding data:", req.body);
    // Validate required fields
    if (
    !Array.isArray(activities) ||
    activities.length === 0 ||
    typeof city !== "string" ||
    !city.trim() ||
    typeof fitnessLevel !== "string" ||
    !fitnessLevel.trim() ||
    typeof bio !== "string"
    ) {
    return res.status(400).json({
        success: false,
        message: "Please complete all onboarding fields and select at least one activity."
    });
    }

    const cleanCity = city.trim();
    const cleanFitnessLevel = fitnessLevel.trim();
    const cleanBio = bio.trim();

    if (cleanCity.length > 100) {
    return res.status(400).json({
        success: false,
        message: "City cannot exceed 100 characters."
    });
    }

    if (cleanFitnessLevel.length > 50) {
    return res.status(400).json({
        success: false,
        message: "Fitness level cannot exceed 50 characters."
    });
    }

    if (cleanBio.length > 300) {
    return res.status(400).json({
        success: false,
        message: "Bio cannot exceed 300 characters."
    });
    }

    if (
    activities.some(
        activity => typeof activity !== "string" || !activity.trim()
    )
    ) {
    return res.status(400).json({
        success: false,
        message: "Invalid activity selection."
    });
    }

    const selectedActivities = activities.map(activity => activity.trim());

    if (new Set(selectedActivities).size !== selectedActivities.length) {
    return res.status(400).json({
        success: false,
        message: "Duplicate activities are not allowed."
    });
    }

    // Verify that all selected activities exist
    const activityResult = await client.query(
    `SELECT activity_id, activity_name
    FROM activities
    WHERE activity_name = ANY($1::varchar[])`,
    [selectedActivities]
    );

    if (activityResult.rows.length !== selectedActivities.length) {
    return res.status(400).json({
        success: false,
        message: "One or more selected activities are invalid."
    });
    }

    // Start transaction
    await client.query("BEGIN");

    // Update user profile
    const userResult = await client.query(
    `UPDATE users
    SET city = $1,
        fitness_level = $2,
        bio = $3,
        onboarding_completed = TRUE
    WHERE user_id = $4
    RETURNING user_id, full_name, email, city,
                fitness_level, bio, onboarding_completed`,
    [cleanCity, cleanFitnessLevel, cleanBio, userId]
    );

    if (userResult.rows.length === 0) {
    await client.query("ROLLBACK");

    return res.status(404).json({
        success: false,
        message: "User not found."
    });
    }

    // Replace existing favorite activities
    await client.query(
    `DELETE FROM user_favorite_activities
    WHERE user_id = $1`,
    [userId]
    );

    for (const activity of activityResult.rows) {
    await client.query(
        `INSERT INTO user_favorite_activities (user_id, activity_id)
        VALUES ($1, $2)`,
        [userId, activity.activity_id]
    );
    }

    await client.query("COMMIT");

    return res.status(200).json({
    success: true,
    message: "Onboarding completed successfully!",
    ctivities: activityResult.rows.map(
        activity => activity.activity_name
    )
    });

} catch (error) {
    await client.query("ROLLBACK");

    console.error("Onboarding error:", error.message);

    return res.status(500).json({
    success: false,
    message: "Something went wrong while saving onboarding information."
    });

} finally {
    client.release();
}
};

module.exports = {
completeOnboarding
};