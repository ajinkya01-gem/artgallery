const router = require("express").Router();
const VenueModel = require("../models/venue");
const ActivityModel = require("../models/activity");
const mongoose = require("mongoose");
const { requireAuth } = require("../middleware/auth");

// Create a new venue (authenticated Venue Owner or Admin)
router.post("/add-venue", requireAuth, async (req, res) => {
  try {
    const {
      name,
      info,
      address,
      maxCapacity,
      venueType,
      venueCity,
      venueState,
      venueImage,
      venueTimeslots,
      exhibitions,
    } = req.body;

    if (!name || !info || !address || !maxCapacity || !venueType || !venueCity || !venueState || !Array.isArray(venueTimeslots) || venueTimeslots.length === 0) {
      return res.status(400).json({ error: "Please fill out all required venue fields." });
    }

    const newVenue = new VenueModel({
      ownerId: req.user._id,
      name: String(name).trim(),
      address: String(address).trim(),
      info: String(info).trim(),
      location: {
        city: String(venueCity).trim(),
        state: String(venueState).trim().toUpperCase(),
      },
      maxCap: Number(maxCapacity),
      type_of_venue: venueType,
      timeslot: venueTimeslots,
      image: venueImage || undefined,
      exhibitions: Array.isArray(exhibitions) ? exhibitions : [],
    });

    const savedVenue = await newVenue.save();
    return res.status(201).json({ success: true, venue: savedVenue });
  } catch (error) {
    console.error("Add venue error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// Get single venue and its activities
router.get("/venue/:id", async (req, res) => {
  try {
    const venue = await VenueModel.findById(req.params.id);
    if (!venue) {
      return res.status(404).json({ error: "Venue not found" });
    }
    const activities = await ActivityModel.find({ venueid: String(venue._id) });
    return res.json({ venue, activities });
  } catch (error) {
    console.error("Get venue error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// Update venue or add exhibitions (authenticated owner only)
router.put("/venues/:id", requireAuth, async (req, res) => {
  try {
    const venue = await VenueModel.findById(req.params.id);
    if (!venue) {
      return res.status(404).json({ error: "Venue not found" });
    }
    if (String(venue.ownerId) !== req.user._id && !req.user.isAdmin) {
      return res.status(403).json({ error: "Not authorized to edit this venue" });
    }

    const allowedFields = ["name", "info", "address", "maxCap", "type_of_venue", "timeslot", "image", "location", "exhibitions"];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        venue[field] = req.body[field];
      }
    }

    const updated = await venue.save();
    return res.json({ success: true, venue: updated });
  } catch (error) {
    console.error("Update venue error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// Add an exhibition/artwork to a venue (authenticated owner only)
router.post("/venues/:id/exhibitions", requireAuth, async (req, res) => {
  try {
    const venue = await VenueModel.findById(req.params.id);
    if (!venue) {
      return res.status(404).json({ error: "Venue not found" });
    }
    if (String(venue.ownerId) !== req.user._id && !req.user.isAdmin) {
      return res.status(403).json({ error: "Not authorized to modify this venue" });
    }

    const { title, artist, medium, year, imageUrl, description } = req.body;
    if (!title || !artist) {
      return res.status(400).json({ error: "Artwork title and artist are required." });
    }

    venue.exhibitions.push({ title, artist, medium, year, imageUrl, description });
    await venue.save();
    return res.status(201).json({ success: true, venue });
  } catch (error) {
    console.error("Add exhibition error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// Get venues owned by a specific user
router.get("/userVenues/:userId", async (req, res) => {
  try {
    const userId = req.params.userId;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }
    const userVenues = await VenueModel.find({ ownerId: userId });
    return res.json(userVenues);
  } catch (error) {
    console.error("Error fetching user venues:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// Delete a venue (authenticated owner only)
router.delete("/deleteVenue/:id", requireAuth, async (req, res) => {
  try {
    const venue = await VenueModel.findById(req.params.id);
    if (!venue) {
      return res.status(404).json({ message: "Venue not found" });
    }
    if (String(venue.ownerId) !== req.user._id && !req.user.isAdmin) {
      return res.status(403).json({ message: "Not authorized to delete this venue" });
    }

    await VenueModel.findByIdAndDelete(req.params.id);
    return res.status(200).json({ message: "Venue deleted successfully" });
  } catch (error) {
    console.error("Error deleting venue:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

module.exports = router;
