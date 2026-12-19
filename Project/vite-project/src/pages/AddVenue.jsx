import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Checkbox,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import moment from "moment";
import Header from "./components/Header";
import api, { getStoredUser } from "../api";

const VENUE_TYPES = ["Art Gallery", "Museum", "Theater", "Cultural Center", "Auction"];
const SELECT_TIMESLOTS = [
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "01:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
];

export default function AddVenue() {
  const navigate = useNavigate();
  const user = getStoredUser();

  const [selectedType, setSelectedType] = useState("");
  const [venueName, setVenueName] = useState("");
  const [venueDesc, setVenueDesc] = useState("");
  const [venueAddress, setVenueAddress] = useState("");
  const [maxCapacity, setMaxCapacity] = useState("");
  const [venueCity, setVenueCity] = useState("");
  const [venueState, setVenueState] = useState("");
  const [venueImage, setVenueImage] = useState("");
  const [timeslots, setTimeslots] = useState([]);
  const [exhibitionTitle, setExhibitionTitle] = useState("");
  const [exhibitionArtist, setExhibitionArtist] = useState("");
  const [exhibitionMedium, setExhibitionMedium] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const formattedTimeslots = SELECT_TIMESLOTS.map((t) =>
    moment(t, "hh:mm A").format("hh:mm A")
  );

  const toggleTimeslot = (slot) => {
    setTimeslots((prev) =>
      prev.includes(slot) ? prev.filter((item) => item !== slot) : [...prev, slot]
    );
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (
      !venueName.trim() ||
      !venueAddress.trim() ||
      !venueDesc.trim() ||
      !maxCapacity ||
      !selectedType ||
      !venueCity.trim() ||
      !venueState.trim() ||
      timeslots.length === 0
    ) {
      setErrorMessage("Please fill out all required fields and choose at least one timeslot.");
      return;
    }

    const exhibitions =
      exhibitionTitle.trim() && exhibitionArtist.trim()
        ? [
            {
              title: exhibitionTitle.trim(),
              artist: exhibitionArtist.trim(),
              medium: exhibitionMedium.trim() || "Mixed Media",
            },
          ]
        : [];

    setSubmitting(true);
    try {
      const res = await api.post("/add-venue", {
        name: venueName,
        info: venueDesc,
        address: venueAddress,
        maxCapacity: Number(maxCapacity),
        venueType: selectedType,
        venueCity,
        venueState,
        venueImage,
        venueTimeslots: timeslots,
        exhibitions,
      });

      if (res.data.error) {
        setErrorMessage(res.data.error);
      } else {
        navigate("/venuedashboard");
      }
    } catch (error) {
      setErrorMessage(error?.response?.data?.error || "Failed to create venue.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-shell">
      <Header />
      <div className="form-page-wrapper">
        <div className="gallery-form-card">
          <h2>Add an Art Venue</h2>
          <p className="text-muted mb-4">
            List your gallery, museum, theater, or cultural space so artists and visitors can book it.
          </p>

          <form onSubmit={onSubmit}>
            <div className="mb-3">
              <label className="form-label"><strong>Venue Name *</strong></label>
              <input
                className="form-control"
                type="text"
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
                required
                placeholder="e.g., Horizon Contemporary Gallery"
              />
            </div>

            <div className="mb-3">
              <label className="form-label"><strong>Street Address *</strong></label>
              <input
                className="form-control"
                type="text"
                value={venueAddress}
                onChange={(e) => setVenueAddress(e.target.value)}
                required
                placeholder="123 Arts District Blvd"
              />
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label"><strong>City *</strong></label>
                <input
                  className="form-control"
                  type="text"
                  value={venueCity}
                  onChange={(e) => setVenueCity(e.target.value)}
                  required
                  placeholder="Chicago"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label"><strong>State (2-letter) *</strong></label>
                <input
                  className="form-control"
                  type="text"
                  maxLength={2}
                  value={venueState}
                  onChange={(e) => setVenueState(e.target.value.toUpperCase())}
                  required
                  placeholder="IL"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label"><strong>Max Capacity *</strong></label>
                <input
                  className="form-control"
                  type="number"
                  min={1}
                  value={maxCapacity}
                  onChange={(e) => setMaxCapacity(e.target.value)}
                  required
                  placeholder="50"
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label"><strong>Venue Description *</strong></label>
              <textarea
                className="form-control"
                rows={3}
                value={venueDesc}
                onChange={(e) => setVenueDesc(e.target.value)}
                required
                placeholder="Describe lighting, wall space, acoustics, and exhibition vibe..."
              />
            </div>

            <div className="mb-3">
              <label className="form-label"><strong>Cover Image URL</strong></label>
              <input
                className="form-control"
                type="url"
                value={venueImage}
                onChange={(e) => setVenueImage(e.target.value)}
                placeholder="https://... (optional; uses default gallery photo if blank)"
              />
            </div>

            <div className="mb-3">
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <strong>Venue Type * {selectedType ? `(${selectedType})` : ""}</strong>
                </AccordionSummary>
                <AccordionDetails>
                  <List>
                    {VENUE_TYPES.map((value) => (
                      <ListItem key={value} className="p-0" button onClick={() => setSelectedType(value)}>
                        <Checkbox color="primary" checked={selectedType === value} />
                        <ListItemText primary={value} />
                      </ListItem>
                    ))}
                  </List>
                </AccordionDetails>
              </Accordion>
            </div>

            <div className="mb-4">
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <strong>Available Time Slots * ({timeslots.length} selected)</strong>
                </AccordionSummary>
                <AccordionDetails>
                  <List>
                    {formattedTimeslots.map((value) => (
                      <ListItem key={value} className="p-0" button onClick={() => toggleTimeslot(value)}>
                        <Checkbox color="primary" checked={timeslots.includes(value)} />
                        <ListItemText primary={value} />
                      </ListItem>
                    ))}
                  </List>
                </AccordionDetails>
              </Accordion>
            </div>

            <div className="p-3 rounded border mb-4 bg-light">
              <h6 className="mb-2">Optional: Highlight a Featured Artwork / Exhibition</h6>
              <div className="row g-2">
                <div className="col-md-4">
                  <input
                    className="form-control"
                    type="text"
                    placeholder="Artwork / Exhibition Title"
                    value={exhibitionTitle}
                    onChange={(e) => setExhibitionTitle(e.target.value)}
                  />
                </div>
                <div className="col-md-4">
                  <input
                    className="form-control"
                    type="text"
                    placeholder="Artist Name"
                    value={exhibitionArtist}
                    onChange={(e) => setExhibitionArtist(e.target.value)}
                  />
                </div>
                <div className="col-md-4">
                  <input
                    className="form-control"
                    type="text"
                    placeholder="Medium (e.g., Oil on Canvas)"
                    value={exhibitionMedium}
                    onChange={(e) => setExhibitionMedium(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {errorMessage && <div className="alert alert-danger">{errorMessage}</div>}

            <button className="btn-gallery-primary w-100" type="submit" disabled={submitting}>
              {submitting ? "Adding Venue..." : "Publish Venue"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
