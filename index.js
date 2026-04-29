const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
app.use(express.json());

// ======================
// DATABASE CONNECTION
// ======================
mongoose.connect("mongodb+srv://favourdike672_db_user:j1LjN4CFdJcovDTI@cluster0.jgjdleb.mongodb.net/?appName=Cluster0")
  .then(() => console.log("DB connected"))
  .catch(err => console.log("DB error:", err));

// ======================
// SCHEMAS
// ======================

// Item schema
const ItemSchema = new mongoose.Schema({
  name: String,
  price: Number
});

const Item = mongoose.model("Item", ItemSchema);

// User schema
const UserSchema = new mongoose.Schema({
  email: String,
  password: String
});

const User = mongoose.model("User", UserSchema);

// ======================
// AUTH MIDDLEWARE
// ======================
function authMiddleware(req, res, next) {
  const token = req.headers.authorization;

  if (!token) {
    return res.json({ message: "No token, access denied" });
  }

  try {
    const verified = jwt.verify(token, "secretkey");
    req.user = verified;
    next();
  } catch (err) {
    res.json({ message: "Invalid token" });
  }
}

// ======================
// ROUTES
// ======================

// Home test route
app.get("/", (req, res) => {
  res.send("API is working 🚀");
});

// ADD ITEM (PROTECTED)
app.post("/add-item", authMiddleware, async (req, res) => {
  const item = new Item(req.body);
  await item.save();

  res.json({ message: "Item saved in database", item });
});

// GET ITEMS (PUBLIC)
app.get("/get-items", async (req, res) => {
  const items = await Item.find();
  res.json(items);
});

// REGISTER USER
app.post("/register", async (req, res) => {
  const { email, password } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = new User({
    email,
    password: hashedPassword
  });

  await user.save();

  res.json({ message: "User registered" });
});

// LOGIN USER
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    return res.json({ message: "User not found" });
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return res.json({ message: "Wrong password" });
  }

  const token = jwt.sign({ id: user._id }, "secretkey");

  res.json({
    message: "Login successful",
    token
  });
});

// ======================
// START SERVER
// ======================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});
