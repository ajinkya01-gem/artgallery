import "./ActivityCard.css";

const ActivityCard = ({ venue, onClick }) => {
  const locationText = [venue.venueLocation?.city, venue.venueLocation?.state].filter(Boolean).join(", ");

  return (
    <div className="venue-card" onClick={() => onClick && onClick(venue)}>
      <div className="venue-header">
        <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
          <h4 className="mb-0">{venue.name}</h4>
          {venue.category && <span className="gallery-badge">{venue.category}</span>}
          <span className="gallery-badge-subtle">
            {venue.chargeable ? (venue.price ? `$${venue.price}` : "Paid") : "Free"}
          </span>
        </div>
        <p className="venue-tagline">{venue.info}</p>
      </div>
      <div className="venue-details">
        {venue.venueName && <p><strong>Venue:</strong> {venue.venueName}</p>}
        <p><strong>Address:</strong> {venue.venueAddress}</p>
        {locationText && <p><strong>Location:</strong> {locationText}</p>}
        <p>
          <strong>Time Slot:</strong>{" "}
          {Array.isArray(venue.timeslot) ? venue.timeslot.join(", ") : venue.timeslot}
        </p>
        <p>
          <strong>Spots:</strong> {venue.num_of_users || 0} / {venue.availability}
        </p>
      </div>
    </div>
  );
};

export default ActivityCard;
