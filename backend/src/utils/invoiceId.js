// utils/invoiceId.js
// Invoice ID format:  NCPO2026A001
//   NC / CC  -> NC = Non-customized (Chic & Casuals), CC = Customized (Retroriwaaz Originals)
//   PO / PC  -> PO = payment online (Razorpay), PC = payment offline (COD)
//   YYYY     -> order year (IST)
//   A001     -> running serial: A001..A999, B001..B999, ... Z999, then AA001...
// The serial is ONE global counter (never resets per year/category) and is
// incremented atomically in MongoDB, so two simultaneous orders never clash.

const Counter = require("../models/Counter");
const Product = require("../models/Product");

// 1 -> A001, 999 -> A999, 1000 -> B001, 25974 -> Z999, 25975 -> AA001
function serialToCode(n) {
  const block = Math.floor((n - 1) / 999); // 0 = A, 1 = B, ...
  const num = ((n - 1) % 999) + 1; // 1..999

  let b = block + 1;
  let letters = "";
  while (b > 0) {
    b--;
    letters = String.fromCharCode(65 + (b % 26)) + letters;
    b = Math.floor(b / 26);
  }
  return letters + String(num).padStart(3, "0");
}

// Year (YYYY) in IST, so an order placed just after midnight on 1 Jan IST gets the right year on a UTC server
function getYearStamp(date = new Date()) {
  return new Date(date).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata", year: "numeric" }); // 2026
}

// CC if any item in the order is a Customized product, otherwise NC
async function getCategoryCode(items = []) {
  const ids = items.map((i) => i.product).filter(Boolean);
  if (ids.length === 0) return "NC";
  const customized = await Product.exists({ _id: { $in: ids }, type: "Customized" });
  return customized ? "CC" : "NC";
}

async function generateInvoiceId({ items, paymentMethod, date }) {
  const cat = await getCategoryCode(items);
  const pay = paymentMethod === "cod" ? "PC" : "PO";

  const counter = await Counter.findOneAndUpdate(
    { _id: "invoice" },
    { $inc: { seq: 1 } },
    { returnDocument: "after", upsert: true }
  );

  return `${cat}${pay}${getYearStamp(date)}${serialToCode(counter.seq)}`;
}

// For orders that were placed before this feature existed: give them an invoice
// ID the first time it's needed and save it, so the same ID is used from then on.
async function ensureInvoiceId(order) {
  if (order.invoiceId) return order.invoiceId;

  const Order = require("../models/Order"); // required lazily to avoid a circular import
  const invoiceId = await generateInvoiceId({
    items: order.items,
    paymentMethod: order.paymentMethod,
    date: order.createdAt,
  });

  // Only write if still empty (protects against two simultaneous downloads)
  await Order.updateOne(
    { _id: order._id, $or: [{ invoiceId: { $exists: false } }, { invoiceId: null }, { invoiceId: "" }] },
    { $set: { invoiceId } },
    { timestamps: false }
  );
  const fresh = await Order.findById(order._id).select("invoiceId");
  order.invoiceId = fresh.invoiceId;
  return order.invoiceId;
}

module.exports = { generateInvoiceId, ensureInvoiceId, serialToCode, getYearStamp };