const mongoose = require("mongoose");
require("dotenv").config();

const Product = require("./models/Product");
const products = require("./data");

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing. Add it to backend/.env before seeding.");
  }

  await mongoose.connect(process.env.MONGO_URI);
  const operations = products.map((product) => ({
    updateOne: {
      filter: { productId: product.productId },
      update: { $set: product },
      upsert: true
    }
  }));
  const result = await Product.bulkWrite(operations);
  console.log(`Seed complete: ${products.length} products available (${result.upsertedCount} inserted, ${result.modifiedCount} updated).`);
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState) await mongoose.disconnect();
  });
