import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import api from "../../api";

export default function SignUp() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passAgain, setPassAgain] = useState("");
  const [fname, setFName] = useState("");
  const [lname, setLName] = useState("");
  const [role, setRole] = useState("User");
  const [gender, setGender] = useState("Other");
  const [age, setAge] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleClick = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (password.length < 6) {
      setErrorMessage("Password must be at least 6 characters.");
      return;
    }

    if (passAgain !== password) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await api.post("/auth/register", {
        username,
        email,
        password,
        fname,
        lname,
        role,
        gender,
        age: Number(age),
      });
      navigate("/login");
    } catch (err) {
      const msg = err?.response?.data?.error || "Registration failed. Please check your details.";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <Header />
      <div className="auth-container">
        <div className="auth-card auth-card-wide">
          <h2>Create Your Account</h2>
          <p className="auth-subtitle">Join as an art enthusiast, artist, or gallery venue owner.</p>

          <form onSubmit={handleClick}>
            <div className="row g-3">
              <div className="col-md-6">
                <label htmlFor="signup-fname" className="form-label">
                  <strong>First Name</strong>
                </label>
                <input
                  id="signup-fname"
                  type="text"
                  placeholder="First Name"
                  required
                  className="form-control"
                  value={fname}
                  onChange={(e) => setFName(e.target.value)}
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="signup-lname" className="form-label">
                  <strong>Last Name</strong>
                </label>
                <input
                  id="signup-lname"
                  type="text"
                  placeholder="Last Name"
                  required
                  className="form-control"
                  value={lname}
                  onChange={(e) => setLName(e.target.value)}
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="signup-username" className="form-label">
                  <strong>Username</strong>
                </label>
                <input
                  id="signup-username"
                  type="text"
                  placeholder="Username"
                  minLength={3}
                  required
                  className="form-control"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="signup-age" className="form-label">
                  <strong>Age</strong>
                </label>
                <input
                  id="signup-age"
                  type="number"
                  min={10}
                  max={120}
                  placeholder="Age"
                  required
                  className="form-control"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
              </div>
            </div>

            <div className="mt-3 mb-3">
              <label htmlFor="signup-email" className="form-label">
                <strong>Email</strong>
              </label>
              <input
                id="signup-email"
                type="email"
                placeholder="you@example.com"
                required
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label d-block">
                  <strong>Role</strong>
                </label>
                <div className="d-flex gap-3">
                  <label className="d-flex align-items-center gap-1">
                    <input
                      type="radio"
                      name="role"
                      value="User"
                      checked={role === "User"}
                      onChange={(e) => setRole(e.target.value)}
                    />
                    <span>User / Artist</span>
                  </label>
                  <label className="d-flex align-items-center gap-1">
                    <input
                      type="radio"
                      name="role"
                      value="Venue Owner"
                      checked={role === "Venue Owner"}
                      onChange={(e) => setRole(e.target.value)}
                    />
                    <span>Venue Owner</span>
                  </label>
                </div>
              </div>

              <div className="col-md-6">
                <label className="form-label d-block">
                  <strong>Gender</strong>
                </label>
                <div className="d-flex gap-3">
                  {["Male", "Female", "Other"].map((g) => (
                    <label key={g} className="d-flex align-items-center gap-1">
                      <input
                        type="radio"
                        name="gender"
                        value={g}
                        checked={gender === g}
                        onChange={(e) => setGender(e.target.value)}
                      />
                      <span>{g}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label htmlFor="signup-password" className="form-label">
                  <strong>Password</strong>
                </label>
                <input
                  id="signup-password"
                  type="password"
                  placeholder="Min 6 characters"
                  minLength={6}
                  required
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="signup-password-confirm" className="form-label">
                  <strong>Confirm Password</strong>
                </label>
                <input
                  id="signup-password-confirm"
                  type="password"
                  placeholder="Confirm Password"
                  required
                  className="form-control"
                  value={passAgain}
                  onChange={(e) => setPassAgain(e.target.value)}
                />
              </div>
            </div>

            {errorMessage && (
              <div className="alert alert-danger" role="alert">
                {errorMessage}
              </div>
            )}

            <button className="btn-gallery-primary w-100 mb-3" type="submit" disabled={loading}>
              {loading ? "Creating account..." : "Register"}
            </button>

            <p className="text-center mb-0 text-muted">
              Already have an account? <Link to="/login">Login</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
