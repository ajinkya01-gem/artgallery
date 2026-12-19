import { useCallback, useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import Header from "./components/Header";
import VenueCard from "./components/Venues/VenueCard";
import VenuePopup from "./components/Venues/VenuePopUp";
import api from "../api";

const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD",
  "MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC",
  "SD","TN","TX","UT","VT","VA","WA","WV","WI","WY"
];

const VENUE_TYPES = ["Art Gallery", "Museum", "Theater", "Cultural Center", "Auction"];

function VenueFilter() {
  const [filteredVenues, setFilteredVenues] = useState([]);
  const [venueName, setVenueName] = useState("");
  const [venueType, setVenueType] = useState("");
  const [venueState, setVenueState] = useState("");
  const [venueCity, setVenueCity] = useState("");
  const [loading, setLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const [selectedVenue, setSelectedVenue] = useState(null);

  const fetchVenues = useCallback(async (overrides = {}) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      const nameVal = overrides.venueName !== undefined ? overrides.venueName : venueName;
      const typeVal = overrides.venueType !== undefined ? overrides.venueType : venueType;
      const stateVal = overrides.venueState !== undefined ? overrides.venueState : venueState;
      const cityVal = overrides.venueCity !== undefined ? overrides.venueCity : venueCity;

      if (nameVal.trim()) params.set("venueName", nameVal.trim());
      if (typeVal) params.set("type_of_venue", typeVal);
      if (stateVal) params.set("venueLocation", stateVal);
      if (cityVal.trim()) params.set("city", cityVal.trim());

      const res = await api.get(`/api/venuefilter?${params.toString()}`);
      setFilteredVenues(res.data || []);
      setCurrentPage(1);
    } catch (error) {
      console.error("Error fetching venues:", error);
    } finally {
      setLoading(false);
    }
  }, [venueName, venueType, venueState, venueCity]);

  useEffect(() => {
    fetchVenues({ venueName: "", venueType: "", venueState: "", venueCity: "" });
    // Load initial list once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleReset = () => {
    setVenueName("");
    setVenueType("");
    setVenueState("");
    setVenueCity("");
    fetchVenues({ venueName: "", venueType: "", venueState: "", venueCity: "" });
  };

  const totalPages = Math.max(1, Math.ceil(filteredVenues.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const currentVenues = filteredVenues.slice(
    (safePage - 1) * itemsPerPage,
    safePage * itemsPerPage
  );

  return (
    <div className="page-shell">
      <Header />
      <div className="explore-layout">
        <div className="explore-tabs">
          <NavLink to="/VenueFilter" className={({ isActive }) => (isActive ? "explore-tab active" : "explore-tab")}>
            Venues &amp; Galleries
          </NavLink>
          <NavLink to="/ActivityFilter" className={({ isActive }) => (isActive ? "explore-tab active" : "explore-tab")}>
            Activities &amp; Events
          </NavLink>
          <NavLink to="/UserFilter" className={({ isActive }) => (isActive ? "explore-tab active" : "explore-tab")}>
            Community
          </NavLink>
        </div>

        <div className="explore-body">
          <aside className="filters-sidebar">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">Filter Venues</h5>
              <button type="button" className="btn btn-link btn-sm p-0" onClick={handleReset}>
                Reset
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchVenues();
              }}
            >
              <div className="mb-3">
                <label className="form-label small fw-bold">Venue Name</label>
                <div className="search-bar">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search galleries..."
                    value={venueName}
                    onChange={(e) => setVenueName(e.target.value)}
                  />
                  <button type="submit" aria-label="Search">
                    <SearchIcon fontSize="small" />
                  </button>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold">Venue Type</label>
                <select
                  className="form-select"
                  value={venueType}
                  onChange={(e) => {
                    const next = e.target.value;
                    setVenueType(next);
                    fetchVenues({ venueType: next });
                  }}
                >
                  <option value="">All Types</option>
                  {VENUE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold">City</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g., Chicago"
                  value={venueCity}
                  onChange={(e) => setVenueCity(e.target.value)}
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold">State</label>
                <select
                  className="form-select"
                  value={venueState}
                  onChange={(e) => {
                    const next = e.target.value;
                    setVenueState(next);
                    fetchVenues({ venueState: next });
                  }}
                >
                  <option value="">All States</option>
                  {US_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <button type="submit" className="btn-gallery-primary w-100">
                Apply Filters
              </button>
            </form>
          </aside>

          <section className="results-panel">
            <div className="results-header">
              <h4 className="mb-0">
                Art Venues &amp; Galleries <span className="text-muted fs-6">({filteredVenues.length})</span>
              </h4>
            </div>

            {loading ? (
              <p className="text-muted">Loading venues...</p>
            ) : currentVenues.length === 0 ? (
              <div className="empty-state">
                <p className="mb-2">No venues match your current filters.</p>
                <button className="btn btn-outline-secondary btn-sm" onClick={handleReset}>
                  Show All Venues
                </button>
              </div>
            ) : (
              <div className="cards-list">
                {currentVenues.map((venue) => (
                  <VenueCard
                    key={venue._id}
                    venue={venue}
                    onClick={() => setSelectedVenue(venue)}
                  />
                ))}
              </div>
            )}

            {filteredVenues.length > itemsPerPage && (
              <div className="pagination-bar">
                <button
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                >
                  Previous
                </button>
                <span>
                  Page {safePage} of {totalPages}
                </span>
                <button
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                >
                  Next
                </button>
              </div>
            )}

            {selectedVenue && (
              <VenuePopup
                venue={selectedVenue}
                onClose={() => setSelectedVenue(null)}
                onBooked={(updatedVenue) => {
                  if (!updatedVenue) return;
                  setSelectedVenue(updatedVenue);
                  setFilteredVenues((prev) =>
                    prev.map((v) => (v._id === updatedVenue._id ? updatedVenue : v))
                  );
                }}
              />
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default VenueFilter;
