const router = require("express").Router();
const Bookmark = require("../models/bookmark");
const { requireAuth } = require("../middleware/auth");

// Get all bookmarks for current user
router.get("/", requireAuth, async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.json(bookmarks);
  } catch (err) {
    console.error("Get bookmarks error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Toggle or save a bookmark
router.post("/", requireAuth, async (req, res) => {
  try {
    const { itemType, itemId, title, subtitle, image, location } = req.body;
    if (!itemType || !itemId) {
      return res.status(400).json({ error: "itemType and itemId are required" });
    }

    const existing = await Bookmark.findOne({
      userId: req.user._id,
      itemType,
      itemId,
    });

    if (existing) {
      await Bookmark.findByIdAndDelete(existing._id);
      return res.json({ saved: false, message: "Removed from saved items" });
    }

    const created = await Bookmark.create({
      userId: req.user._id,
      itemType,
      itemId,
      title: title || "",
      subtitle: subtitle || "",
      image: image || "",
      location: location || "",
    });
    return res.status(201).json({ saved: true, bookmark: created, message: "Saved to your collection!" });
  } catch (err) {
    console.error("Toggle bookmark error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Remove a bookmark by id
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const bookmark = await Bookmark.findById(req.params.id);
    if (!bookmark) {
      return res.status(404).json({ error: "Bookmark not found" });
    }
    if (bookmark.userId !== req.user._id && !req.user.isAdmin) {
      return res.status(403).json({ error: "Not authorized" });
    }
    await Bookmark.findByIdAndDelete(req.params.id);
    return res.json({ message: "Bookmark removed" });
  } catch (err) {
    console.error("Delete bookmark error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
