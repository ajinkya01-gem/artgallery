import { useState, useEffect, useContext } from "react";
import { Link, Navigate } from "react-router-dom";
import Header from "./components/Header";
import ActivityCard from "./components/Activites/ActivityCard";
import { UserContext } from "./components/UserContext";
import api, { getStoredUser } from "../api";

export default function Dashboard() {
  const { user: ctxUser, setUser: updateContextUser } = useContext(UserContext);
  const user = ctxUser || getStoredUser();

  const [modalOpen, setModalOpen] = useState(false);
  const [profilePicture, setProfilePicture] = useState(user?.profilePicture || "");
  const [profileBanner, setProfileBanner] = useState(user?.profileBanner || "");
  const [profileBio, setProfileBio] = useState(user?.profileBio || "");
  const [firstName, setFirstName] = useState(user?.fname || "");
  const [lastName, setLastName] = useState(user?.lname || "");
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || "");
  const [location, setLocation] = useState(user?.location || "");
  const [saveStatus, setSaveStatus] = useState("");

  const [userActivities, setUserActivities] = useState([]);
  const [bookings, setBookings] = useState({ activityBookings: [], venueBookings: [] });
  const [bookmarks, setBookmarks] = useState([]);

  const loadDashboardData = async (uid) => {
    try {
      const [actRes, bookRes, bmRes] = await Promise.all([
        api.get(`/useractivites/${uid}`),
        api.get("/my-bookings").catch(() => ({ data: { activityBookings: [], venueBookings: [] } })),
        api.get("/bookmarks").catch(() => ({ data: [] })),
      ]);
      setUserActivities(actRes.data || []);
      setBookings(bookRes.data || { activityBookings: [], venueBookings: [] });
      setBookmarks(bmRes.data || []);
    } catch (err) {
      console.error("Error loading dashboard:", err);
    }
  };

  useEffect(() => {
    if (user?._id) {
      loadDashboardData(user._id);
    }
  }, [user?._id]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    setSaveStatus("");
    try {
      const res = await api.put(`/user/${user._id}`, {
        profilePicture,
        profileBanner,
        profileBio,
        fname: firstName,
        lname: lastName,
        phoneNumber: phoneNumber ? Number(phoneNumber) : undefined,
        location,
      });
      if (res.data?.user) {
        updateContextUser(res.data.user);
      }
      setModalOpen(false);
      setSaveStatus("Profile updated.");
    } catch (err) {
      setSaveStatus(err?.response?.data?.error || "Failed to update profile.");
    }
  };

  const handleCancelBooking = async (type, id) => {
    try {
      await api.delete(`/bookings/${type}/${id}`);
      await loadDashboardData(user._id);
    } catch (err) {
      console.error("Cancel booking error:", err);
    }
  };

  const handleRemoveBookmark = async (id) => {
    try {
      await api.delete(`/bookmarks/${id}`);
      setBookmarks((prev) => prev.filter((b) => b._id !== id));
    } catch (err) {
      console.error("Remove bookmark error:", err);
    }
  };

  return (
    <div className="page-shell">
      <Header />
      <div className="dashboard-container">
        <div className="profile-hero-card">
          <img
            className="profile-banner-img"
            src={user.profileBanner || "https://d360wc4uc6n3i9.cloudfront.net/assets/images/hero-bkg-764e08457f41a9cdc00603bd399e6195.jpg"}
            alt="Profile banner"
          />
          <div className="profile-hero-body">
            <img
              className="profile-avatar-img"
              src={user.profilePicture || "/images/user.jpg"}
              alt={user.username}
            />
            <div className="profile-hero-meta">
              <h2>{user.fname} {user.lname}</h2>
              <p className="text-muted mb-1">@{user.username} · {user.role}</p>
              {user.profileBio && <p className="mb-2">{user.profileBio}</p>}
              <div className="d-flex flex-wrap gap-3 text-muted small">
                <span><strong>Email:</strong> {user.email}</span>
                {user.location && <span><strong>Location:</strong> {user.location}</span>}
                {user.phoneNumber && <span><strong>Phone:</strong> {user.phoneNumber}</span>}
              </div>
            </div>
            <button className="btn-gallery-secondary" onClick={() => setModalOpen(true)}>
              Edit Profile
            </button>
          </div>
          {saveStatus && <div className="alert alert-info m-3 mb-0">{saveStatus}</div>}
        </div>

        {modalOpen && (
          <div className="modal-backdrop-custom">
            <div className="modal-card-custom">
              <h4>Edit Profile</h4>
              <form onSubmit={handleSaveChanges}>
                <div className="mb-2">
                  <label className="form-label">Profile Picture URL</label>
                  <input className="form-control" value={profilePicture} onChange={(e) => setProfilePicture(e.target.value)} />
                </div>
                <div className="mb-2">
                  <label className="form-label">Profile Banner URL</label>
                  <input className="form-control" value={profileBanner} onChange={(e) => setProfileBanner(e.target.value)} />
                </div>
                <div className="row g-2 mb-2">
                  <div className="col-md-6">
                    <label className="form-label">First Name</label>
                    <input className="form-control" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Last Name</label>
                    <input className="form-control" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                  </div>
                </div>
                <div className="mb-2">
                  <label className="form-label">Bio</label>
                  <textarea className="form-control" rows={2} maxLength={200} value={profileBio} onChange={(e) => setProfileBio(e.target.value)} />
                </div>
                <div className="row g-2 mb-3">
                  <div className="col-md-6">
                    <label className="form-label">Phone Number</label>
                    <input className="form-control" type="number" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Location</label>
                    <input className="form-control" value={location} onChange={(e) => setLocation(e.target.value)} />
                  </div>
                </div>
                <div className="d-flex justify-content-end gap-2">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
                  <button type="submit" className="btn-gallery-primary">Save Changes</button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="dashboard-section">
          <div className="section-header">
            <h3>Booking History</h3>
            <div className="d-flex gap-2">
              <Link to="/VenueFilter" className="btn btn-sm btn-outline-success">Browse Venues</Link>
              <Link to="/ActivityFilter" className="btn btn-sm btn-outline-success">Browse Activities</Link>
            </div>
          </div>

          {bookings.venueBookings.length === 0 && bookings.activityBookings.length === 0 ? (
            <p className="text-muted mb-0">You haven&apos;t booked any galleries or activities yet.</p>
          ) : (
            <div className="booking-list">
              {bookings.venueBookings.map((b) => (
                <div key={b._id} className="booking-item">
                  <div>
                    <span className="badge bg-success me-2">Venue</span>
                    <strong>{b.venueName}</strong> · {b.time}
                    <div className="small text-muted">
                      Booked {new Date(b.bookingDate).toLocaleDateString()} · Status: {b.payment_status}
                    </div>
                  </div>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleCancelBooking("venue", b._id)}
                  >
                    Cancel
                  </button>
                </div>
              ))}
              {bookings.activityBookings.map((b) => (
                <div key={b._id} className="booking-item">
                  <div>
                    <span className="badge bg-primary me-2">Activity</span>
                    <strong>{b.activityName}</strong> ({b.venueName}) · {b.time}
                    <div className="small text-muted">
                      Booked {new Date(b.bookingDate).toLocaleDateString()} · Status: {b.payment_status}
                    </div>
                  </div>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleCancelBooking("activity", b._id)}
                  >
                    Cancel
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h3>Saved Galleries &amp; Activities</h3>
          </div>
          {bookmarks.length === 0 ? (
            <p className="text-muted mb-0">No saved items yet. Click Save on any venue or activity popup!</p>
          ) : (
            <div className="booking-list">
              {bookmarks.map((bm) => (
                <div key={bm._id} className="booking-item">
                  <div>
                    <span className="badge bg-secondary me-2 text-capitalize">{bm.itemType}</span>
                    <strong>{bm.title}</strong>
                    {bm.location && <span className="text-muted ms-2">({bm.location})</span>}
                    {bm.subtitle && <div className="small text-muted">{bm.subtitle}</div>}
                  </div>
                  <button
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => handleRemoveBookmark(bm._id)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h3>My Hosted Activities</h3>
            <Link to="/addactivity" className="btn-gallery-primary btn-sm-inline">
              + Host Activity
            </Link>
          </div>
          {userActivities.length === 0 ? (
            <p className="text-muted mb-0">No hosted activities yet.</p>
          ) : (
            <div className="venue-cards">
              {userActivities.map((act) => (
                <ActivityCard key={act._id} venue={act} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
