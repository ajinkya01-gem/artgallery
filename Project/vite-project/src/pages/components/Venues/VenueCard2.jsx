import { useState } from "react";
import "./VenueCard2.css";
import api from "../../../api";

const VenueCard = ({ venue, onDeleted, onAddExhibition }) => {
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [deletionStatus, setDeletionStatus] = useState(null);

  const confirmDelete = async () => {
    try {
      await api.delete(`/deleteVenue/${venue._id}`);
      setDeletionStatus("Venue deleted successfully!");
      if (onDeleted) onDeleted(venue._id);
    } catch (error) {
      console.error("Error deleting venue:", error);
      setDeletionStatus(error?.response?.data?.message || "Error deleting venue");
    } finally {
      setShowConfirmation(false);
    }
  };

  const locationText = [venue.location?.city, venue.location?.state].filter(Boolean).join(", ");

  return (
    <div className="owner-venue-card">
      <img
        className="owner-venue-img"
        src={venue.image || "/images/art2.jpg"}
        alt={venue.name}
      />
      <div className="owner-venue-body">
        <span className="gallery-badge mb-2 d-inline-block">{venue.type_of_venue}</span>
        <h4>{venue.name}</h4>
        <p className="text-muted small">{venue.info}</p>
        <p className="small mb-1"><strong>Address:</strong> {venue.address}</p>
        {locationText && <p className="small mb-1"><strong>Location:</strong> {locationText}</p>}
        <p className="small mb-2">
          <strong>Capacity:</strong> {venue.num_of_users || 0} / {venue.maxCap}
        </p>

        {venue.exhibitions?.length > 0 && (
          <div className="mb-2 small">
            <strong>Exhibitions ({venue.exhibitions.length}):</strong>
            <ul className="ps-3 mb-0 mt-1 text-start">
              {venue.exhibitions.map((ex, i) => (
                <li key={ex._id || i}>
                  <em>{ex.title}</em> by {ex.artist}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="d-flex flex-wrap gap-2 mt-3">
          {onAddExhibition && (
            <button
              type="button"
              className="btn btn-sm btn-outline-success"
              onClick={() => onAddExhibition(venue)}
            >
              + Add Exhibition
            </button>
          )}
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={() => setShowConfirmation(true)}
          >
            Remove Venue
          </button>
        </div>

        {showConfirmation && (
          <div className="confirmation-modal mt-3">
            <p className="small mb-2">Are you sure you want to remove this venue?</p>
            <div className="d-flex gap-2">
              <button className="btn btn-sm btn-danger" onClick={confirmDelete}>Yes, Delete</button>
              <button className="btn btn-sm btn-secondary" onClick={() => setShowConfirmation(false)}>Cancel</button>
            </div>
          </div>
        )}

        {deletionStatus && (
          <div className="small mt-2 text-muted">{deletionStatus}</div>
        )}
      </div>
    </div>
  );
};

export default VenueCard;
