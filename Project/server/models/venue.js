const mongoose = require('mongoose');

const ExhibitionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    artist: { type: String, required: true, trim: true },
    medium: { type: String, default: "Mixed Media" },
    year: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    description: { type: String, default: "" },
  },
  { _id: true }
);

const VenueSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    info: {
      type: String,
      required: true,
    },
    location: {
      city: String,
      state: String,
    },
    maxCap: {
      type: Number,
      required: true,
      min: 1,
    },
    type_of_venue: {
      type: String,
      required: true,
    },
    timeslot: {
      type: [String],
      required: true,
    },
    image: {
      type: String,
      default: "https://www.montclairartmuseum.org/sites/default/files/styles/fp_widescreen_768x432_/public/2023-10/MAM_0029%20copy.jpg?itok=HOtUXdE8",
    },
    exhibitions: {
      type: [ExhibitionSchema],
      default: [],
    },
    num_of_users: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

const VenueModel = mongoose.model('venue', VenueSchema);
module.exports = VenueModel;
