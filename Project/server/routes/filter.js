const router = require("express").Router();
const UserInfoModel = require("../models/user");
const Activity = require("../models/activity");
const Venue = require("../models/venue");

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

router.get("/api/userinfos", async (req, res) => {
  try {
    const { age, gender, q } = req.query;

    const filterCriteria = {};
    if (gender) {
      filterCriteria.gender = gender;
    }
    if (age === "Old") {
      filterCriteria.age = { $gte: 50 };
    } else if (age === "Middle Age") {
      filterCriteria.age = { $gte: 20, $lte: 49 };
    } else if (age === "Younger") {
      filterCriteria.age = { $lte: 19 };
    }
    if (q && q.trim()) {
      const regex = new RegExp(escapeRegex(q.trim()), "i");
      filterCriteria.$or = [
        { username: regex },
        { fname: regex },
        { lname: regex },
      ];
    }

    const filteredUsers = await UserInfoModel.find(filterCriteria).select("-password -__v");
    return res.json(filteredUsers);
  } catch (error) {
    console.error("Error fetching users:", error);
    return res.status(500).json({ error: "An error occurred" });
  }
});

router.get("/api/activityfilter", async (req, res) => {
  try {
    const { activityName, chargeable, timeslot, venueLocation, city, category } = req.query;

    const filterCriteria = {};

    if (chargeable === "chargeable") {
      filterCriteria.chargeable = true;
    } else if (chargeable === "Free") {
      filterCriteria.chargeable = false;
    }
    if (venueLocation) {
      filterCriteria["venueLocation.state"] = venueLocation.toUpperCase();
    }
    if (city && city.trim()) {
      filterCriteria["venueLocation.city"] = new RegExp(escapeRegex(city.trim()), "i");
    }
    if (timeslot) {
      filterCriteria.timeslot = timeslot;
    }
    if (category) {
      filterCriteria.category = category;
    }
    if (activityName && activityName.trim()) {
      filterCriteria.name = { $regex: new RegExp(escapeRegex(activityName.trim()), "i") };
    }

    const filteredActivities = await Activity.find(filterCriteria).sort({ createdAt: -1 });
    return res.json(filteredActivities);
  } catch (error) {
    console.error("Error fetching activities:", error);
    return res.status(500).json({ error: "An error occurred" });
  }
});

router.get("/api/venuefilter", async (req, res) => {
  try {
    const { venueName, type_of_venue, venueLocation, city } = req.query;

    const filterCriteria = {};

    if (venueLocation) {
      filterCriteria["location.state"] = venueLocation.toUpperCase();
    }
    if (city && city.trim()) {
      filterCriteria["location.city"] = new RegExp(escapeRegex(city.trim()), "i");
    }
    if (venueName && venueName.trim()) {
      filterCriteria.name = { $regex: new RegExp(escapeRegex(venueName.trim()), "i") };
    }
    if (type_of_venue) {
      filterCriteria.type_of_venue = type_of_venue;
    }

    const filteredVenues = await Venue.find(filterCriteria).sort({ createdAt: -1 });
    return res.json(filteredVenues);
  } catch (error) {
    console.error("Error fetching venues:", error);
    return res.status(500).json({ error: "An error occurred" });
  }
});

module.exports = router;
