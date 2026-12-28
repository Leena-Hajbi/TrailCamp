import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const homePath = isAuthenticated ? "/home" : "/";

  const handleLogout = () => {
    logout();
    window.location.href = "/login";
  };

  return (
      <nav className="landing-nav">
        <Link to={homePath} className="landing-logo">
          <span className="landing-logo-icon">♧</span>
          TrailCamp
        </Link>

        <div className="landing-nav-links">
          <Link to={`${homePath}#home`}>Home</Link>
          <Link to="/explore" className="landing-login">
            Explore
          </Link>
          <Link to="/equipment">Equipment</Link>
          <Link to= "/home">friends</Link>
          <Link to= "/home">profile</Link>
          <Link to={`${homePath}#how-it-works`}>How It Works</Link>
          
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
  );
};

export default Navbar;