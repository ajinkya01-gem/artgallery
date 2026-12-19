import { useEffect, useState, useContext } from "react";
import { Link, Navigate } from "react-router-dom";
import Header from "./components/Header";
import VenueCard from "./components/Venues/VenueCard2";
import ActivityCard from "./components/Activites/ActivityCard";
import { UserContext } from "./components/UserContext";
import api, { getStoredUser } from "../api";

export default function VenueDashboard() {
  const { user: ctxUser, setUser: updateContextUser } = useContext(UserContext);
  const user = ctxUser || getStoredUser();

  const [userVenues, setUserVenues] = useState([]);
  const [userActivities, setUserActivities] = useState([]);
  const [bookings, setBookings] = useState({ activityBookings: [], venueBookings: [] });
  const [modalOpen, setModalOpen] = useState(false);

  const [profilePicture, setProfilePicture] = useState(user?.profilePicture || "");
  const [profileBanner, setProfileBanner] = useState(user?.profileBanner || "");
  const [profileBio, setProfileBio] = useState(user?.profileBio || "");
  const [firstName, setFirstName] = useState(user?.fname || "");
  const [lastName, setLastName] = useState(user?.lname || "");
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || "");
  const [location, setLocation] = useState(user?.location || "");

  // Add Exhibition Modal State
  const [exhibitionVenue, setExhibitionVenue] = useState(null);
  const [artTitle, setArtTitle] = useState("");
  const [artArtist, setArtArtist] = useState("");
  const [artMedium, setArtMedium] = useState("");
  const [artYear, setArtYear] = useState("");
  const [artDesc, setArtDesc] = useState("");

  const loadOwnerData = async (uid) => {
    try {
      const [venRes, actRes, bookRes] = await Promise.all([
        api.get(`/userVenues/${uid}`),
        api.get(`/useractivites/${uid}`),
        api.get("/my-bookings").catch(() => ({ data: { activityBookings: [], venueBookings: [] } })),
      ]);
      setUserVenues(venRes.data || []);
      setUserActivities(actRes.data || []);
      setBookings(bookRes.data || { activityBookings: [], venueBookings: [] });
    } catch (error) {
      console.error("Error loading venue dashboard:", error);
    }
  };

  useEffect(() => {
    if (user?._id) {
      loadOwnerData(user._id);
    }
  }, [user?._id]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleSaveChanges = async (e) => {
    e.preventDefault();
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
    } catch (err) {
      console.error("Error updating profile:", err);
    }
  };

  const handleAddExhibition = async (e) => {
    e.preventDefault();
    if (!exhibitionVenue || !artTitle.trim() || !artArtist.trim()) return;
    try {
      await api.post(`/venues/${exhibitionVenue._id}/exhibitions`, {
        title: artTitle,
        artist: artArtist,
        medium: artMedium || "Mixed Media",
        year: artYear,
        description: artDesc,
      });
      setExhibitionVenue(null);
      setArtTitle("");
      setArtArtist("");
      setArtMedium("");
      setArtYear("");
      setArtDesc("");
      await loadOwnerData(user._id);
    } catch (err) {
      console.error("Add exhibition error:", err);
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
            alt="Profile Banner"
          />
          <div className="profile-hero-body">
            <img
              className="profile-avatar-img"
              src={user.profilePicture || "/images/user.jpg"}
              alt={user.username}
            />
            <div className="profile-hero-meta">
              <h2>{user.fname} {user.lname}</h2>
              <p className="text-muted mb-1">@{user.username} · Venue Owner</p>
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

        {exhibitionVenue && (
          <div className="modal-backdrop-custom">
            <div className="modal-card-custom">
              <h4>Add Exhibition / Artwork to {exhibitionVenue.name}</h4>
              <form onSubmit={handleAddExhibition}>
                <div className="mb-2">
                  <label className="form-label">Artwork / Exhibition Title *</label>
                  <input className="form-control" value={artTitle} onChange={(e) => setArtTitle(e.target.value)} required />
                </div>
                <div className="mb-2">
                  <label className="form-label">Artist Name *</label>
                  <input className="form-control" value={artArtist} onChange={(e) => setArtArtist(e.target.value)} required />
                </div>
                <div className="row g-2 mb-2">
                  <div className="col-md-6">
                    <label className="form-label">Medium</label>
                    <input className="form-control" placeholder="Oil on Canvas" value={artMedium} onChange={(e) => setArtMedium(e.target.value)} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Year</label>
                    <input className="form-control" placeholder="2026" value={artYear} onChange={(e) => setArtYear(e.target.value)} />
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label">Curatorial Note</label>
                  <textarea className="form-control" rows={2} value={artDesc} onChange={(e) => setArtDesc(e.target.value)} />
                </div>
                <div className="d-flex justify-content-end gap-2">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setExhibitionVenue(null)}>Cancel</button>
                  <button type="submit" className="btn-gallery-primary">Add to Gallery</button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="dashboard-section">
          <div className="section-header">
            <h3>My Venues ({userVenues.length})</h3>
            <Link to="/addVenue" className="btn-gallery-primary btn-sm-inline">
              + Add Venue
            </Link>
          </div>
          {userVenues.length === 0 ? (
            <p className="text-muted mb-0">No venues listed yet.</p>
          ) : (
            <div className="venue-cards">
              {userVenues.map((venue) => (
                <VenueCard
                  key={venue._id}
                  venue={venue}
                  onDeleted={(deletedId) =>
                    setUserVenues((prev) => prev.filter((v) => v._id !== deletedId))
                  }
                  onAddExhibition={(v) => setExhibitionVenue(v)}
                />
              ))}
            </div>
          )}
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h3>My Activities ({userActivities.length})</h3>
            <Link to="/addactivity" className="btn-gallery-primary btn-sm-inline">
              + Add Activity
            </Link>
          </div>
          {userActivities.length === 0 ? (
            <p className="text-muted mb-0">No activities created yet.</p>
          ) : (
            <div className="venue-cards">
              {userActivities.map((act) => (
                <ActivityCard key={act._id} venue={act} />
              ))}
            </div>
          )}
        </div>

        {(bookings.venueBookings.length > 0 || bookings.activityBookings.length > 0) && (
          <div className="dashboard-section">
            <div className="section-header">
              <h3>My Bookings</h3>
            </div>
            <div className="booking-list">
              {bookings.venueBookings.map((b) => (
                <div key={b._id} className="booking-item">
                  <span><strong>{b.venueName}</strong> · {b.time}</span>
                  <span className="text-muted small">{b.payment_status}</span>
                </div>
              ))}
              {bookings.activityBookings.map((b) => (
                <div key={b._id} className="booking-item">
                  <span><strong>{b.activityName}</strong> · {b.time}</span>
                  <span className="text-muted small">{b.payment_status}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
