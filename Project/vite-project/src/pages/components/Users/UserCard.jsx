import { useNavigate } from "react-router-dom";
import "./UserCard.css";
import api, { getStoredUser } from "../../../api";

const UserCard = ({ user }) => {
  const currentUser = getStoredUser();
  const navigate = useNavigate();
  const { fname, lname, gender, age } = user;
  const fullName = `${fname} ${lname}`;

  const handleMessageUser = async () => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    try {
      const res = await api.post("/conversation", {
        members: [currentUser._id, user._id],
      });
      navigate("/messenger", { state: { conversationId: res.data._id } });
    } catch (err) {
      console.error("Failed to open conversation:", err);
    }
  };

  return (
    <div className="venue-card">
      <div className="venue-content">
        <div className="venue-info">
          <div className="venue-header">
            <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
              <h4 className="mb-0">{fullName}</h4>
              <span className="gallery-badge">{user.role}</span>
            </div>
            <p className="venue-tagline">@{user.username}</p>
          </div>
          <div className="venue-details">
            <p><strong>Age:</strong> {age} · <strong>Gender:</strong> {gender}</p>
            {user.location && <p><strong>Location:</strong> {user.location}</p>}
            {user.profileBio && <p>{user.profileBio}</p>}
          </div>
          {currentUser?._id !== user._id && (
            <button
              type="button"
              className="btn btn-sm btn-outline-success mt-2"
              onClick={handleMessageUser}
            >
              Message @{user.username}
            </button>
          )}
        </div>
        <div className="venue-image user-avatar-box">
          <img
            src={user.profilePicture || "/images/user.jpg"}
            alt={fullName}
          />
        </div>
      </div>
    </div>
  );
};

export default UserCard;
