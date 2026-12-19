import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserContext } from "../components/UserContext";
import Header from "../components/Header";

function LogOut() {
  const { logout } = useContext(UserContext);
  const navigate = useNavigate();

  const handleClick = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="page-shell">
      <Header />
      <div className="auth-container">
        <div className="auth-card text-center">
          <h2>Log Out</h2>
          <p className="text-muted mb-4">Are you sure you want to sign out of your LinCVenue account?</p>
          <div className="d-flex gap-3 justify-content-center">
            <button className="btn-gallery-primary" type="button" onClick={handleClick}>
              Log Out
            </button>
            <Link to="/" className="btn-gallery-secondary">
              Go Back
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LogOut;
