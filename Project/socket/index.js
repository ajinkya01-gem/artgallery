require("dotenv").config();

const PORT = Number(process.env.PORT || 8900);
const ORIGIN = process.env.ORIGIN || "http://localhost:5173";

const io = require("socket.io")(PORT, {
  cors: {
    origin: ORIGIN,
  },
});

let users = [];

const addUser = (userId, socketId) => {
  !users.some((user) => user.userId === userId) &&
    users.push({ userId, socketId });
};

const removeUser = (socketId) => {
  users = users.filter((user) => user.socketId !== socketId);
};

const getUser = (userId) => {
  return users.find((user) => user.userId === userId);
};

io.on("connection", (socket) => {
  //when ceonnect
  console.log("a user connected.");

  //take userId and socketId from user
  socket.on("addUser", (userId) => {
    addUser(userId, socket.id);
    io.emit("getUsers", users);
  });

  //send and get message
  socket.on("sendMessage", ({ senderId, receiverId, text }) => {
    const user = getUser(receiverId);
    io.to(user.socketId).emit("getMessage", {
      senderId,
      text,
    });
  });

  socket.on("typing", ({ senderId, receiverId, isTyping, username}) => {
    const user = getUser(receiverId);
    if (user !== undefined){
    io.to(user.socketId).emit("getTyping", {
        senderId,
        isTyping,
        username,
    })}
  });

  //when disconnect
  socket.on("disconnect", () => {
    console.log("a user disconnected!");
    removeUser(socket.id);
    io.emit("getUsers", users);
  });
  });
