import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ActivityPopup.css";
import api, { getStoredUser } from "../../../api";

function ActivityPopup({ activity, onClose, onBooked }) {
  const [bookingStatus, setBookingStatus] = useState(null);
  const [saving, setSaving] = useState(false);
  const user = getStoredUser();
  const navigate = useNavigate();

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }

    try {
      const res = await api.post("/bookActivity", {
        activityId: activity._id,
      });
      setBookingStatus(res.data.message || "Activity booked successfully!");
      if (onBooked && res.data.activity) {
        onBooked(res.data.activity);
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
        itemType: "activity",
        itemId: activity._id,
        title: activity.name,
        subtitle: activity.category || activity.timeslot,
        location: [activity.venueLocation?.city, activity.venueLocation?.state]
          .filter(Boolean)
          .join(", "),
      });
      setBookingStatus(res.data.message);
    } catch {
      setBookingStatus("Could not save bookmark.");
    } finally {
      setSaving(false);
    }
  };

  const handleMessageHost = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (!activity.current_user_id || activity.current_user_id === user._id) {
      setBookingStatus("You are the organizer of this activity.");
      return;
    }
    try {
      const res = await api.post("/conversation", {
        members: [user._id, String(activity.current_user_id)],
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
            {activity.category && (
              <span className="gallery-badge mb-1 d-inline-block">{activity.category}</span>
            )}
            <h2 className="mb-0">{activity.name}</h2>
          </div>
          <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
        </div>

        <p>{activity.info}</p>
        {activity.venueName && <p className="mb-1"><strong>Venue:</strong> {activity.venueName}</p>}
        <p className="mb-1"><strong>Time:</strong> {activity.timeslot}</p>
        <p className="mb-1"><strong>Address:</strong> {activity.venueAddress}</p>
        <p className="mb-1">
          <strong>Location:</strong> {[activity.venueLocation?.city, activity.venueLocation?.state].filter(Boolean).join(", ")}
        </p>
        <p className="mb-1">
          <strong>Admission:</strong>{" "}
          {activity.chargeable ? (activity.price ? `$${activity.price}` : "Paid") : "Free"}
        </p>
        <p className="mb-3">
          <strong>Attendees:</strong> {activity.num_of_users || 0} / {activity.availability}
        </p>

        {bookingStatus && <div className="alert alert-info py-2">{bookingStatus}</div>}

        <div className="d-flex flex-wrap gap-2">
          <button type="button" className="btn-gallery-primary" onClick={handleBooking}>
            Register
          </button>
          <button type="button" className="btn btn-outline-secondary" onClick={handleSaveBookmark} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </button>
          <button type="button" className="btn btn-outline-primary" onClick={handleMessageHost}>
            Message Host
          </button>
          <button type="button" className="btn btn-link ms-auto" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default ActivityPopup;
