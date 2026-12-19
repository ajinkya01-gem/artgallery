import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import { UserContext } from "../components/UserContext";
import { signInWithGoogle } from "../../firebase";
import api from "../../api";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setUser } = useContext(UserContext);

  const completeLogin = (userData) => {
    setUser(userData, userData.token);
    if (userData.role === "Venue Owner") {
      navigate("/venuedashboard");
    } else {
      navigate("/dashboard");
    }
  };

  const googleSignIn = async () => {
    setErrorMessage("");
    setLoading(true);
    try {
      const result = await signInWithGoogle();
      const idToken = await result.user.getIdToken();
      const userResult = await api.post("/auth/google", { idToken });
      completeLogin(userResult.data);
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Google sign-in failed. Please try again.";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleClick = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      completeLogin(res.data);
    } catch (err) {
      const msg = err?.response?.data?.error || "Invalid email or password.";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <Header />
      <div className="auth-container">
        <div className="auth-card">
          <h2>Welcome Back</h2>
          <p className="auth-subtitle">Enter your email and password to sign in to LinCVenue.</p>

          <form onSubmit={handleClick}>
            <div className="mb-3">
              <label htmlFor="login-email" className="form-label">
                <strong>Email</strong>
              </label>
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="login-password" className="form-label">
                <strong>Password</strong>
              </label>
              <input
                id="login-password"
                type="password"
                placeholder="Enter Password"
                autoComplete="current-password"
                required
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {errorMessage && (
              <div className="alert alert-danger" role="alert">
                {errorMessage}
              </div>
            )}

            <div className="d-flex justify-content-between align-items-center mb-3">
              <Link to="/forgot">Forgot Password?</Link>
            </div>

            <button className="btn-gallery-primary w-100 mb-3" type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Log In"}
            </button>
          </form>

          <button
            type="button"
            className="btn-google w-100 mb-3"
            onClick={googleSignIn}
            disabled={loading}
          >
            <img src="https://img.icons8.com/color/20/000000/google-logo.png" alt="Google" />
            <span>Continue with Google</span>
          </button>

          <p className="text-center mb-0 text-muted">
            Don&apos;t have an account? <Link to="/register">Sign Up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
