import "./VenueCard.css";

const VenueCard = ({ venue, onClick }) => {
  const locationText = [venue.location?.city, venue.location?.state].filter(Boolean).join(", ");
  const exhibitionsCount = venue.exhibitions?.length || 0;

  return (
    <div className="venue-card" onClick={() => onClick && onClick(venue)}>
      <div className="venue-content">
        <div className="venue-info">
          <div className="venue-header">
            <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
              <h4 className="mb-0">{venue.name}</h4>
              <span className="gallery-badge">{venue.type_of_venue}</span>
              {exhibitionsCount > 0 && (
                <span className="gallery-badge-subtle">
                  {exhibitionsCount} {exhibitionsCount === 1 ? "Exhibition" : "Exhibitions"}
                </span>
              )}
            </div>
            <p className="venue-tagline">{venue.info}</p>
          </div>
          <div className="venue-details">
            <p><strong>Address:</strong> {venue.address}</p>
            {locationText && <p><strong>Location:</strong> {locationText}</p>}
            <p><strong>Capacity:</strong> {venue.num_of_users || 0} / {venue.maxCap}</p>
            <p>
              <strong>Time Slots:</strong>{" "}
              {Array.isArray(venue.timeslot) ? venue.timeslot.join(", ") : venue.timeslot}
            </p>
          </div>
        </div>
        <div className="venue-image">
          <img
            src={venue.image || "/images/art2.jpg"}
            alt={venue.name}
          />
        </div>
      </div>
    </div>
  );
};

export default VenueCard;
