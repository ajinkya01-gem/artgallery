const router = require("express").Router();
const bcrypt = require("bcrypt");
const axios = require("axios");
const UserModel = require("../models/user");
const { signToken, requireAuth, sanitizeUser } = require("../middleware/auth");

const ALLOWED_ROLES = new Set(["User", "Venue Owner"]);

const cookieOptions = {
  httpOnly: true,
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

router.post("/register", async (req, res) => {
  try {
    const { username, email, password, fname, lname, role, gender, age } = req.body;

    if (!username || !email || !password || !fname || !lname || !gender || !age) {
      return res.status(400).json({ error: "All required fields must be provided." });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }

    const safeRole = ALLOWED_ROLES.has(role) ? role : "User";
    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedUsername = String(username).trim();

    const existing = await UserModel.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
    });
    if (existing) {
      return res.status(409).json({ error: "An account with that email or username already exists." });
    }

    const hash = await bcrypt.hash(password, 10);
    const user = await UserModel.create({
      username: normalizedUsername,
      email: normalizedEmail,
      password: hash,
      role: safeRole,
      fname: String(fname).trim(),
      lname: String(lname).trim(),
      gender,
      age: Number(age),
      isAdmin: false,
    });

    return res.status(201).json({ message: "Success", user: sanitizeUser(user) });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ error: "Failed to register user." });
  }
});

router.get("/profile", requireAuth, async (req, res) => {
  try {
    const user = await UserModel.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    return res.json(sanitizeUser(user));
  } catch (err) {
    console.error("Profile error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await UserModel.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = signToken(user);
    res.cookie("token", token, cookieOptions);
    return res.status(200).json({ ...sanitizeUser(user), token });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/logout", (req, res) => {
  res.clearCookie("token", cookieOptions);
  return res.status(200).json({ message: "Logged out" });
});

// Verify Firebase ID token for Google Sign-In
router.post("/google", async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) {
      return res.status(400).json({ error: "Google ID token is required." });
    }

    const apiKey = process.env.FIREBASE_API_KEY;
    if (!apiKey) {
      return res.status(503).json({
        error: "Google sign-in verification is not configured on the server (missing FIREBASE_API_KEY).",
      });
    }

    const verifyRes = await axios.post(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
      { idToken }
    );
    const fbUser = verifyRes.data?.users?.[0];
    if (!fbUser || !fbUser.email || !fbUser.emailVerified) {
      return res.status(401).json({ error: "Invalid or unverified Google token." });
    }

    const user = await UserModel.findOne({ email: fbUser.email.toLowerCase() });
    if (!user) {
      return res.status(404).json({
        error: "No LinCVenue account found for this Google email. Please sign up first.",
      });
    }

    const token = signToken(user);
    res.cookie("token", token, cookieOptions);
    return res.status(200).json({ ...sanitizeUser(user), token });
  } catch (err) {
    console.error("Google login error:", err?.response?.data || err.message);
    return res.status(401).json({ error: "Google sign-in verification failed." });
  }
});

router.post("/forgot", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required." });
    }
    return res.status(200).json({
      Status: "Success",
      message: "If an account exists for that email, password reset instructions have been queued.",
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
