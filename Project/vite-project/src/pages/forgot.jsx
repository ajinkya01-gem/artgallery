import { useState } from "react";
import { Link } from "react-router-dom";
import Header from "./components/Header";
import api from "../api";

function Forgot() {
  const [email, setEmail] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage("");
    setErrorMessage("");
    setLoading(true);
    try {
      const res = await api.post("/auth/forgot", { email });
      setStatusMessage(
        res.data.message || "If an account exists for that email, reset instructions have been sent."
      );
    } catch (err) {
      setErrorMessage(err?.response?.data?.error || "Unable to submit request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <Header />
      <div className="auth-container">
        <div className="auth-card">
          <h2>Forgot Password</h2>
          <p className="auth-subtitle">
            Enter the email address associated with your account and we&apos;ll send password reset
            instructions.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="forgot-email" className="form-label">
                <strong>Email</strong>
              </label>
              <input
                id="forgot-email"
                type="email"
                placeholder="you@example.com"
                required
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {statusMessage && <div className="alert alert-success">{statusMessage}</div>}
            {errorMessage && <div className="alert alert-danger">{errorMessage}</div>}

            <button className="btn-gallery-primary w-100 mb-3" type="submit" disabled={loading}>
              {loading ? "Sending..." : "Send Reset Link"}
            </button>

            <p className="text-center mb-0 text-muted">
              Remembered it? <Link to="/login">Back to Sign In</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Forgot;
