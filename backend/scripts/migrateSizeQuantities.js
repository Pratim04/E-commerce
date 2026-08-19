// scripts/migrateSizeQuantities.js
//
// ONE-TIME migration for the per-size stock feature. Run this once, after
// deploying the new Product schema, so existing products (which only have a
// single overall `stockQuantity`) get a `sizeQuantities` entry seeded for
// every size they're currently sold in.
//
// It does NOT try to guess a smart split across sizes — that's real
// inventory data only the admin actually knows. Instead, each existing
// size is seeded with the product's current `stockQuantity` (its full
// current total), so nothing accidentally goes out of stock the moment
// this migration runs. Go into the admin panel afterwards and correct each
// size down to its real count whenever convenient.
//
// Safe to re-run: products that already have sizeQuantities set are
// skipped untouched.
//
// Usage (from the backend/ folder):
//   node scripts/migrateSizeQuantities.js
//
// Make sure your .env (with MONGO_URI) is present in backend/, same as
// when running the server normally.

const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const Product = require("../src/models/Product");

const run = async () => {
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI not found — make sure backend/.env is present.");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB.");

  const products = await Product.find({
    $or: [
      { sizeQuantities: { $exists: false } },
      { sizeQuantities: { $size: 0 } },
    ],
  });

  console.log(`Found ${products.length} product(s) without sizeQuantities.`);

  let updated = 0;
  for (const product of products) {
    if (!product.sizes || product.sizes.length === 0) {
      console.log(`Skipping "${product.name}" — no sizes configured.`);
      continue;
    }

    const seedQty = Number(product.stockQuantity) || 0;
    product.sizeQuantities = product.sizes.map((size) => ({ size, quantity: seedQty }));
    // Keep stockQuantity consistent with the new per-size total.
    product.stockQuantity = product.sizes.length * seedQty;

    await product.save();
    updated += 1;
    console.log(`Seeded "${product.name}": ${product.sizes.join(", ")} → ${seedQty} each.`);
  }

  console.log(`Done. Updated ${updated} product(s).`);
  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
