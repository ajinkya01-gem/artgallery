import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./VenuePopup.css";
import api, { getStoredUser } from "../../../api";

function VenuePopup({ venue, onClose, onBooked }) {
  const [bookingStatus, setBookingStatus] = useState(null);
  const [selectedTimeslot, setSelectedTimeslot] = useState("");
  const [saving, setSaving] = useState(false);
  const user = getStoredUser();
  const navigate = useNavigate();

  const handleVenueBooking = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }
    if (!selectedTimeslot) {
      setBookingStatus("Please select a timeslot before booking.");
      return;
    }

    try {
      const res = await api.post("/bookVenue", {
        venueId: venue._id,
        timeslot: selectedTimeslot,
      });
      setBookingStatus(res.data.message || "Venue booked successfully!");
      if (onBooked && res.data.venue) {
        onBooked(res.data.venue);
      }
    } catch (error) {
      setBookingStatus(
        error?.response?.data?.message || "Booking failed. Please try again."
      );
    }
  };

  const handleSaveBookmark = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    setSaving(true);
    try {
      const res = await api.post("/bookmarks", {
        itemType: "venue",
        itemId: venue._id,
        title: venue.name,
        subtitle: venue.type_of_venue,
        image: venue.image,
        location: [venue.location?.city, venue.location?.state].filter(Boolean).join(", "),
      });
      setBookingStatus(res.data.message);
    } catch {
      setBookingStatus("Could not save bookmark.");
    } finally {
      setSaving(false);
    }
  };

  const handleMessageOwner = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (!venue.ownerId || venue.ownerId === user._id) {
      setBookingStatus("You are the owner of this venue.");
      return;
    }
    try {
      const res = await api.post("/conversation", {
        members: [user._id, String(venue.ownerId)],
      });
      navigate("/messenger", { state: { conversationId: res.data._id } });
    } catch {
      setBookingStatus("Unable to start conversation.");
    }
  };

  return (
    <div className="popup-overlay" onClick={onClose}>
      <div className="popup-content-card" onClick={(e) => e.stopPropagation()}>
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div>
            <span className="gallery-badge mb-1 d-inline-block">{venue.type_of_venue}</span>
            <h2 className="mb-0">{venue.name}</h2>
          </div>
          <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
        </div>

        <img
          src={venue.image || "/images/art2.jpg"}
          alt={venue.name}
          className="popup-hero-img mb-3"
        />

        <p>{venue.info}</p>
        <p className="mb-1"><strong>Address:</strong> {venue.address}</p>
        <p className="mb-1">
          <strong>Location:</strong> {[venue.location?.city, venue.location?.state].filter(Boolean).join(", ")}
        </p>
        <p className="mb-3">
          <strong>Attendees:</strong> {venue.num_of_users || 0} / {venue.maxCap}
        </p>

        {venue.exhibitions?.length > 0 && (
          <div className="mb-3 p-3 rounded bg-light border">
            <h6 className="mb-2">Featured Exhibitions &amp; Artworks</h6>
            <ul className="mb-0 ps-3">
              {venue.exhibitions.map((ex, idx) => (
                <li key={ex._id || idx} className="mb-1">
                  <strong>{ex.title}</strong> — {ex.artist}
                  {ex.medium ? ` (${ex.medium}${ex.year ? `, ${ex.year}` : ""})` : ""}
                  {ex.description && <div className="small text-muted">{ex.description}</div>}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mb-3">
          <label htmlFor="timeslot" className="form-label fw-bold">Select Timeslot</label>
          <select
            id="timeslot"
            className="form-select"
            value={selectedTimeslot}
            onChange={(e) => setSelectedTimeslot(e.target.value)}
          >
            <option value="">Choose a timeslot...</option>
            {(venue.timeslot || []).map((timeslot) => (
              <option key={timeslot} value={timeslot}>
                {timeslot}
              </option>
            ))}
          </select>
        </div>

        {bookingStatus && <div className="alert alert-info py-2">{bookingStatus}</div>}

        <div className="d-flex flex-wrap gap-2">
          <button type="button" className="btn-gallery-primary" onClick={handleVenueBooking}>
            Book Timeslot
          </button>
          <button type="button" className="btn btn-outline-secondary" onClick={handleSaveBookmark} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </button>
          <button type="button" className="btn btn-outline-primary" onClick={handleMessageOwner}>
            Message Owner
          </button>
          <button type="button" className="btn btn-link ms-auto" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default VenuePopup;
