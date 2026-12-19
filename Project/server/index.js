const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const mongoose = require("mongoose");
const helmet = require("helmet");
const morgan = require("morgan");
const cors = require("cors");
const cookieParser = require("cookie-parser");

// Ensure models are registered before routes load
require("./models/user");
require("./models/venue");
require("./models/activity");
require("./models/bookings");
require("./models/venuebooking");
require("./models/bookmark");

const PORT = process.env.PORT || 5001;
const ORIGIN = process.env.ORIGIN || "http://localhost:5173";

if (process.env.MONGO_URL) {
  mongoose
    .connect(process.env.MONGO_URL, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => console.error("MongoDB connection error:", err.message));
} else {
  console.warn("Warning: MONGO_URL is not set in server/.env");
}

const app = express();
app.use(express.json());
app.use(
  cors({
    origin: ORIGIN.split(",").map((s) => s.trim()),
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
app.use(cookieParser());
app.use(helmet());
app.use(morgan("common"));

app.get("/health", (req, res) => {
  res.json({
    ok: true,
    dbState: mongoose.connection.readyState,
  });
});

app.use("/auth", require("./routes/auth"));
app.use(require("./routes/venueOwn"));
app.use(require("./routes/filter"));
app.use(require("./routes/activity"));
app.use("/bookmarks", require("./routes/bookmarks"));
app.use("/conversation", require("./routes/conversation"));
app.use("/messages", require("./routes/messages"));
app.use("/user", require("./routes/user"));

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
