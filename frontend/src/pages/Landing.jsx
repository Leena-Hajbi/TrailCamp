import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getRecommendedTrails } from "../services/recommendationsService";
import { getAllTrails } from "../services/trailsService";

const Landing = () => {
  const { user, token, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  // Search states
  const [destination, setDestination] = useState("");
  const [adventureType, setAdventureType] = useState("Hiking");
  const [tripDate, setTripDate] = useState("");
const [searchError, setSearchError] = useState("");
  // Destination states
  const [destinations, setDestinations] = useState([]);
  const [destinationsLoading, setDestinationsLoading] = useState(true);
  const [destinationsError, setDestinationsError] = useState("");

  // Recommendations states
  const [recommendedTrails, setRecommendedTrails] = useState([]);
  const [recommendationsLoading, setRecommendationsLoading] = useState(false);
  const [recommendationsError, setRecommendationsError] = useState("");

  // Load destinations from database
  useEffect(() => {
    const loadDestinations = async () => {
      try {
        setDestinationsLoading(true);
        setDestinationsError("");

        const data = await getAllTrails();

        const uniqueDestinations = [
          ...new Set(
            data
              .map((trail) => trail.location)
              .filter((location) => location && location.trim() !== "")
          ),
        ].sort((a, b) => a.localeCompare(b));

        setDestinations(uniqueDestinations);
      } catch (error) {
        console.error("Failed to load destinations:", error);
        setDestinationsError("Unable to load destinations.");
      } finally {
        setDestinationsLoading(false);
      }
    };

    loadDestinations();
  }, []);

  // Load personalized recommendations
  useEffect(() => {
    const loadRecommendations = async () => {
      if (!isAuthenticated || !token) {
        setRecommendedTrails([]);
        return;
      }

      try {
        setRecommendationsLoading(true);
        setRecommendationsError("");

        const data = await getRecommendedTrails(token);
        setRecommendedTrails(data.trails || []);
      } catch (error) {
        console.error("Failed to load recommendations:", error);
        setRecommendationsError(error.message);
      } finally {
        setRecommendationsLoading(false);
      }
    };

    loadRecommendations();
  }, [isAuthenticated, token]);

  // Search function
const handleSearch = () => {
  if (!destination) {
    setSearchError("Please select a destination before searching.");
    return;
  }

  if (!tripDate) {
    setSearchError("Please select a trip date before searching.");
    return;
  }

  setSearchError("");

  const searchParams = new URLSearchParams({
    destination,
    activity: adventureType,
    date: tripDate,
  });

  navigate(`/explore?${searchParams.toString()}`);
};

  // Logout function
  const handleLogout = () => {
    logout();
    window.location.href = "/login";
  };

  // Popular trails
  const trails = [
    {
      location: "AQABA, JORDAN",
      name: "Wadi Rum Sunset",
      details: "8.4 km · Moderate",
      image:
        "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1000",
      className: "popular-large",
    },
    {
      location: "TAFILAH, JORDAN",
      name: "Dana Village Loop",
      details: "6.2 km · Easy",
      image:
        "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=800",
    },
    {
      location: "AJLOUN, JORDAN",
      name: "Ajloun Forest Path",
      details: "10.1 km · Moderate",
      image:
        "https://images.unsplash.com/photo-1448375240586-882707db888b?w=800",
    },
    {
      location: "MADABA, JORDAN",
      name: "Wadi Mujib Canyon",
      details: "5.8 km · Hard",
      image:
        "https://images.unsplash.com/photo-1472396961693-142e6e269027?w=1000",
      className: "popular-wide",
    },
  ];

  // Featured equipment
  const equipment = [
    {
      icon: "⛺",
      category: "TENTS",
      name: "Summit 2P Tent",
      price: "8 JOD / day",
    },
    {
      icon: "🛏️",
      category: "SLEEPING BAGS",
      name: "Down Sleeping Bag",
      price: "5 JOD / day",
    },
    {
      icon: "🎒",
      category: "BACKPACKS",
      name: "Trail 40L Backpack",
      price: "6 JOD / day",
    },
    {
      icon: "🍳",
      category: "COOKING",
      name: "Compact Camp Stove",
      price: "4 JOD / day",
    },
  ];

  return (
    <main className="landing-page">
      {/* Navigation */}
      <nav className="landing-nav">
        <Link to="/" className="landing-logo">
          <span className="landing-logo-icon">♧</span>
          TrailCamp
        </Link>

        <div className="landing-nav-links">
          <a href="#home">Home</a>
          <Link to="/explore" className="landing-login">
            Explore
          </Link>
          <a href="/equipment">Equipment</a>
           <Link to= "/home">friends</Link>
          <Link to= "/home">profile</Link>
          <a href="#how-it-works">How It Works</a>
        </div>

        {isAuthenticated ? (
          <div className="landing-auth landing-logged-in">
            <button
              className="landing-notification"
              aria-label="Notifications"
            >
              🕭
            </button>

            <span className="landing-avatar">
              {user?.full_name?.charAt(0)?.toUpperCase() || "U"}
            </span>

            <span className="landing-user-name">
              {user?.full_name?.split(" ")[0]}
            </span>

            <button className="landing-logout" onClick={handleLogout}>
              Log out
            </button>
          </div>
        ) : (
          <div className="landing-auth">
            <Link to="/login" className="landing-login">
              Log in
            </Link>
            <Link to="/register" className="landing-signup">
              Sign up
            </Link>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="landing-hero" id="home">
        <div className="landing-hero-content">
          <span className="landing-eyebrow">
            EXPLORE JORDAN, TOGETHER
          </span>

          <h1>
            Your Next Adventure
            <br />
            Starts Here.
          </h1>

          <p>
            Discover breathtaking trails, get organised, and get everything
            you need for your next outdoor experience.
          </p>
        </div>

        {/* Search */}
        <div className="landing-search">
          <div className="landing-search-field">
            <label>DESTINATION</label>

            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              disabled={destinationsLoading || destinations.length === 0}
            >
              <option value="">
                {destinationsLoading
                  ? "Loading destinations..."
                  : destinations.length === 0
                  ? "No destinations available"
                  : "Select your destination"}
              </option>

              {destinations.map((location) => (
                <option key={location} value={location}>
                  {location.replace(/, Jordan$/i, "")}
                </option>
              ))}
            </select>

            {destinationsError && (
              <small className="search-error">
                {destinationsError}
              </small>
            )}
          </div>

          <div className="landing-search-field">
            <label>ADVENTURE TYPE</label>

            <select
              value={adventureType}
              onChange={(e) => setAdventureType(e.target.value)}
            >
              <option value="Hiking">Hiking</option>
              <option value="Camping">Camping</option>
              <option value="Nature Exploration">
                Nature Exploration
              </option>
              <option value="Cultural Tourism">
                Cultural Tourism
              </option>
            </select>
          </div>

          <div className="landing-search-field">
            <label>DATE</label>

            <input
              type="date"
              value={tripDate}
              min={new Date().toLocaleDateString("en-CA")}
              onChange={(e) => setTripDate(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="landing-search-btn"
            onClick={handleSearch}
            disabled={destinationsLoading || destinations.length === 0}
          >
            Search →
          </button>
        </div>
        {searchError && (
  <div className="search-error-message" role="alert">
    <span>⚠</span>
    {searchError}
  </div>
)}
      </section>

      {/* Feature cards */}
      <section className="landing-feature-cards">
        <article className="landing-feature-card">
          <span className="landing-feature-icon">◎</span>
          <h3>Explore Trails</h3>
          <p>
            Discover hiking trails, camping locations, and tourist attractions.
          </p>
          <Link to="/explore">Explore Map →</Link>
        </article>

        <article className="landing-feature-card">
          <span className="landing-feature-icon orange">♧</span>
          <h3>Plan Your Trip</h3>
          <p>Split costs fairly and pack smart for your adventure.</p>
          <Link to="/explore">Open Planner →</Link>
        </article>

        <article className="landing-feature-card">
          <span className="landing-feature-icon">△</span>
          <h3>Gear Up</h3>
          <p>Rent or purchase quality camping equipment.</p>
          <Link to="/equipment">Explore Marketplace →</Link>
        </article>
      </section>

      {/* Personalized recommendations */}
      {isAuthenticated && (
        <section className="landing-recommendations">
          <div className="section-heading">
            <span className="section-subtitle">PERSONALIZED FOR YOU</span>
            <h2>Recommended for You</h2>
            <p>
              Adventures selected based on your favorite activities
              and fitness level.
            </p>
          </div>

          {recommendationsLoading ? (
            <p className="recommendations-message">
              Finding the best adventures for you...
            </p>
          ) : recommendationsError ? (
            <p className="recommendations-message">
              {recommendationsError}
            </p>
          ) : recommendedTrails.length === 0 ? (
            <p className="recommendations-message">
              No recommendations available yet. Update your favorite activities
              to discover more adventures!
            </p>
          ) : (
            <div className="trails-grid">
              {recommendedTrails.map((trail) => (
                <article className="trail-card" key={trail.trail_id}>
                  {trail.image_url ? (
                    <img
                      src={trail.image_url}
                      alt={trail.trail_name}
                      className="trail-card-image"
                    />
                  ) : (
                    <div className="trail-card-placeholder">🏕️</div>
                  )}

                  <div className="trail-card-content">
                    <span className="trail-location">
                      {trail.location}
                    </span>

                    <h3>{trail.trail_name}</h3>

                    <p>{trail.description}</p>

                    <div className="trail-details">
                      <span>{trail.difficulty}</span>
                      <span>
                        {trail.matching_activities} matching activities
                      </span>
                    </div>

                    <div className="recommendation-score">
                      <div className="score-label">
                        <span>Match Score</span>
                        <strong>
                          {trail.recommendation_score}%
                        </strong>
                      </div>

                      <div className="score-bar">
                        <div
                          className="score-progress"
                          style={{
                            width: `${trail.recommendation_score}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="trail-activities">
                      {trail.activities?.map((activity) => (
                        <span key={activity}>{activity}</span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Popular trails */}
      <section className="landing-section landing-popular" id="trails">
        <div className="landing-section-top">
          <div>
            <span className="landing-eyebrow">
              HANDPICKED ADVENTURES
            </span>
            <h2>Popular in Jordan</h2>
            <p>
              From rose-red canyons to pine-covered highlands, find a trail
              that moves you.
            </p>
          </div>

          <Link to="/explore" className="landing-outline-btn">
            View all trails
          </Link>
        </div>

        <div className="landing-popular-grid">
          {trails.map((trail) => (
            <article
              className={`landing-popular-card ${trail.className || ""}`}
              key={trail.name}
              style={{ backgroundImage: `url(${trail.image})` }}
            >
              <div className="landing-popular-info">
                <span>{trail.location}</span>
                <h3>{trail.name}</h3>
                <p>{trail.details}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Featured equipment */}
      <section className="landing-equipment-section" id="equipment">
        <div className="landing-section-top">
          <div>
            <span className="landing-eyebrow">
              READY FOR THE TRAIL
            </span>
            <h2>Featured equipment</h2>
            <p>
              Reliable gear from trusted members of the TrailCamp community.
            </p>
          </div>

          <Link to="/equipment" className="landing-outline-btn">
            Shop all gear
          </Link>
        </div>

        <div className="landing-equipment-grid">
          {equipment.map((item) => (
            <article className="landing-equipment-card" key={item.name}>
              <div className="landing-equipment-image">
                <span>{item.icon}</span>
              </div>

              <div className="landing-equipment-info">
                <span className="landing-equipment-category">
                  {item.category}
                </span>
                <h3>{item.name}</h3>
                <p>{item.price}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="landing-section landing-how" id="how-it-works">
        <span className="landing-eyebrow">SIMPLE BY DESIGN</span>
        <h2>How TrailCamp works</h2>

        <div className="landing-steps">
          <article>
            <span>01</span>
            <div>
              <h3>Discover</h3>
              <p>
                Find routes, campsites and hidden places across Jordan.
              </p>
            </div>
          </article>

          <article>
            <span>02</span>
            <div>
              <h3>Plan together</h3>
              <p>
                Organise your costs, people and packing list in one place.
              </p>
            </div>
          </article>

          <article>
            <span>03</span>
            <div>
              <h3>Gear up &amp; go</h3>
              <p>
                Rent what you need and head outdoors with confidence.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Community stories */}
      <section className="landing-community">
        <div className="landing-community-content">
          <span className="landing-eyebrow">COMMUNITY STORIES</span>
          <h2>Made for memorable days outside.</h2>

          <p>
            “TrailCamp made our first group hike feel effortless. We found
            the Dana trail, split our transport costs and rented two sleeping
            bags — all in one evening.”
          </p>

          <div className="landing-story-author">
            <span>R</span>
            <div>
              <strong>Rana Khoury</strong>
              <small>Amman · Verified explorer</small>
            </div>
          </div>
        </div>

        <div className="landing-community-image">
          <span>🏞️</span>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-footer-brand">
          <h2>🌿 TrailCamp</h2>
          <p>Explore more. Camp together.</p>
          <p>Built for outdoor days in Jordan.</p>
        </div>

        <div>
          <h3>Explore</h3>
          <Link to="/explore">Trails &amp; maps</Link>
          <Link to="/equipment">Equipment</Link>
          <Link to="/friends">Community</Link>
        </div>

        <div>
          <h3>Plan</h3>
          <Link to="/explore">Cost calculator</Link>
          <Link to="/packing-list">Packing checklist</Link>
          <Link to="/home">Dashboard</Link>
        </div>

        <div>
          <h3>TrailCamp</h3>
          <Link to="/profile">About us</Link>
          <Link to="/home">Safety</Link>
          <Link to="/home">Help centre</Link>
        </div>

        <p className="landing-copyright">
          © 2026 TrailCamp. Made for the wild.
          <span>Privacy · Terms · Cookies</span>
        </p>
      </footer>
    </main>
  );
};

export default Landing;
