const express = require('express');
const router = express.Router({ mergeParams: true });
const mongoose = require('mongoose');
const sgMail = require('@sendgrid/mail');

const Activity = mongoose.model('Activity');
const Venue = mongoose.model('venue');
const User = require("../models/user");
const Booking = require('../models/bookings');
const VenueModel = require('../models/venue');
const VenueBooking = require('../models/venuebooking');
const { requireAuth } = require('../middleware/auth');

const hasSendGrid = Boolean(process.env.SENDGRID_API_KEY);
if (hasSendGrid) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

const sendEmail = async (to, subject, html) => {
  if (!hasSendGrid || !to) {
    return;
  }
  const msg = {
    to,
    from: process.env.EMAIL_FROM || 'noreply@lincvenue.local',
    subject,
    html,
  };
  try {
    await sgMail.send(msg);
  } catch (error) {
    console.error('Error sending email:', error.message);
  }
};

// Fetch list of venues for activity creation dropdown
router.get('/getallvenuesforselect', async (req, res) => {
  try {
    const venues = await Venue.find().sort({ name: 1 });
    return res.json({ venues });
  } catch (error) {
    console.error('Error fetching venues:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Create a new activity (authenticated)
router.post("/addActivity", requireAuth, async (req, res) => {
  try {
    const {
      name,
      venueid,
      info,
      timeslot,
      availability,
      chargeable,
      price,
      category,
      venueLocation,
      venueAddress,
    } = req.body;

    if (!name || !info || !timeslot || !availability || !venueid) {
      return res.status(400).json({ error: "Please enter all required activity details." });
    }

    const venue = await Venue.findById(venueid);
    if (!venue) {
      return res.status(404).json({ error: "Selected venue does not exist." });
    }

    const newActivity = new Activity({
      name: String(name).trim(),
      venueid: String(venue._id),
      venueName: venue.name,
      info: String(info).trim(),
      timeslot,
      availability: Number(availability),
      chargeable: Boolean(chargeable),
      price: chargeable ? Number(price || 0) : 0,
      category: category || "Exhibition",
      venueLocation: {
        city: venueLocation?.city || venue.location?.city || "",
        state: (venueLocation?.state || venue.location?.state || "").toUpperCase(),
      },
      venueAddress: venueAddress || venue.address,
      current_user_id: req.user._id,
    });

    const saved = await newActivity.save();
    return res.status(201).json({ message: "Activity saved successfully", activity: saved });
  } catch (err) {
    console.error("Add activity error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Get activities created by a specific user
router.get('/useractivites/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    const userActivities = await Activity.find({ current_user_id: userId });
    return res.json(userActivities);
  } catch (error) {
    console.error('Error fetching user activities:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Book an activity (authenticated, atomic capacity check, no duplicate booking)
router.post('/bookActivity', requireAuth, async (req, res) => {
  try {
    const { activityId } = req.body;
    const userId = req.user._id;

    if (!activityId) {
      return res.status(400).json({ success: false, message: 'activityId is required' });
    }

    const existingBooking = await Booking.findOne({ uid: userId, activityId });
    if (existingBooking) {
      return res.status(409).json({ success: false, message: 'You have already booked this activity.' });
    }

    const activity = await Activity.findOneAndUpdate(
      { _id: activityId, $expr: { $lt: ["$num_of_users", "$availability"] } },
      { $inc: { num_of_users: 1 } },
      { new: true }
    );

    if (!activity) {
      const exists = await Activity.findById(activityId);
      if (!exists) {
        return res.status(404).json({ success: false, message: 'Activity not found' });
      }
      return res.status(400).json({ success: false, message: 'Activity has reached its capacity' });
    }

    const venue = await VenueModel.findById(activity.venueid);

    const booking = new Booking({
      uid: userId,
      venueId: activity.venueid,
      venueName: activity.venueName || venue?.name || 'Gallery Venue',
      activityName: activity.name,
      customerId: userId,
      activityId,
      bookingDate: new Date(),
      time: activity.timeslot,
      payment_status: activity.chargeable ? 'Pending' : 'Confirmed (Free)',
    });
    await booking.save();

    const [user, owner] = await Promise.all([
      User.findById(userId),
      User.findById(activity.current_user_id),
    ]);

    if (user?.email) {
      sendEmail(user.email, 'Booking Confirmation', `<p>Thank you for booking the activity ${activity.name}.</p>`);
    }
    if (owner?.email) {
      sendEmail(owner.email, 'New Booking', `<p>New booking for your activity ${activity.name}.</p>`);
    }

    return res.status(200).json({ success: true, message: 'Activity booked successfully', booking, activity });
  } catch (error) {
    console.error('Error booking activity:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Book a venue (authenticated, atomic capacity check, no duplicate timeslot booking)
router.post('/bookVenue', requireAuth, async (req, res) => {
  try {
    const { venueId, timeslot } = req.body;
    const userId = req.user._id;

    if (!venueId || !timeslot) {
      return res.status(400).json({ success: false, message: 'Venue ID and timeslot are required' });
    }

    const existingBooking = await VenueBooking.findOne({ uid: userId, venueId, time: timeslot });
    if (existingBooking) {
      return res.status(409).json({ success: false, message: `You have already booked this venue for ${timeslot}.` });
    }

    const venue = await VenueModel.findOneAndUpdate(
      { _id: venueId, $expr: { $lt: ["$num_of_users", "$maxCap"] } },
      { $inc: { num_of_users: 1 } },
      { new: true }
    );

    if (!venue) {
      const exists = await VenueModel.findById(venueId);
      if (!exists) {
        return res.status(404).json({ success: false, message: 'Venue not found' });
      }
      return res.status(400).json({ success: false, message: 'Venue has reached its capacity' });
    }

    const booking = new VenueBooking({
      uid: userId,
      venueId: String(venue._id),
      venueOwnerId: String(venue.ownerId),
      bookingDate: new Date(),
      venueName: venue.name,
      time: timeslot,
      payment_status: 'Confirmed',
    });
    await booking.save();

    const [user, owner] = await Promise.all([
      User.findById(userId),
      User.findById(venue.ownerId),
    ]);

    if (user?.email) {
      sendEmail(user.email, 'Booking Confirmation', `<p>Thank you for booking the venue ${venue.name} at ${timeslot}.</p>`);
    }
    if (owner?.email) {
      sendEmail(owner.email, 'New Booking', `<p>New booking for your venue ${venue.name} at ${timeslot}.</p>`);
    }

    return res.status(200).json({ success: true, message: 'Venue booked successfully', booking, venue });
  } catch (error) {
    console.error('Error booking venue:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Get authenticated user's booking history (venues + activities)
router.get('/my-bookings', requireAuth, async (req, res) => {
  try {
    const userId = req.user._id;
    const [activityBookings, venueBookings] = await Promise.all([
      Booking.find({ uid: userId }).sort({ bookingDate: -1 }),
      VenueBooking.find({ uid: userId }).sort({ bookingDate: -1 }),
    ]);

    return res.json({ activityBookings, venueBookings });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Cancel an activity booking
router.delete('/bookings/activity/:bookingId', requireAuth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    if (booking.uid !== req.user._id && !req.user.isAdmin) {
      return res.status(403).json({ error: 'Not authorized to cancel this booking' });
    }

    await Booking.findByIdAndDelete(req.params.bookingId);
    await Activity.findOneAndUpdate(
      { _id: booking.activityId, num_of_users: { $gt: 0 } },
      { $inc: { num_of_users: -1 } }
    );
    return res.json({ message: 'Activity booking cancelled' });
  } catch (error) {
    console.error('Error cancelling activity booking:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Cancel a venue booking
router.delete('/bookings/venue/:bookingId', requireAuth, async (req, res) => {
  try {
    const booking = await VenueBooking.findById(req.params.bookingId);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    if (booking.uid !== req.user._id && !req.user.isAdmin) {
      return res.status(403).json({ error: 'Not authorized to cancel this booking' });
    }

    await VenueBooking.findByIdAndDelete(req.params.bookingId);
    await VenueModel.findOneAndUpdate(
      { _id: booking.venueId, num_of_users: { $gt: 0 } },
      { $inc: { num_of_users: -1 } }
    );
    return res.json({ message: 'Venue booking cancelled' });
  } catch (error) {
    console.error('Error cancelling venue booking:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete an activity (authenticated owner only)
router.delete("/delete/:activityid", requireAuth, async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.activityid);
    if (!activity) {
      return res.status(404).json({ error: "Activity not found" });
    }
    if (activity.current_user_id !== req.user._id && !req.user.isAdmin) {
      return res.status(403).json({ error: "Not authorized to delete this activity" });
    }

    await Activity.findByIdAndDelete(req.params.activityid);
    return res.status(200).json({ message: "Activity deleted successfully" });
  } catch (err) {
    console.error("Delete activity error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Get activities (optionally filtered by ?venueid=...)
router.get("/activities", async (req, res) => {
  try {
    const filter = req.query.venueid ? { venueid: req.query.venueid } : {};
    const activities = await Activity.find(filter);
    return res.json({ activities });
  } catch (err) {
    console.error("Fetch activities error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
