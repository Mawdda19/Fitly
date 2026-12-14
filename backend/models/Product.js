const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  productId: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true, index: true },
  price: { type: Number, required: true, min: 0 },
  rating: { type: Number, required: true, min: 0, max: 5 },
  image: { type: String, required: true, trim: true },
  imageAlt: { type: String, default: "" },
  description: { type: String, required: true, trim: true },
  interests: { type: [String], default: [] },
  sizes: { type: [String], default: [] },
  stockBySize: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
    validate: {
      validator: (value) => value && typeof value === "object" && !Array.isArray(value) &&
        Object.values(value).every((quantity) => Number.isInteger(quantity) && quantity >= 0),
      message: "Stock quantities must be non-negative whole numbers."
    }
  },
  fit: { type: String, default: "Regular" },
  label: { type: String, default: "" },
  landingTag: { type: String, default: "" }
}, { timestamps: true, versionKey: false });

module.exports = mongoose.model("Product", productSchema);
