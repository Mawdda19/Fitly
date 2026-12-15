
const mongoose = require("mongoose");

// Each product saved in the wishlist
const wishlistItemSchema = new mongoose.Schema(
  {
    productId: {
      type: String,
      required: true,
      trim: true
    },

    size: {
      type: String,
      default: null,
      trim: true
    }
  },
  { _id: false }
);

// One wishlist document for each user
const wishlistSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    products: {
      type: [wishlistItemSchema],
      default: []
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

module.exports = mongoose.model("Wishlist", wishlistSchema);
