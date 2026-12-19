const router = require("express").Router();
const Conversation = require("../models/Conversation");

// Create or return existing 1-on-1 conversation
router.post("/", async (req, res) => {
  try {
    const members = req.body.members || [req.body.senderId, req.body.receiverId].filter(Boolean);
    if (!Array.isArray(members) || members.length < 2) {
      return res.status(400).json({ error: "At least two members are required" });
    }

    const existing = await Conversation.findOne({
      members: { $all: members, $size: members.length },
    });
    if (existing) {
      return res.status(200).json(existing);
    }

    const newConversation = new Conversation({ members });
    const savedConversation = await newConversation.save();
    return res.status(201).json(savedConversation);
  } catch (err) {
    console.error("Conversation error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Get conversations of a user
router.get("/:userId", async (req, res) => {
  try {
    const conversation = await Conversation.find({
      members: { $in: [req.params.userId] },
    }).sort({ updatedAt: -1 });
    return res.status(200).json(conversation);
  } catch (err) {
    return res.status(500).json(err);
  }
});

// Get conversation including two userIds
router.get("/find/:firstUserId/:secondUserId", async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      members: { $all: [req.params.firstUserId, req.params.secondUserId] },
    });
    return res.status(200).json(conversation);
  } catch (err) {
    return res.status(500).json(err);
  }
});

module.exports = router;
