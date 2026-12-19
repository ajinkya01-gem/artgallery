import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import Header from "./components/Header";
import ActivityCard from "./components/Activites/ActivityCard";
import ActivityPopup from "./components/Activites/ActivityPopUp";
import api from "../api";

const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD",
  "MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC",
  "SD","TN","TX","UT","VT","VA","WA","WV","WI","WY"
];

const TIMESLOTS = [
  "09:00 AM","10:00 AM","11:00 AM","12:00 PM","01:00 PM","02:00 PM","03:00 PM","04:00 PM","05:00 PM"
];

const CATEGORIES = ["Exhibition", "Gallery Tour", "Workshop", "Artist Talk", "Auction"];

function ActivityFilter() {
  const [filteredActivities, setFilteredActivities] = useState([]);
  const [activityName, setActivityName] = useState("");
  const [cost, setCost] = useState("");
  const [venueState, setVenueState] = useState("");
  const [timeslot, setTimeslot] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const [selectedActivity, setSelectedActivity] = useState(null);

  const fetchActivities = async (overrides = {}) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      const nameVal = overrides.activityName !== undefined ? overrides.activityName : activityName;
      const costVal = overrides.cost !== undefined ? overrides.cost : cost;
      const stateVal = overrides.venueState !== undefined ? overrides.venueState : venueState;
      const slotVal = overrides.timeslot !== undefined ? overrides.timeslot : timeslot;
      const catVal = overrides.category !== undefined ? overrides.category : category;

      if (nameVal.trim()) params.set("activityName", nameVal.trim());
      if (costVal) params.set("chargeable", costVal);
      if (stateVal) params.set("venueLocation", stateVal);
      if (slotVal) params.set("timeslot", slotVal);
      if (catVal) params.set("category", catVal);

      const res = await api.get(`/api/activityfilter?${params.toString()}`);
      setFilteredActivities(res.data || []);
      setCurrentPage(1);
    } catch (error) {
      console.error("Error fetching activities:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities({ activityName: "", cost: "", venueState: "", timeslot: "", category: "" });
    // Load initial list once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleReset = () => {
    setActivityName("");
    setCost("");
    setVenueState("");
    setTimeslot("");
    setCategory("");
    fetchActivities({ activityName: "", cost: "", venueState: "", timeslot: "", category: "" });
  };

  const totalPages = Math.max(1, Math.ceil(filteredActivities.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const currentActivities = filteredActivities.slice(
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
              <h5 className="mb-0">Filter Activities</h5>
              <button type="button" className="btn btn-link btn-sm p-0" onClick={handleReset}>
                Reset
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchActivities();
              }}
            >
              <div className="mb-3">
                <label className="form-label small fw-bold">Activity Name</label>
                <div className="search-bar">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search events..."
                    value={activityName}
                    onChange={(e) => setActivityName(e.target.value)}
                  />
                  <button type="submit" aria-label="Search">
                    <SearchIcon fontSize="small" />
                  </button>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold">Category</label>
                <select
                  className="form-select"
                  value={category}
                  onChange={(e) => {
                    const next = e.target.value;
                    setCategory(next);
                    fetchActivities({ category: next });
                  }}
                >
                  <option value="">All Categories</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold">Admission</label>
                <select
                  className="form-select"
                  value={cost}
                  onChange={(e) => {
                    const next = e.target.value;
                    setCost(next);
                    fetchActivities({ cost: next });
                  }}
                >
                  <option value="">Free &amp; Paid</option>
                  <option value="Free">Free Only</option>
                  <option value="chargeable">Paid Only</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold">State</label>
                <select
                  className="form-select"
                  value={venueState}
                  onChange={(e) => {
                    const next = e.target.value;
                    setVenueState(next);
                    fetchActivities({ venueState: next });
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

              <div className="mb-3">
                <label className="form-label small fw-bold">Time Slot</label>
                <select
                  className="form-select"
                  value={timeslot}
                  onChange={(e) => {
                    const next = e.target.value;
                    setTimeslot(next);
                    fetchActivities({ timeslot: next });
                  }}
                >
                  <option value="">Any Time</option>
                  {TIMESLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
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
                Exhibitions &amp; Activities <span className="text-muted fs-6">({filteredActivities.length})</span>
              </h4>
            </div>

            {loading ? (
              <p className="text-muted">Loading activities...</p>
            ) : currentActivities.length === 0 ? (
              <div className="empty-state">
                <p className="mb-2">No activities match your current filters.</p>
                <button className="btn btn-outline-secondary btn-sm" onClick={handleReset}>
                  Show All Activities
                </button>
              </div>
            ) : (
              <div className="cards-list">
                {currentActivities.map((act) => (
                  <ActivityCard
                    key={act._id}
                    venue={act}
                    onClick={() => setSelectedActivity(act)}
                  />
                ))}
              </div>
            )}

            {filteredActivities.length > itemsPerPage && (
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

            {selectedActivity && (
              <ActivityPopup
                activity={selectedActivity}
                onClose={() => setSelectedActivity(null)}
                onBooked={(updatedActivity) => {
                  if (!updatedActivity) return;
                  setSelectedActivity(updatedActivity);
                  setFilteredActivities((prev) =>
                    prev.map((a) => (a._id === updatedActivity._id ? updatedActivity : a))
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

export default ActivityFilter;
