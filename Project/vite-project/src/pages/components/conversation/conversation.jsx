import "./conversation.css";
import { useState, useEffect } from "react";
import api from "../../../api";

export default function Conversation({ conversation, currentUser, onlineUsers = [] }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const recipientId = conversation.members.find((m) => m !== currentUser._id);
    if (!recipientId) return;

    api
      .get(`/user?userId=${recipientId}`)
      .then((res) => setUser(res.data))
      .catch((err) => console.error("Failed to fetch conversation user:", err));
  }, [currentUser._id, conversation.members]);

  const isOnline = Boolean(
    user && onlineUsers.some((u) => u.userId === user._id)
  );

  return (
    <div className="conversation">
      <img
        className="conversationIMG"
        src={user?.profilePicture || "/images/user.jpg"}
        alt={user?.username || "User"}
      />
      <span className="conversationName">{user?.username || "Loading..."}</span>
      {isOnline ? (
        <span className="onlineText">ONLINE</span>
      ) : (
        <span className="offlineText">OFFLINE</span>
      )}
    </div>
  );
}
