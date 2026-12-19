const router = require("express").Router();
const bcrypt = require("bcrypt");
const UserModel = require("../models/user");
const { requireAuth, sanitizeUser } = require("../middleware/auth");

const ALLOWED_PROFILE_FIELDS = [
  "fname",
  "lname",
  "profilePicture",
  "profileBanner",
  "profileBio",
  "phoneNumber",
  "location",
];

// Update user profile (authenticated owner or admin only)
router.put("/:id", requireAuth, async (req, res) => {
  try {
    if (req.user._id !== req.params.id && !req.user.isAdmin) {
      return res.status(403).json({ error: "You can only update your own account" });
    }

    const updates = {};
    for (const field of ALLOWED_PROFILE_FIELDS) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (req.body.password) {
      if (String(req.body.password).length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters" });
      }
      const salt = await bcrypt.genSalt(10);
      updates.password = await bcrypt.hash(req.body.password, salt);
    }

    const updatedUser = await UserModel.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.status(200).json({ message: "Account updated", user: sanitizeUser(updatedUser) });
  } catch (err) {
    console.error("User update error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// Delete user account (authenticated owner or admin only)
router.delete("/:id", requireAuth, async (req, res) => {
  if (req.user._id !== req.params.id && !req.user.isAdmin) {
    return res.status(403).json({ error: "You can only delete your own account" });
  }

  try {
    const deleted = await UserModel.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "User not found" });
    }
    return res.status(200).json({ message: "Account deleted" });
  } catch (err) {
    console.error("User delete error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// Search user by username (sanitized)
router.get("/searchByUsername/:username", async (req, res) => {
  try {
    const user = await UserModel.findOne({ username: req.params.username });
    if (!user) {
      return res.status(404).json({ error: "No user found with that username" });
    }
    return res.status(200).json(sanitizeUser(user));
  } catch (err) {
    console.error("Search user error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// Get user by query (?userId=... or ?username=...)
router.get("/", async (req, res) => {
  const { userId, username } = req.query;
  try {
    const user = userId
      ? await UserModel.findById(userId)
      : await UserModel.findOne({ username });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.status(200).json(sanitizeUser(user));
  } catch (err) {
    console.error("Get user error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// Get user by ID
router.get("/:id", async (req, res) => {
  try {
    const user = await UserModel.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    return res.status(200).json(sanitizeUser(user));
  } catch (err) {
    console.error("Get user by id error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

module.exports = router;
