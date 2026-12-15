const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true, index: true },
  userId: { type: String, required: true, index: true },
  items: [{
    productId: { type: String, required: true },
    name: { type: String, required: true },
    image: { type: String, default: "" },
    size: { type: String, required: true },
    qty: { type: Number, required: true, min: 1, max: 10 },
    price: { type: Number, required: true, min: 0 }
  }],
  subtotal: { type: Number, required: true, min: 0 },
  shipping: { type: Number, required: true, min: 0 },
  discount: { type: Number, required: true, min: 0 },
  total: { type: Number, required: true, min: 0 },
  promoCode: { type: String, default: null },
  payment: { type: String, required: true },
  address: {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    notes: { type: String, default: "" }
  },
  status: { type: String, default: "Confirmed" },
  date: { type: Date, default: Date.now }
}, { versionKey: false });

module.exports = mongoose.model("Order", orderSchema);
