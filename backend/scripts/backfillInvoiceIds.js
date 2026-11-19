// scripts/backfillInvoiceIds.js
//
// Older confirmed orders that never got an invoice ID would otherwise get one
// the first time someone downloads the invoice — which hands out serial numbers
// in "download order" instead of "order date" order. This gives them all their
// IDs now, oldest first, so the sequence is tidy from here on.
// It never changes an ID that already exists.
//
// Usage (from backend/):
//   node scripts/backfillInvoiceIds.js            # dry run: only lists them
//   node scripts/backfillInvoiceIds.js --apply    # actually assigns IDs

const dotenv = require("dotenv");
dotenv.config();
const mongoose = require("mongoose");
const Order = require("../src/models/Order");
const { ensureInvoiceId } = require("../src/utils/invoiceId");

(async () => {
  const apply = process.argv.includes("--apply");
  await mongoose.connect(process.env.MONGO_URI);

  const orders = await Order.find({
    $or: [{ invoiceId: { $exists: false } }, { invoiceId: null }, { invoiceId: "" }],
    orderStatus: { $in: ["confirmed", "processing", "shipped", "delivered"] },
  }).sort({ createdAt: 1 });

  console.log(`${orders.length} confirmed order(s) without an invoice ID.`);
  for (const o of orders) {
    if (apply) {
      const id = await ensureInvoiceId(o);
      console.log(`  ${o._id} (${o.createdAt.toISOString()}) -> ${id}`);
    } else {
      console.log(`  ${o._id} (${o.createdAt.toISOString()})`);
    }
  }
  if (!apply && orders.length) console.log("\nDry run only. Re-run with --apply to assign IDs.");
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
