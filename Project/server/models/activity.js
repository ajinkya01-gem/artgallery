const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    info: {
      type: String,
      required: true,
    },
    timeslot: {
      type: String,
      required: true,
    },
    availability: {
      type: Number,
      required: true,
      min: 1,
    },
    venueid: {
      type: String,
      required: true,
    },
    venueName: {
      type: String,
      default: "",
    },
    category: {
      type: String,
      default: "Exhibition",
    },
    chargeable: {
      type: Boolean,
      default: false,
    },
    price: {
      type: Number,
      default: 0,
      min: 0,
    },
    image: {
      type: String,
    },
    venueLocation: {
      city: String,
      state: String,
    },
    venueAddress: {
      type: String,
      required: true,
    },
    current_user_id: {
      type: String,
      required: true,
    },
    num_of_users: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

const ActivityModel = mongoose.model("Activity", activitySchema);
module.exports = ActivityModel;
