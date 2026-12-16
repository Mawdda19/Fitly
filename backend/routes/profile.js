// Profile & Management routes (Member 7).
// Mounted in server.js with:  app.use("/api", require("./routes/profile"));
//
//   GET /api/orders                 -> the signed-in user's orders (second collection: show all)
//   PUT /api/users/:id/account      -> change name and/or email
//   PUT /api/users/:id/password     -> change password (checks the current one on the server)
//
// "Signed in" = the same x-user-id header the wishlist and cart routes already use.

const express = require("express");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const User = require("../models/User");

const router = express.Router();

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const NAME_RE = /^[\p{L}][\p{L}\s'.-]*$/u;

// 400 = bad id, 401 = no/unknown user header.
async function requireUser(req, res, next) {
  const userId = req.get("x-user-id");
  if (!mongoose.isValidObjectId(userId)) {
    return res.status(401).json({ error: "A valid user ID is required." });
  }
  const user = await User.findById(userId);
  if (!user) return res.status(401).json({ error: "User not found." });
  req.user = user;
  next();
}

// For /users/:id/... routes: the id must be valid (400) and be the signed-in user (403).
function requireSelf(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "User id is invalid." });
  }
  if (String(req.user._id) !== req.params.id) {
    return res.status(403).json({ error: "You can only change your own account." });
  }
  next();
}

function publicUser(user) {
  const obj = user.toObject();
  obj.id = obj._id.toString();
  delete obj.password;
  return obj;
}

function nameError(value) {
  const v = String(value || "").trim().replace(/\s+/g, " ");
  if (!v) return "Enter your full name.";
  if (/\d/.test(v)) return "Your name cannot contain numbers.";
  if (!NAME_RE.test(v)) return "Use letters only in your name.";
  if (v.replace(/[^\p{L}]/gu, "").length < 2) return "Your name needs at least 2 letters.";
  return "";
}

function emailError(value) {
  const v = String(value || "").trim();
  if (!v) return "Enter your email address.";
  if (!EMAIL_RE.test(v) || v.includes("..") || v.includes(".@") || v.startsWith(".")) {
    return "Enter a valid email, like name@example.com.";
  }
  return "";
}

function passwordError(value) {
  const v = String(value || "");
  if (!v) return "Enter a new password.";
  if (v.length < 8) return "Your password needs at least 8 characters.";
  if (/\s/.test(v)) return "Your password cannot contain spaces.";
  if (!/[A-Za-z]/.test(v)) return "Add at least one letter.";
  if (!/\d/.test(v)) return "Add at least one number.";
  if (!/[^A-Za-z0-9]/.test(v)) return "Add at least one special character, like ! @ # $ or %.";
  return "";
}

// GET /api/orders            -> all of my orders, newest first
// GET /api/orders?status=Confirmed  -> filter by status
router.get("/orders", requireUser, async (req, res) => {
  const filter = { userId: String(req.user._id) };
  if (req.query.status) filter.status = String(req.query.status);
  const orders = await Order.find(filter).sort({ date: -1 }).lean();
  res.json(orders.map((order) => ({ ...order, id: order.orderId })));
});

// PUT /api/users/:id/account   body: { name?, email? }
router.put("/users/:id/account", requireUser, requireSelf, async (req, res) => {
  const body = req.body || {};
  if (body.name === undefined && body.email === undefined) {
    return res.status(400).json({ error: "Send a name or an email to update." });
  }

  if (body.name !== undefined) {
    const message = nameError(body.name);
    if (message) return res.status(400).json({ error: message });
    req.user.name = String(body.name).trim().replace(/\s+/g, " ");
  }

  if (body.email !== undefined) {
    const message = emailError(body.email);
    if (message) return res.status(400).json({ error: message });
    const email = String(body.email).trim().toLowerCase();
    const taken = await User.findOne({ email, _id: { $ne: req.user._id } }).select("_id");
    if (taken) return res.status(409).json({ error: "Another account already uses this email." });
    req.user.email = email;
  }

  try {
    await req.user.save();
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: "Another account already uses this email." });
    if (error.name === "ValidationError") return res.status(400).json({ error: error.message });
    throw error;
  }
  res.json(publicUser(req.user));
});

// PUT /api/users/:id/password   body: { currentPassword, newPassword }
router.put("/users/:id/password", requireUser, requireSelf, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword) return res.status(400).json({ error: "Enter your current password." });
  if (req.user.password !== String(currentPassword)) {
    return res.status(400).json({ error: "That is not your current password." });
  }
  const message = passwordError(newPassword);
  if (message) return res.status(400).json({ error: message });
  if (String(newPassword) === String(currentPassword)) {
    return res.status(400).json({ error: "Choose a password different from your current one." });
  }
  req.user.password = String(newPassword);
  await req.user.save();
  res.json({ message: "Password updated." });
});

module.exports = router;
