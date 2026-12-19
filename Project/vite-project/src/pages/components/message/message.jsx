import "./message.css";
import { format } from "timeago.js";
import { useState, useEffect } from "react";
import api from "../../../api";

export default function Message({ message, own }) {
  const [profilePicture, setProfilePicture] = useState("/images/user.jpg");

  useEffect(() => {
    if (!message?.sender) return;
    api
      .get(`/user/${message.sender}`)
      .then((res) => {
        if (res.data?.profilePicture) {
          setProfilePicture(res.data.profilePicture);
        }
      })
      .catch(() => {});
  }, [message?.sender]);

  return (
    <div className={own ? "message own" : "message"}>
      <div className="messageTop">
        <img className="messageIMG" src={profilePicture} alt="" />
        <p className="messageText">{message.text}</p>
      </div>
      <div className="messageBottom">{format(message.createdAt)}</div>
    </div>
  );
}
