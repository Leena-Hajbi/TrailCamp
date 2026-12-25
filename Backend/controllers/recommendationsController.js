const pool = require("../config/db");

// Get personalized trail recommendations
const getRecommendedTrails = async (req, res) => {
  try {
    const userId = req.user.userId;

    // 1. Get the user's onboarding information
    const userResult = await pool.query(
      `SELECT city, fitness_level
       FROM users
       WHERE user_id = $1
         AND onboarding_completed = TRUE`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Please complete onboarding first."
      });
    }

    const { city, fitness_level } = userResult.rows[0];

    // 2. Get available activities
    const activitiesResult = await pool.query(
      `SELECT activity_name
       FROM activities
       ORDER BY activity_id`
    );

    const availableActivities = activitiesResult.rows.map(
      row => row.activity_name
    );

    // 3. Get selected activities
    let selectedActivities;

    if (req.query.activities !== undefined) {
      // String() also handles ?activities=a&activities=b
      selectedActivities = String(req.query.activities)
        .split(",")
        .map(activity => activity.trim())
        .filter(Boolean);

      if (
        selectedActivities.length === 0 ||
        new Set(selectedActivities).size !== selectedActivities.length ||
        selectedActivities.some(
          activity => !availableActivities.includes(activity)
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid activity selection."
        });
      }
    } else {
      const favoritesResult = await pool.query(
        `SELECT a.activity_name
         FROM user_favorite_activities ufa
         JOIN activities a
           ON a.activity_id = ufa.activity_id
         WHERE ufa.user_id = $1`,
        [userId]
      );

      selectedActivities = favoritesResult.rows.map(
        row => row.activity_name
      );
    }

    // 4. Get trails and calculate fitness scores
    const trailsResult = await pool.query(
      `SELECT
          t.trail_id,
          t.trail_name,
          t.location,
          t.description,
          t.difficulty,
          t.image_url,
          ARRAY_AGG(DISTINCT a.activity_name) AS activities,

          COUNT(DISTINCT CASE
            WHEN a.activity_name = ANY($1::varchar[])
            THEN a.activity_name
          END)::int AS matching_activities,

          CASE
            WHEN LOWER(TRIM($2)) = 'beginner'
                 AND LOWER(TRIM(t.difficulty)) = 'beginner'
            THEN 30
            WHEN LOWER(TRIM($2)) = 'intermediate'
                 AND LOWER(TRIM(t.difficulty)) = 'moderate'
            THEN 30
            WHEN LOWER(TRIM($2)) = 'advanced'
                 AND LOWER(TRIM(t.difficulty)) = 'difficult'
            THEN 30
            WHEN LOWER(TRIM($2)) = 'intermediate'
                 AND LOWER(TRIM(t.difficulty)) = 'beginner'
            THEN 20
            WHEN LOWER(TRIM($2)) = 'advanced'
                 AND LOWER(TRIM(t.difficulty)) = 'moderate'
            THEN 20
            ELSE 0
          END AS fitness_score

       FROM trails t
       JOIN trail_activities ta
         ON t.trail_id = ta.trail_id
       JOIN activities a
         ON a.activity_id = ta.activity_id

       -- Beginners (or unknown level) never get difficult trails
       WHERE NOT (
         COALESCE(LOWER(TRIM($2)), 'beginner') = 'beginner'
         AND LOWER(TRIM(t.difficulty)) = 'difficult'
       )

       GROUP BY t.trail_id

       -- No selected activities: return trails ranked by fitness only
       HAVING cardinality($1::varchar[]) = 0
          OR COUNT(DISTINCT CASE
               WHEN a.activity_name = ANY($1::varchar[])
               THEN a.activity_name
             END) > 0

       ORDER BY t.trail_id`,
      [selectedActivities, fitness_level]
    );

    // 5. Build response with recommendation scores
    const trails = trailsResult.rows
      .map(trail => {
        const activityScore =
          selectedActivities.length > 0
            ? (trail.matching_activities / selectedActivities.length) * 70
            : 0;

        return {
          ...trail,
          recommendation_score: Math.round(
            activityScore + Number(trail.fitness_score)
          )
        };
      })
      .sort(
        (a, b) =>
          b.recommendation_score - a.recommendation_score ||
          b.matching_activities - a.matching_activities ||
          a.trail_id - b.trail_id
      );

    return res.status(200).json({
      success: true,
      userPreferences: {
        city,
        fitness_level
      },
      availableActivities,
      selectedActivities,
      trails
    });

  } catch (error) {
    console.error("Recommendations error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve recommended trails."
    });
  }
};

module.exports = {
  getRecommendedTrails
};