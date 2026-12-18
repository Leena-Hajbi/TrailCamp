
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { getRecommendedTrails } from "../services/recommendationsService";

const Home = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [availableActivities, setAvailableActivities] = useState([]);
  const [selectedActivities, setSelectedActivities] = useState([]);
  const [trails, setTrails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Load activities and recommendations
  useEffect(() => {
    const loadRecommendations = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getRecommendedTrails(token);

        setAvailableActivities(data.availableActivities);
        setSelectedActivities(data.selectedActivities);
        setTrails(data.trails);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadRecommendations();
  }, [token]);

  // Toggle an activity and update recommendations immediately
  const toggleActivity = async (activity) => {
    const updatedActivities = selectedActivities.includes(activity)
      ? selectedActivities.filter((item) => item !== activity)
      : [...selectedActivities, activity];

    setSelectedActivities(updatedActivities);
    setLoading(true);
    setError("");

    try {
      const data = await getRecommendedTrails(token, updatedActivities);
      setTrails(data.trails);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="home-page">
      <header className="home-header">
        <h2 className="home-logo">TrailCamp</h2>

        <div className="home-header-right">
          <span>Hello, {user?.full_name || "Adventurer"}!</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <section className="home-welcome">
        <span className="home-eyebrow">YOUR NEXT ADVENTURE STARTS HERE</span>
        <h1>Explore More. Camp Together.</h1>
        <p>
          Discover outdoor experiences that match your interests.
        </p>
      </section>

      <section className="recommendations-section">
        <div className="recommendations-heading">
          <div>
            <span className="home-eyebrow">MADE FOR YOU</span>
            <h2>Recommended Trails</h2>
            <p>Choose your favorite activities to discover matching trails.</p>
          </div>
        </div>

        <div className="activity-filters">
          {availableActivities.map((activity) => (
            <button
              key={activity}
              type="button"
              className={
                selectedActivities.includes(activity)
                  ? "activity-filter active"
                  : "activity-filter"
              }
              onClick={() => toggleActivity(activity)}
              aria-pressed={selectedActivities.includes(activity)}
            >
              {selectedActivities.includes(activity) ? "✓ " : "+ "}
              {activity}
            </button>
          ))}
        </div>

        {error && (
          <p className="recommendation-error">{error}</p>
        )}

        {loading ? (
          <p className="recommendation-message">
            Finding your next adventure...
          </p>
        ) : trails.length === 0 ? (
          <div className="recommendation-empty">
            <h3>No matching trails yet</h3>
            <p>
              Select another activity to discover more adventures.
            </p>
          </div>
        ) : (
          <div className="trail-grid">
            {trails.map((trail) => (
              <article className="trail-card" key={trail.trail_id}>
                <div className="trail-card-placeholder">
                  <span>🌿</span>
                </div>

                <div className="trail-card-content">
                  <span className="trail-location">
                    📍 {trail.location}
                  </span>

                  <h3>{trail.trail_name}</h3>

                  <p>{trail.description}</p>

                  <span className="trail-difficulty">
                    {trail.difficulty}
                  </span>

                  <div className="trail-activities">
                    {trail.activities.map((activity) => (
                      <span key={activity}>{activity}</span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default Home;
