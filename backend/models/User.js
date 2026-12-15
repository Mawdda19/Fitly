const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required."],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required."],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required."],
    },
    sizes: {
      height: { type: Number, default: null },
      bust: { type: Number, default: null },
      waist: { type: Number, default: null },
      hips: { type: Number, default: null },
      preferredFit: { type: String, default: "" },
    },
    interests: {
      type: [String],
      default: [],
    },
    wishlist: {
      type: [{ productId: { type: String, required: true }, size: { type: String, default: "" } }],
      default: [],
    },
    cart: {
      type: [{ productId: { type: String, required: true }, size: { type: String, required: true }, qty: { type: Number, required: true, min: 1, max: 10 } }],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
