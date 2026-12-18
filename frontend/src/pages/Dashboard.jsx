
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const stats = [
    { icon: "♧", value: "—", label: "Planned hikes" },
    { icon: "♧", value: "—", label: "Equipment rentals" },
    { icon: "♡", value: "—", label: "Saved trails" },
    { icon: "✓", value: "—", label: "Packing lists" },
  ];

  const quickActions = [
    { icon: "◎", title: "Explore New Trails", subtitle: "Find your next route", link: "/explore" },
    { icon: "♧", title: "Find Equipment", subtitle: "Rent from locals", link: "/equipment" },
    { icon: "✓", title: "Pack Smart", subtitle: "Build a checklist", link: "/packing-list" },
    { icon: "♧", title: "Meet Adventurers", subtitle: "Connect with others", link: "/friends" },
  ];

  return (
    <main className="dashboard-page">

      {/* Navigation */}
      <nav className="dashboard-nav">
        <Link to="/home" className="dashboard-brand">
          <span className="dashboard-brand-icon">△</span>
          TrailCamp
        </Link>

        <div className="dashboard-nav-links">
          <Link to="/home" className="active">Home</Link>
          <Link to="/explore">Explore</Link>
          <Link to="/friends">Friends</Link>
          <Link to="/equipment">Equipment</Link>
          <Link to="/profile">Profile</Link>
          <Link to="/home">Dashboard</Link>
        </div>

       {isAuthenticated ? (
  <div className="dashboard-user">
    <span className="dashboard-notification">♧</span>

    <span className="dashboard-avatar">
      {user?.full_name?.charAt(0)?.toUpperCase() || "A"}
    </span>

    <span className="dashboard-user-name">
      {user?.full_name?.split(" ")[0]}
    </span>

    <button onClick={handleLogout}>Log out</button>
  </div>
) : (
  <div className="dashboard-user">
    <Link to="/login" className="dashboard-login">Log in</Link>
    <Link to="/register" className="dashboard-signup">Sign up</Link>
  </div>
)}
      </nav>

      {/* Welcome */}
      <section className="dashboard-content">
        <div className="dashboard-welcome">
          <div>
            <span className="dashboard-eyebrow">YOUR ADVENTURE HUB</span>
            <h1>Welcome back, {user?.full_name?.split(" ")[0] || "Explorer"}!</h1>
            <p>Here's what's happening with your outdoor plans.</p>
          </div>

          <Link to="/explore" className="dashboard-plan-btn">
            Plan an adventure <span>＋</span>
          </Link>
        </div>

        {/* Statistics */}
        <section className="dashboard-stats">
          {stats.map((stat) => (
            <article className="dashboard-stat-card" key={stat.label}>
              <span className="dashboard-stat-icon">{stat.icon}</span>
              <div>
                <h2>{stat.value}</h2>
                <p>{stat.label}</p>
              </div>
            </article>
          ))}
        </section>

        {/* Quick actions */}
        <section className="dashboard-quick-section">
          <h2>Quick actions</h2>

          <div className="dashboard-quick-grid">
            {quickActions.map((action) => (
              <Link
                to={action.link}
                className="dashboard-quick-card"
                key={action.title}
              >
                <span className="dashboard-quick-icon">{action.icon}</span>
                <div>
                  <h3>{action.title}</h3>
                  <p>{action.subtitle}</p>
                </div>
                <span className="dashboard-arrow">›</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Main dashboard panels */}
        <section className="dashboard-panels">

          <article className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <h2>Next planned hike</h2>
              <Link to="/explore">Explore trails</Link>
            </div>

            <div className="dashboard-empty">
              <span>🥾</span>
              <h3>No planned hikes yet</h3>
              <p>Your next adventure starts with discovering a trail.</p>
              <Link to="/explore">Discover trails →</Link>
            </div>
          </article>

          <article className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <h2>Notifications</h2>
              <span>All caught up</span>
            </div>

            <div className="dashboard-empty">
              <span>♧</span>
              <h3>No new notifications</h3>
              <p>Updates from your TrailCamp community will appear here.</p>
            </div>
          </article>

        </section>

        {/* Recent activity */}
        <section className="dashboard-panel dashboard-recent">
          <div className="dashboard-panel-heading">
            <h2>Recent activity</h2>
          </div>

          <div className="dashboard-empty">
            <span>🌿</span>
            <h3>Your adventure story starts here</h3>
            <p>Your recent trips, saved trails and activities will appear here.</p>
          </div>
        </section>
      </section>

      {/* Footer */}
      <footer className="dashboard-footer">
        <div>
          <h2>🌿 TrailCamp</h2>
          <p>Explore more. Camp together.</p>
          <p>Built for outdoor days in Jordan.</p>
        </div>

        <div>
          <h3>Explore</h3>
          <Link to="/explore">Trails & maps</Link>
          <Link to="/equipment">Equipment</Link>
          <Link to="/friends">Community</Link>
        </div>

        <div>
          <h3>Plan</h3>
          <Link to="/explore">Find a trail</Link>
          <Link to="/packing-list">Packing checklist</Link>
          <Link to="/home">Dashboard</Link>
        </div>

        <div>
          <h3>TrailCamp</h3>
          <Link to="/profile">Profile</Link>
          <Link to="/home">About us</Link>
          <Link to="/home">Help centre</Link>
        </div>

        <p className="dashboard-copyright">
          © 2026 TrailCamp. Made for the wild.
        </p>
      </footer>

    </main>
  );
};

export default Dashboard;
