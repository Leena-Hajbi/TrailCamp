
const pool = require("../config/db");



const getAllTrails = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        t.trail_id,
        t.trail_name,
        t.location,
        t.description,
        t.difficulty,
        t.image_url,
        t.latitude,
        t.longitude,
        t.distance_km,
        t.duration_minutes,
        t.duration_text,
        t.elevation_gain_m,

        COALESCE(
          (
            SELECT json_agg(
              a.activity_name
              ORDER BY a.activity_id
            )
            FROM trail_activities ta
            JOIN activities a
              ON a.activity_id = ta.activity_id
            WHERE ta.trail_id = t.trail_id
          ),
          '[]'::json
        ) AS activities,

        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'latitude', rp.latitude,
                'longitude', rp.longitude
              )
              ORDER BY rp.sequence_number
            )
            FROM trail_route_points rp
            WHERE rp.trail_id = t.trail_id
          ),
          '[]'::json
        ) AS route_points

      FROM trails t
      ORDER BY t.trail_id ASC
    `);

    res.status(200).json({
      success: true,
      count: result.rows.length,
      trails: result.rows
    });

  } catch (error) {
    console.error("Get trails error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve trails."
    });
  }
};

module.exports = { getAllTrails };


