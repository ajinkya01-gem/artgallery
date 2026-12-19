import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import Header from "./components/Header";
import UserCard from "./components/Users/UserCard";
import api from "../api";

function UserFilter() {
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [gender, setGender] = useState("");
  const [age, setAge] = useState("");
  const [loading, setLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const fetchUsers = async (overrides = {}) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      const qVal = overrides.searchQuery !== undefined ? overrides.searchQuery : searchQuery;
      const gVal = overrides.gender !== undefined ? overrides.gender : gender;
      const aVal = overrides.age !== undefined ? overrides.age : age;

      if (qVal.trim()) params.set("q", qVal.trim());
      if (gVal) params.set("gender", gVal);
      if (aVal) params.set("age", aVal);

      const res = await api.get(`/api/userinfos?${params.toString()}`);
      setFilteredUsers(res.data || []);
      setCurrentPage(1);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers({ searchQuery: "", gender: "", age: "" });
    // Load initial list once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleReset = () => {
    setSearchQuery("");
    setGender("");
    setAge("");
    fetchUsers({ searchQuery: "", gender: "", age: "" });
  };

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const currentUsers = filteredUsers.slice(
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
              <h5 className="mb-0">Filter Community</h5>
              <button type="button" className="btn btn-link btn-sm p-0" onClick={handleReset}>
                Reset
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchUsers();
              }}
            >
              <div className="mb-3">
                <label className="form-label small fw-bold">Name or Username</label>
                <div className="search-bar">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search people..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button type="submit" aria-label="Search">
                    <SearchIcon fontSize="small" />
                  </button>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold">Gender</label>
                <select
                  className="form-select"
                  value={gender}
                  onChange={(e) => {
                    const next = e.target.value;
                    setGender(next);
                    fetchUsers({ gender: next });
                  }}
                >
                  <option value="">Any</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold">Age Group</label>
                <select
                  className="form-select"
                  value={age}
                  onChange={(e) => {
                    const next = e.target.value;
                    setAge(next);
                    fetchUsers({ age: next });
                  }}
                >
                  <option value="">All Ages</option>
                  <option value="Younger">Under 20</option>
                  <option value="Middle Age">20 – 49</option>
                  <option value="Old">50+</option>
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
                Artists, Curators &amp; Visitors <span className="text-muted fs-6">({filteredUsers.length})</span>
              </h4>
            </div>

            {loading ? (
              <p className="text-muted">Loading community...</p>
            ) : currentUsers.length === 0 ? (
              <div className="empty-state">
                <p className="mb-2">No users match your filters.</p>
                <button className="btn btn-outline-secondary btn-sm" onClick={handleReset}>
                  Show All Users
                </button>
              </div>
            ) : (
              <div className="cards-list">
                {currentUsers.map((u) => (
                  <UserCard key={u._id} user={u} />
                ))}
              </div>
            )}

            {filteredUsers.length > itemsPerPage && (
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
          </section>
        </div>
      </div>
    </div>
  );
}

export default UserFilter;
