const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const Product = require("./models/Product");
const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const PRODUCT_FIELDS = [
  "productId", "name", "category", "price", "rating", "image", "imageAlt",
  "description", "interests", "sizes", "fit", "label", "landingTag"
];

function productPayload(body) {
  return PRODUCT_FIELDS.reduce((result, field) => {
    if (Object.prototype.hasOwnProperty.call(body || {}, field)) result[field] = body[field];
    return result;
  }, {});
}

function isValidProductId(id) {
  return mongoose.isValidObjectId(id) || /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(id);
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function findProduct(id) {
  if (mongoose.isValidObjectId(id)) {
    return Product.findOne({ $or: [{ _id: id }, { productId: id }] });
  }
  return Product.findOne({ productId: id });
}

app.get("/", (req, res) => {
  res.json({ message: "Fitly API is running.", products: "/api/products" });
});

// Product collection: browse, filter, inspect, create, update and delete.
app.get("/api/products", async (req, res) => {
  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  if (req.query.search) filter.name = { $regex: escapeRegex(req.query.search), $options: "i" };
  if (req.query.landing === "true") filter.landingTag = { $exists: true, $nin: ["", null] };
  const sort = req.query.landing === "true" ? { productId: 1 } : { createdAt: 1, _id: 1 };
  const products = await Product.find(filter).sort(sort).lean();
  res.json(products.map((product) => ({ ...product, id: product.productId })));
});

app.get("/api/products/:id", async (req, res) => {
  if (!isValidProductId(req.params.id)) return res.status(400).json({ error: "Product id is invalid." });
  const product = await findProduct(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found." });
  res.json({ ...product.toObject(), id: product.productId });
});

app.post("/api/products", async (req, res) => {
  const payload = productPayload(req.body);
  try {
    const product = await Product.create(payload);
    return res.status(201).json({ ...product.toObject(), id: product.productId });
  } catch (error) {
    if (error.name === "ValidationError" || error.code === 11000) {
      return res.status(400).json({ error: error.message });
    }
    throw error;
  }
});

app.put("/api/products/:id", async (req, res) => {
  if (!isValidProductId(req.params.id)) return res.status(400).json({ error: "Product id is invalid." });
  const payload = productPayload(req.body);
  if (!Object.keys(payload).length) return res.status(400).json({ error: "Provide at least one product field to update." });
  const product = await findProduct(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found." });
  Object.assign(product, payload);
  try {
    await product.save();
    return res.json({ ...product.toObject(), id: product.productId });
  } catch (error) {
    if (error.name === "ValidationError" || error.code === 11000) {
      return res.status(400).json({ error: error.message });
    }
    throw error;
  }
});

app.delete("/api/products/:id", async (req, res) => {
  if (!isValidProductId(req.params.id)) return res.status(400).json({ error: "Product id is invalid." });
  const product = await findProduct(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found." });
  await product.deleteOne();
  res.json({ message: "Product deleted.", id: product.productId });
});

app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({ error: "Request body must contain valid JSON." });
  }
  if (error.name === "CastError") return res.status(400).json({ error: "One or more product fields are invalid." });
  res.status(500).json({ error: "An unexpected server error occurred." });
});

const PORT = process.env.PORT || 5000;
async function start() {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is missing. Add it to backend/.env.");
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected successfully.");
  app.listen(PORT, () => console.log(`Fitly API listening on http://localhost:${PORT}`));
}

if (require.main === module) {
  start().catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
}

module.exports = app;
