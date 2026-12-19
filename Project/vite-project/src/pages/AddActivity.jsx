import { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  Accordion,
  AccordionSummary,
  Checkbox,
  Radio,
  RadioGroup,
  AccordionDetails,
  List,
  ListItem,
  FormControlLabel,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import moment from "moment";
import Header from "./components/Header";
import api, { getStoredUser } from "../api";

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

const CATEGORIES = ["Exhibition", "Gallery Tour", "Workshop", "Artist Talk", "Auction"];

export default function AddActivity() {
  const user = getStoredUser();
  const navigate = useNavigate();

  const [venues, setVenues] = useState([]);
  const [selectedVenue, setSelectedVenue] = useState("");
  const [selectedVenueLocation, setSelectedVenueLocation] = useState({ city: "", state: "" });
  const [selectedVenueAddress, setSelectedVenueAddress] = useState("");
  const [availability, setAvailability] = useState("");
  const [activityName, setActivityName] = useState("");
  const [activityInfo, setActivityInfo] = useState("");
  const [timing, setTiming] = useState("");
  const [category, setCategory] = useState("Exhibition");
  const [chargeable, setChargeable] = useState(false);
  const [price, setPrice] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get("/getallvenuesforselect")
      .then((res) => {
        setVenues(res.data.venues || []);
      })
      .catch((error) => {
        console.error("Error fetching venues:", error);
      });
  }, []);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const formattedTimeslots = SELECT_TIMESLOTS.map((t) =>
    moment(t, "hh:mm A").format("hh:mm A")
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!activityName.trim() || !activityInfo.trim() || !timing || !availability || !selectedVenue) {
      setErrorMessage("Please fill out all required fields and choose a venue and timeslot.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post("/addActivity", {
        name: activityName,
        venueid: selectedVenue,
        info: activityInfo,
        timeslot: timing,
        availability: Number(availability),
        category,
        chargeable,
        price: chargeable ? Number(price || 0) : 0,
        venueLocation: selectedVenueLocation,
        venueAddress: selectedVenueAddress,
      });

      if (res.data.error) {
        setErrorMessage(res.data.error);
      } else {
        navigate(user.role === "Venue Owner" ? "/venuedashboard" : "/dashboard");
      }
    } catch (error) {
      setErrorMessage(error?.response?.data?.error || "Failed to create activity.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-shell">
      <Header />
      <div className="form-page-wrapper">
        <div className="gallery-form-card">
          <h2>Host an Art Activity or Exhibition</h2>
          <p className="text-muted mb-4">
            Schedule an exhibition, workshop, tour, or artist talk at a registered venue.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="activity-name" className="form-label">
                <strong>Activity Name *</strong>
              </label>
              <input
                id="activity-name"
                type="text"
                value={activityName}
                onChange={(e) => setActivityName(e.target.value)}
                required
                placeholder="e.g., Watercolor Landscapes Workshop"
                className="form-control"
              />
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label htmlFor="activity-category" className="form-label">
                  <strong>Category</strong>
                </label>
                <select
                  id="activity-category"
                  className="form-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label htmlFor="availability" className="form-label">
                  <strong>Capacity *</strong>
                </label>
                <input
                  id="availability"
                  type="number"
                  min={1}
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  required
                  placeholder="25"
                  className="form-control"
                />
              </div>
            </div>

            <div className="mb-3">
              <label htmlFor="activity-info" className="form-label">
                <strong>Description *</strong>
              </label>
              <textarea
                id="activity-info"
                rows={3}
                value={activityInfo}
                onChange={(e) => setActivityInfo(e.target.value)}
                required
                placeholder="What will visitors or participants experience?"
                className="form-control"
              />
            </div>

            <div className="mb-3">
              <label htmlFor="venue" className="form-label">
                <strong>Venue *</strong>
              </label>
              <select
                id="venue"
                value={selectedVenue}
                required
                onChange={(e) => {
                  setSelectedVenue(e.target.value);
                  const found = venues.find((venue) => venue._id === e.target.value);
                  if (found) {
                    setSelectedVenueLocation({
                      city: found.location?.city || "",
                      state: found.location?.state || "",
                    });
                    setSelectedVenueAddress(found.address || "");
                  }
                }}
                className="form-select"
              >
                <option value="" disabled>
                  Select a Venue
                </option>
                {venues.map((venue) => (
                  <option key={venue._id} value={venue._id}>
                    {venue.name} — ({venue.type_of_venue}, {venue.location?.city}, {venue.location?.state})
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <strong>Time Slot * {timing ? `(${timing})` : ""}</strong>
                </AccordionSummary>
                <AccordionDetails>
                  <RadioGroup value={timing} onChange={(e) => setTiming(e.target.value)}>
                    <List>
                      {formattedTimeslots.map((value) => (
                        <ListItem key={value} className="p-0">
                          <FormControlLabel value={value} control={<Radio />} label={value} />
                        </ListItem>
                      ))}
                    </List>
                  </RadioGroup>
                </AccordionDetails>
              </Accordion>
            </div>

            <div className="d-flex align-items-center gap-3 mb-4">
              <FormControlLabel
                control={
                  <Checkbox
                    color="primary"
                    checked={chargeable}
                    onChange={(e) => setChargeable(e.target.checked)}
                  />
                }
                label="Paid / Chargeable Event"
              />
              {chargeable && (
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  className="form-control w-auto"
                  placeholder="Ticket Price ($)"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              )}
            </div>

            {errorMessage && <div className="alert alert-danger">{errorMessage}</div>}

            <button className="btn-gallery-primary w-100" type="submit" disabled={submitting}>
              {submitting ? "Publishing Activity..." : "Publish Activity"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
