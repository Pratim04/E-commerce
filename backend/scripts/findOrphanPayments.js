// scripts/findOrphanPayments.js
//
// Lists payments that Razorpay CAPTURED (customer was charged) but that have
// no matching order in your database — i.e. customers who paid and whose order
// was lost. Read-only: it changes nothing.
//
// Usage (from backend/):   node scripts/findOrphanPayments.js [days]
// Default is the last 30 days.

const dotenv = require("dotenv");
dotenv.config();
const mongoose = require("mongoose");
const razorpay = require("../src/config/razorpay");
const Order = require("../src/models/Order");

(async () => {
  const days = Number(process.argv[2]) || 30;
  const to = Math.floor(Date.now() / 1000);
  const from = to - days * 24 * 60 * 60;

  await mongoose.connect(process.env.MONGO_URI);

  const orphans = [];
  let skip = 0;
  let total = 0;
  for (;;) {
    const page = await razorpay.payments.all({ from, to, count: 100, skip });
    const items = page.items || [];
    if (items.length === 0) break;
    total += items.length;

    for (const p of items) {
      if (p.status !== "captured") continue; // refunded/failed/created are not "customer paid & kept"
      const match = await Order.findOne({
        $or: [{ razorpayPaymentId: p.id }, { razorpayOrderId: p.order_id }],
      }).select("_id paymentStatus orderStatus");
      if (!match) orphans.push(p);
    }
    skip += items.length;
  }

  console.log(`Checked ${total} Razorpay payments from the last ${days} days.`);
  if (orphans.length === 0) {
    console.log("No captured payments without an order. 👍");
  } else {
    console.log(`\n${orphans.length} captured payment(s) with NO matching order:\n`);
    for (const p of orphans) {
      console.log(
        `- ${new Date(p.created_at * 1000).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} | ` +
          `₹${p.amount / 100} | payment ${p.id} | razorpay order ${p.order_id} | ${p.email || "-"} | ${p.contact || "-"}`
      );
    }
    console.log("\nFor each: create the order manually in the admin panel, or refund it in the Razorpay dashboard.");
  }
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
