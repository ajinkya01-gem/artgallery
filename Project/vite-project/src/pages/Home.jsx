import { useContext } from "react";
import { Link } from "react-router-dom";
import Header from "./components/Header";
import { UserContext } from "./components/UserContext";
import { getStoredUser } from "../api";

function Home() {
  const { user: contextUser } = useContext(UserContext);
  const user = contextUser || getStoredUser();

  return (
    <div className="page-shell">
      <Header />
      <main className="home-hero">
        <div className="home-hero-grid">
          <div className="home-hero-copy">
            <span className="hero-badge">Curated Art Spaces & Community</span>
            <h1>Art Viewing & Exhibition Hosting, Done Right</h1>
            <p>
              LinCVenue connects emerging artists, curators, gallery owners, and art enthusiasts.
              Discover inspiring galleries, book exhibition slots and workshops, showcase featured
              artworks, and message collaborators in real time.
            </p>
            <div className="hero-actions">
              <Link to="/VenueFilter" className="btn-gallery-primary">
                Explore Galleries
              </Link>
              {user ? (
                <Link
                  to={user.role === "Venue Owner" ? "/venuedashboard" : "/dashboard"}
                  className="btn-gallery-secondary"
                >
                  Open Dashboard
                </Link>
              ) : (
                <Link to="/register" className="btn-gallery-secondary">
                  Create Free Account
                </Link>
              )}
            </div>
          </div>

          <div className="home-hero-media">
            <img src="/images/art2.jpg" alt="Art gallery exhibition space" />
          </div>
        </div>
      </main>

      <section className="home-features">
        <div className="home-features-grid">
          <Link to="/VenueFilter" className="feature-card">
            <h3>Discover Art Venues</h3>
            <p>Browse art galleries, museums, cultural centers, theaters, and auction houses by city, state, and type.</p>
          </Link>
          <Link to="/ActivityFilter" className="feature-card">
            <h3>Join Events & Workshops</h3>
            <p>Reserve spots for curated exhibitions, artist talks, and hands-on workshops with instant capacity tracking.</p>
          </Link>
          <Link to="/UserFilter" className="feature-card">
            <h3>Connect with Creators</h3>
            <p>Find fellow artists and gallery owners and start direct real-time conversations in Messenger.</p>
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Home;
