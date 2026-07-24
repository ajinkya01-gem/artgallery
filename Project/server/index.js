const express = require("express");
const mongoose = require("mongoose");
const helmet = require("helmet");
const morgan = require("morgan");
const cors = require('cors');
const UserModel = require('./models/user');
const Conversation = require("./models/Conversation");
const cookieParser = require('cookie-parser')
const bcrypt = require('bcrypt');
const Activity = require('./models/activity');
const { MongoMemoryServer } = require("mongodb-memory-server");

require("dotenv").config();

const PORT = Number(process.env.PORT || 5001);
const ORIGIN = process.env.ORIGIN || "http://localhost:5173";
const DEFAULT_MONGO_URL = "mongodb://127.0.0.1:27017/artgallery";
const MONGO_URL = process.env.MONGO_URL && /^(mongodb:\/\/|mongodb\+srv:\/\/)/.test(process.env.MONGO_URL)
  ? process.env.MONGO_URL
  : DEFAULT_MONGO_URL;

const app = express();

app.use(express.json());
app.use(cors({
  origin: [ORIGIN],
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,
}));
app.use(cookieParser());

app.use(helmet());
app.use(morgan("common"));

app.use('/auth', require('./routes/auth'));
app.use(require('./routes/venueOwn'));
app.use(require('./routes/filter'));
app.use(require('./routes/activity'));
app.use('/conversation', require('./routes/conversation'));
app.use('/messages', require('./routes/messages'));
app.use('/user', require('./routes/user'));

const connectToMongo = async () => {
  try {
    await mongoose.connect(MONGO_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("Connected to MongoDB");
  } catch (err) {
    console.warn("Primary MongoDB connection failed, falling back to in-memory MongoDB.");
    try {
      const memoryServer = await MongoMemoryServer.create();
      const memoryUri = memoryServer.getUri();
      await mongoose.connect(memoryUri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log("Connected to in-memory MongoDB");
    } catch (memoryErr) {
      console.error("MongoDB fallback failed:", memoryErr.message);
      process.exit(1);
    }
  }
};

connectToMongo();

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

