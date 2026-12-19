import { useContext } from "react";
import { Link, NavLink } from "react-router-dom";
import { UserContext } from "./UserContext";
import { getStoredUser } from "../../api";

function Header() {
  const { user: contextUser } = useContext(UserContext);
  const user = contextUser || getStoredUser();

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link to="/" className="brand-link">
          <img src="/images/logo.JPG" alt="LinCVenue logo" className="brand-logo" />
          <span className="brand-subtitle">Art Spaces & Exhibitions</span>
        </Link>

        <nav className="header-nav">
          <NavLink to="/VenueFilter" className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}>
            Galleries & Venues
          </NavLink>
          <NavLink to="/ActivityFilter" className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}>
            Events & Activities
          </NavLink>
          <NavLink to="/UserFilter" className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}>
            Community
          </NavLink>

          {user ? (
            <>
              <NavLink to="/messenger" className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}>
                Messenger
              </NavLink>
              <NavLink
                to={user.role === "Venue Owner" ? "/venuedashboard" : "/dashboard"}
                className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}
              >
                Dashboard
              </NavLink>
              <Link to="/logout" className="nav-pill nav-pill-outline">
                Log Out
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-item">
                Sign In
              </Link>
              <Link to="/register" className="nav-pill">
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Header;
