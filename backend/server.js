const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const Product = require("./models/Product");
const Order = require("./models/Order");
const Wishlist = require("./models/Wishlist");
const User = require("./models/User");
const { randomUUID } = require("crypto");
const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));


async function requireWishlistUser(req, res, next) {
  try {
    const userId = req.get("x-user-id");

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(401).json({
        error: "A valid user ID is required."
      });
    }

    const user = await User.findById(userId).select("_id");

    if (!user) {
      return res.status(401).json({
        error: "User not found."
      });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

async function requireAdminIfProvided(req, res, next) {
  try {
    const userId = req.get("x-user-id") || (req.body && req.body.userId);
    if (!userId) return next();

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(403).json({
        error: "Admin privileges are required."
      });
    }

    const user = await User.findById(userId).select("role");
    if (!user || user.role !== "admin") {
      return res.status(403).json({
        error: "Only admins can manage products."
      });
    }

    next();
  } catch (error) {
    next(error);
  }
}


const PRODUCT_FIELDS = [
  "productId", "name", "category", "price", "rating", "image", "imageAlt",
  "description", "interests", "sizes", "stockBySize", "fit", "label", "landingTag"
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

app.get("/api/wishlist", requireWishlistUser, async (req, res) => {
  const wishlist = await Wishlist.findOne({
    userId: req.user._id
  }).lean();
  if (!wishlist) {
    return res.json({ products: [] });
  }
  const productIds = wishlist.products.map((item) => item.productId);
  const products = await Product.find({
    productId: { $in: productIds }
  }).lean();
  const productsById = new Map(
    products.map((product) => [product.productId, product])
  );
  const result = wishlist.products.map((item) => ({
    productId: item.productId,
    size: item.size,
    product: productsById.get(item.productId) || null
  }));
  return res.json({ products: result });
});

// Add a product to the current user's wishlist.
app.post("/api/wishlist", requireWishlistUser, async (req, res) => {
  const body = req.body || {};
  const productId = typeof body.productId === "string"
    ? body.productId.trim()
    : "";

  const size = body.size === undefined ? null : body.size;

  if (!productId) {
    return res.status(400).json({
      error: "Product ID is required."
    });
  }

  if (size !== null && (typeof size !== "string" || !size.trim())) {
    return res.status(400).json({
      error: "Size must be a valid string or null."
    });
  }

  const product = await Product.findOne({ productId });

  if (!product) {
    return res.status(404).json({
      error: "Product not found."
    });
  }

  const selectedSize = size === null ? null : size.trim();

  if (selectedSize !== null && !product.sizes.includes(selectedSize)) {
    return res.status(400).json({
      error: "Selected size is not available for this product."
    });
  }

  let wishlist = await Wishlist.findOne({
    userId: req.user._id
  });

  if (!wishlist) {
    wishlist = new Wishlist({
      userId: req.user._id,
      products: []
    });
  }

  const alreadyExists = wishlist.products.some(
    (item) => item.productId === productId
  );

  if (alreadyExists) {
    return res.status(409).json({
      error: "This product is already in your wishlist."
    });
  }

  wishlist.products.push({
    productId,
    size: selectedSize
  });

  await wishlist.save();

  return res.status(201).json({
    message: "Product added to wishlist.",
    productId,
    size: selectedSize,
    product
  });
});

// Update the selected size of a wishlist product.
app.put("/api/wishlist/:productId", requireWishlistUser, async (req, res) => {
  const productId = req.params.productId;
  const body = req.body || {};
  const size = body.size;

  if (size !== null && (typeof size !== "string" || !size.trim())) {
    return res.status(400).json({
      error: "Size must be a valid string or null."
    });
  }

  const product = await Product.findOne({ productId });

  if (!product) {
    return res.status(404).json({
      error: "Product not found."
    });
  }

  const selectedSize = size === null ? null : size.trim();

  if (selectedSize !== null && !product.sizes.includes(selectedSize)) {
    return res.status(400).json({
      error: "Selected size is not available for this product."
    });
  }

  const wishlist = await Wishlist.findOne({
    userId: req.user._id
  });

  if (!wishlist) {
    return res.status(404).json({
      error: "Wishlist not found."
    });
  }

  const wishlistItem = wishlist.products.find(
    (item) => item.productId === productId
  );

  if (!wishlistItem) {
    return res.status(404).json({
      error: "Product is not in your wishlist."
    });
  }

  wishlistItem.size = selectedSize;

  await wishlist.save();

  return res.json({
    message: "Wishlist product size updated.",
    productId,
    size: selectedSize
  });
});

// Remove a product from the current user's wishlist.
app.delete("/api/wishlist/:productId", requireWishlistUser, async (req, res) => {
  const productId = req.params.productId;

  const wishlist = await Wishlist.findOne({
    userId: req.user._id
  });

  if (!wishlist) {
    return res.status(404).json({
      error: "Wishlist not found."
    });
  }

  const productExists = wishlist.products.some(
    (item) => item.productId === productId
  );

  if (!productExists) {
    return res.status(404).json({
      error: "Product is not in your wishlist."
    });
  }

  wishlist.products = wishlist.products.filter(
    (item) => item.productId !== productId
  );

  await wishlist.save();

  return res.json({
    message: "Product removed from wishlist.",
    productId
  });
});


const MAX_CART_QUANTITY = 10;

function parseQuantity(value, fallback) {
  const quantity = value === undefined || value === null ? fallback : value;
  return Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_CART_QUANTITY ? quantity : null;
}

// Build the cart response: every line joined with its full product.
async function buildCart(user) {
  const ids = user.cart.map((line) => line.productId);
  const products = await Product.find({ productId: { $in: ids } }).lean();
  const byId = new Map(products.map((product) => [product.productId, product]));
  const items = user.cart
    .filter((line) => byId.has(line.productId))
    .map((line) => {
      const product = byId.get(line.productId);
      return {
        productId: line.productId,
        size: line.size,
        quantity: line.qty,
        product: { ...product, id: product.productId, stockBySize: product.stockBySize || {} }
      };
    });
  return {
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  };
}

// GET /api/cart - the current user's cart.
app.get("/api/cart", requireWishlistUser, async (req, res) => {
  const user = await User.findById(req.user._id).select("cart");
  return res.json(await buildCart(user));
});

// POST /api/cart - add a product (adds to the quantity if the same size is already there).
app.post("/api/cart", requireWishlistUser, async (req, res) => {
  const body = req.body || {};
  const productId = typeof body.productId === "string" ? body.productId.trim() : "";
  const size = typeof body.size === "string" ? body.size.trim() : "";
  const quantity = parseQuantity(body.quantity !== undefined ? body.quantity : body.qty, 1);

  if (!productId || !size) {
    return res.status(400).json({ error: "Product ID and size are required." });
  }
  if (quantity === null) {
    return res.status(400).json({ error: "Quantity must be a whole number from 1 to " + MAX_CART_QUANTITY + "." });
  }

  const product = await Product.findOne({ productId }).lean();
  if (!product) return res.status(404).json({ error: "Product not found." });
  if (!product.sizes.includes(size)) {
    return res.status(400).json({ error: "Selected size is not available for this product." });
  }

  const user = await User.findById(req.user._id);
  const line = user.cart.find((item) => item.productId === productId && item.size === size);
  const newQuantity = (line ? line.qty : 0) + quantity;

  if (newQuantity > MAX_CART_QUANTITY) {
    return res.status(400).json({ error: "You can add up to " + MAX_CART_QUANTITY + " of one size." });
  }
  const stock = product.stockBySize && product.stockBySize[size];
  if (Number.isInteger(stock) && stock < newQuantity) {
    return res.status(400).json({ error: "There is not enough stock for that size." });
  }

  if (line) line.qty = newQuantity;
  else user.cart.push({ productId, size, qty: quantity });
  await user.save();

  return res.status(201).json({ message: "Product added to cart.", ...(await buildCart(user)) });
});

// PUT /api/cart/:productId - set the quantity of one line. Body: { size, quantity }.
app.put("/api/cart/:productId", requireWishlistUser, async (req, res) => {
  const productId = req.params.productId;
  const body = req.body || {};
  const size = typeof body.size === "string" ? body.size.trim() : "";
  const quantity = parseQuantity(body.quantity !== undefined ? body.quantity : body.qty, null);

  if (!size) return res.status(400).json({ error: "Size is required." });
  if (quantity === null) {
    return res.status(400).json({ error: "Quantity must be a whole number from 1 to " + MAX_CART_QUANTITY + "." });
  }

  const user = await User.findById(req.user._id);
  const line = user.cart.find((item) => item.productId === productId && item.size === size);
  if (!line) return res.status(404).json({ error: "This item is not in your cart." });

  const product = await Product.findOne({ productId }).lean();
  const stock = product && product.stockBySize && product.stockBySize[size];
  if (Number.isInteger(stock) && stock < quantity) {
    return res.status(400).json({ error: "There is not enough stock for that size." });
  }

  line.qty = quantity;
  await user.save();
  return res.json({ message: "Cart updated.", ...(await buildCart(user)) });
});

// DELETE /api/cart/:productId?size=M - remove one line.
app.delete("/api/cart/:productId", requireWishlistUser, async (req, res) => {
  const productId = req.params.productId;
  const size = typeof req.query.size === "string" ? req.query.size.trim() : "";
  if (!size) return res.status(400).json({ error: "Size is required (use ?size=M)." });

  const user = await User.findById(req.user._id);
  const exists = user.cart.some((item) => item.productId === productId && item.size === size);
  if (!exists) return res.status(404).json({ error: "This item is not in your cart." });

  user.cart = user.cart.filter((item) => !(item.productId === productId && item.size === size));
  await user.save();
  return res.json({ message: "Item removed from cart.", ...(await buildCart(user)) });
});

// DELETE /api/cart - empty the whole cart.
app.delete("/api/cart", requireWishlistUser, async (req, res) => {
  const user = await User.findById(req.user._id);
  user.cart = [];
  await user.save();
  return res.json({ message: "Cart cleared.", ...(await buildCart(user)) });
});


// Product collection: browse, filter, inspect, create, update and delete.
app.get("/api/products", async (req, res) => {
  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  if (req.query.search) filter.name = { $regex: escapeRegex(req.query.search), $options: "i" };
  if (req.query.landing === "true") filter.landingTag = { $exists: true, $nin: ["", null] };
  const sort = req.query.landing === "true" ? { productId: 1 } : { createdAt: 1, _id: 1 };
  const products = await Product.find(filter).sort(sort).lean();
  res.json(products.map((product) => ({ ...product, id: product.productId, stockBySize: product.stockBySize || {} })));
});

app.get("/api/products/:id", async (req, res) => {
  if (!isValidProductId(req.params.id)) return res.status(400).json({ error: "Product id is invalid." });
  const product = await findProduct(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found." });
  res.json({ ...product.toObject(), id: product.productId, stockBySize: product.stockBySize || {} });
});

// Create an order and reserve stock in one transaction so concurrent buyers
// cannot purchase the last unit twice.
app.post("/api/orders", async (req, res) => {
  const body = req.body || {};
  const items = body.items;
  const address = body.address || {};
  const paymentMethods = ["Cash on Delivery", "Credit / Debit Card", "Mobile Wallet"];
  const userId = typeof body.userId === "string" || typeof body.userId === "number"
    ? String(body.userId).trim()
    : "";
  if (!userId) {
    return res.status(401).json({ code: "AUTH_REQUIRED", error: "Sign in to place an order." });
  }
  if (!Array.isArray(items) || items.length === 0 || items.length > 100 || items.some((item) =>
    !item || typeof item.productId !== "string" || typeof item.size !== "string" ||
    !Number.isInteger(item.qty) || item.qty < 1 || item.qty > 10
  )) {
    return res.status(400).json({ code: "INVALID_CART", error: "The cart contains invalid items or quantities." });
  }
  if (!address.fullName || !address.phone || !address.street || !address.city ||
      !paymentMethods.includes(body.payment)) {
    return res.status(400).json({ code: "INCOMPLETE_DETAILS", error: "Delivery and payment details are incomplete." });
  }

  const session = await mongoose.startSession();
  try {
    let savedOrder;
    await session.withTransaction(async () => {
      const productIds = [...new Set(items.map((item) => item.productId))];
      const products = await Product.find({ productId: { $in: productIds } }).session(session);
      const byId = new Map(products.map((product) => [product.productId, product]));
      const grouped = new Map();
      for (const item of items) {
        const product = byId.get(item.productId);
        if (!product || !product.sizes.includes(item.size)) {
          const error = new Error("A product or size in this cart is no longer available.");
          error.code = "PRODUCT_UNAVAILABLE";
          error.status = 409;
          throw error;
        }
        const key = item.productId + "\u0000" + item.size;
        const group = grouped.get(key) || { productId: item.productId, size: item.size, qty: 0 };
        group.qty += item.qty;
        if (group.qty > 10) {
          const error = new Error("The maximum quantity per size is 10.");
          error.code = "MAX_QTY";
          error.status = 400;
          throw error;
        }
        grouped.set(key, group);
      }

      for (const group of grouped.values()) {
        const product = byId.get(group.productId);
        const available = product.stockBySize && product.stockBySize[group.size];
        if (!Number.isInteger(available)) {
          const error = new Error("Stock counts have not been configured for " + product.name + " in size " + group.size + ".");
          error.code = "STOCK_UNCONFIGURED";
          error.status = 409;
          throw error;
        }
        const stockPath = "stockBySize." + group.size;
        const updated = await Product.findOneAndUpdate(
          { productId: group.productId, [stockPath]: { $gte: group.qty } },
          { $inc: { [stockPath]: -group.qty } },
          { session, runValidators: true }
        );
        if (!updated) {
          const error = new Error("Not enough stock remains for " + product.name + " in size " + group.size + ".");
          error.code = "OUT_OF_STOCK";
          error.status = 409;
          throw error;
        }
      }

      const orderItems = items.map((item) => {
        const product = byId.get(item.productId);
        return {
          productId: product.productId, name: product.name, image: product.image,
          size: item.size, qty: item.qty, price: product.price
        };
      });
      const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.qty, 0);
      const promoCode = typeof body.promoCode === "string" ? body.promoCode.toUpperCase() : null;
      let discount = 0;
      if (promoCode === "FITLY10") discount = Math.round(subtotal * 0.1);
      else if (promoCode === "WELCOME200") discount = Math.min(200, subtotal);
      else if (promoCode) {
        const error = new Error("This promo code is not valid.");
        error.code = "PROMO_INVALID";
        error.status = 400;
        throw error;
      }
      const shipping = subtotal === 0 || subtotal >= 5000 ? 0 : 60;
      const order = new Order({
        orderId: "FT-" + randomUUID().slice(0, 8).toUpperCase(),
        userId, items: orderItems, subtotal, shipping, discount,
        total: subtotal + shipping - discount, promoCode, payment: body.payment,
        address: {
          fullName: String(address.fullName).trim(), phone: String(address.phone).trim(),
          street: String(address.street).trim(), city: String(address.city).trim(),
          notes: String(address.notes || "").trim()
        }, status: "Confirmed"
      });
      await order.save({ session });
      savedOrder = order.toObject();
      savedOrder.id = savedOrder.orderId;
    });
    return res.status(201).json(savedOrder);
  } catch (error) {
    if (error.status) return res.status(error.status).json({ code: error.code, error: error.message });
    throw error;
  } finally {
    await session.endSession();
  }
});

app.post("/api/products", requireAdminIfProvided, async (req, res) => {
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

app.put("/api/products/:id", requireAdminIfProvided, async (req, res) => {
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

app.delete("/api/products/:id", requireAdminIfProvided, async (req, res) => {
  if (!isValidProductId(req.params.id)) return res.status(400).json({ error: "Product id is invalid." });
  const product = await findProduct(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found." });
  await product.deleteOne();
  res.json({ message: "Product deleted.", id: product.productId });
});

// User & Fit Profile collection: register, login, get and update profile.
app.post("/api/users/register", async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email, and password are required." });
  }
  const cleanEmail = String(email).trim().toLowerCase();
  const existing = await User.findOne({ email: cleanEmail });
  if (existing) {
    return res.status(400).json({ error: "This email already has an account. Sign in instead." });
  }
  try {
    const user = await User.create({
      name: String(name).trim(),
      email: cleanEmail,
      password: String(password),
      role: cleanEmail === "admin@fitly.com" ? "admin" : "user",
      sizes: {},
      interests: [],
    });
    const obj = user.toObject();
    obj.id = obj._id.toString();
    delete obj.password;
    return res.status(201).json(obj);
  } catch (error) {
    if (error.name === "ValidationError" || error.code === 11000) {
      return res.status(400).json({ error: error.message });
    }
    throw error;
  }
});

app.post("/api/users/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }
  const cleanEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ email: cleanEmail });
  if (!user) {
    return res.status(404).json({ error: "No account uses this email. Check the spelling or create an account." });
  }
  if (user.password !== String(password)) {
    return res.status(400).json({ error: "That password is not correct. Try again." });
  }
  const obj = user.toObject();
  obj.id = obj._id.toString();
  delete obj.password;
  return res.json(obj);
});

app.get("/api/users", async (req, res) => {
  const users = await User.find().select("-password").lean();
  res.json(users.map((u) => ({ ...u, id: u._id.toString() })));
});

// Per-user wishlist and cart data is persisted in MongoDB.
app.post("/api/users/:id/cart", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: "User id is invalid." });
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found." });
  const { productId, size, qty = 1 } = req.body || {};
  if (typeof productId !== "string" || !productId.trim() || typeof size !== "string" || !Number.isInteger(qty) || qty < 1 || qty > 10) {
    return res.status(400).json({ error: "A product, size, and valid quantity are required." });
  }
  const product = await Product.findOne({ productId: productId.trim() }).lean();
  if (!product) return res.status(404).json({ error: "Product not found." });
  if (!product.sizes.includes(size)) return res.status(400).json({ error: "That size is not available for this product." });
  const stock = product.stockBySize && product.stockBySize[size];
  if (Number.isInteger(stock) && stock < qty) return res.status(400).json({ error: "There is not enough stock for that size." });
  const existing = user.cart.find((item) => item.productId === product.productId && item.size === size);
  if (existing) {
    if (existing.qty + qty > 10) return res.status(400).json({ error: "You can add up to 10 of one size." });
    existing.qty += qty;
  } else {
    user.cart.push({ productId: product.productId, size, qty });
  }
  await user.save();
  res.status(201).json(user.cart);
});

app.get("/api/users/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "User id is invalid." });
  }
  const user = await User.findById(req.params.id).select("-password");
  if (!user) {
    return res.status(404).json({ error: "User not found." });
  }
  const obj = user.toObject();
  obj.id = obj._id.toString();
  res.json(obj);
});

app.put("/api/users/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "User id is invalid." });
  }
  const body = req.body || {};
  const updates = {};
  if (body.sizes !== undefined) updates.sizes = body.sizes;
  if (body.interests !== undefined) updates.interests = body.interests;
  if (body.name !== undefined) updates.name = String(body.name).trim();

  const user = await User.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  }).select("-password");

  if (!user) {
    return res.status(404).json({ error: "User not found." });
  }
  const obj = user.toObject();
  obj.id = obj._id.toString();
  res.json(obj);
});

// Profile & Management routes (orders list, account update, password change)
app.use("/api", require("./routes/profile"));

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