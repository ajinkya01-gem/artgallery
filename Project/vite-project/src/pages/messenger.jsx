import { useEffect, useState, useRef } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { io } from "socket.io-client";
import Header from "./components/Header";
import Conversation from "./components/conversation/conversation";
import Message from "./components/message/message";
import api, { getStoredUser, SOCKET_URL } from "../api";

function Messenger() {
  const user = getStoredUser();
  const routeLocation = useLocation();

  const [searchedUser, setUserSearch] = useState("");
  const [searchError, setSearchError] = useState("");
  const [conversations, setConversations] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [arrivalMessage, setArrivalMessage] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [otherUsername, setOtherUsername] = useState(null);

  const socket = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (!user?._id) return undefined;

    socket.current = io(SOCKET_URL);
    socket.current.emit("addUser", user._id);

    socket.current.on("getUsers", (users) => {
      setOnlineUsers(users || []);
    });

    socket.current.on("getMessage", (data) => {
      setArrivalMessage({
        sender: data.senderId,
        text: data.text,
        createdAt: Date.now(),
      });
    });

    socket.current.on("getTyping", (data) => {
      setIsTyping(Boolean(data.isTyping));
      setOtherUsername(data.username || null);
    });

    return () => {
      socket.current?.disconnect();
    };
  }, [user?._id]);

  useEffect(() => {
    if (
      arrivalMessage &&
      currentChat?.members?.includes(arrivalMessage.sender)
    ) {
      setMessages((prev) => [...prev, arrivalMessage]);
    }
  }, [arrivalMessage, currentChat]);

  useEffect(() => {
    if (!user?._id) return;
    api
      .get(`/conversation/${user._id}`)
      .then((res) => {
        const list = res.data || [];
        setConversations(list);
        if (routeLocation.state?.conversationId) {
          const match = list.find((c) => c._id === routeLocation.state.conversationId);
          if (match) setCurrentChat(match);
        }
      })
      .catch((err) => console.error("Failed to load conversations:", err));
  }, [user?._id, routeLocation.state?.conversationId]);

  useEffect(() => {
    if (!currentChat?._id) return;
    api
      .get(`/messages/${currentChat._id}`)
      .then((res) => setMessages(res.data || []))
      .catch((err) => console.error("Failed to load messages:", err));
  }, [currentChat]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !currentChat) return;

    const receiverId = currentChat.members.find((member) => member !== user._id);

    socket.current?.emit("sendMessage", {
      senderId: user._id,
      receiverId,
      text: newMessage.trim(),
    });

    socket.current?.emit("typing", {
      senderId: user._id,
      receiverId,
      isTyping: false,
      username: user.username,
    });

    try {
      const res = await api.post("/messages", {
        sender: user._id,
        text: newMessage.trim(),
        conversationId: currentChat._id,
      });
      setMessages((prev) => [...prev, res.data]);
      setNewMessage("");
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setSearchError("");
    if (!searchedUser.trim()) return;

    try {
      const searchRes = await api.get(`/user/searchByUsername/${encodeURIComponent(searchedUser.trim())}`);
      const foundUser = searchRes.data;
      if (!foundUser?._id) {
        setSearchError("No user found with that username.");
        return;
      }
      if (foundUser._id === user._id) {
        setSearchError("You cannot start a chat with yourself.");
        return;
      }

      const convRes = await api.post("/conversation", {
        members: [user._id, foundUser._id],
      });

      const created = convRes.data;
      setConversations((prev) =>
        prev.some((c) => c._id === created._id) ? prev : [created, ...prev]
      );
      setCurrentChat(created);
      setUserSearch("");
    } catch (err) {
      setSearchError(err?.response?.data?.error || "User not found.");
    }
  };

  const onType = (e) => {
    const val = e.target.value;
    setNewMessage(val);
    if (!currentChat) return;

    const receiverId = currentChat.members.find((member) => member !== user._id);
    socket.current?.emit("typing", {
      senderId: user._id,
      receiverId,
      isTyping: val.trim().length > 0,
      username: user.username,
    });
  };

  return (
    <div className="page-shell">
      <Header />
      <div className="messenger">
        <div className="chatMenu">
          <div className="chatMenuWrapper">
            <form onSubmit={handleSearch} className="mb-3">
              <input
                placeholder="Search username..."
                className="chatMenuInput mb-2"
                onChange={(e) => setUserSearch(e.target.value)}
                value={searchedUser}
                name="searchUsername"
              />
              <button type="submit" className="startConvoBtn">
                Start Conversation
              </button>
            </form>
            {searchError && <p className="text-danger small">{searchError}</p>}

            {conversations.map((c) => (
              <div
                key={c._id}
                onClick={() => setCurrentChat(c)}
                className={currentChat?._id === c._id ? "conversation-active" : ""}
              >
                <Conversation conversation={c} currentUser={user} onlineUsers={onlineUsers} />
              </div>
            ))}
          </div>
        </div>

        <div className="chatBox">
          <div className="chatBoxWrapper">
            {currentChat ? (
              <>
                <div className="feedbackHolder">
                  <div className="feedback">
                    {isTyping && otherUsername ? <p>{otherUsername} is typing...</p> : <p>&nbsp;</p>}
                  </div>
                </div>
                <div className="chatBoxTop">
                  {messages.map((m, idx) => (
                    <div key={m._id || idx} ref={scrollRef}>
                      <Message message={m} own={m.sender === user._id} />
                    </div>
                  ))}
                </div>
                <form className="chatBoxBottom" onSubmit={handleSubmit}>
                  <textarea
                    className="chatMessageInput"
                    placeholder="Write a message..."
                    onChange={onType}
                    value={newMessage}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmit(e);
                      }
                    }}
                  />
                  <button className="chatSubmitBtn" type="submit">
                    Send
                  </button>
                </form>
              </>
            ) : (
              <span className="noConversationText">
                Select or start a conversation to begin chatting.
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Messenger;
