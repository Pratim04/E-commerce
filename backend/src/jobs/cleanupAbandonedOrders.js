// jobs/cleanupAbandonedOrders.js
//
// Backstop for the "customer never actually paid" problem. The frontend
// already calls PUT /orders/:id/cancel-pending the moment someone closes the
// Razorpay popup (see CheckoutPage.jsx's `ondismiss` handler) — but that only
// fires if the popup is closed normally. If the customer just closes the
// browser tab, loses their connection, or their phone dies mid-checkout,
// that handler never runs, and the order would otherwise sit forever as
// "placed" / paymentStatus "pending", showing up in the admin panel as a
// real order that was never actually paid for.
//
// This job runs on a schedule and sweeps up any such order older than
// ABANDONED_ORDER_MINUTES, giving back its stock/wallet amount and deleting
// it — same cleanup as the manual dismiss path, via the same shared helper.
// Before deleting anything it checks Razorpay for a captured payment, so a
// customer who paid but never got their browser callback is never lost.
//
// Note (Render free tier): this only runs while the service is awake. If the
// app has spun down from inactivity, the schedule pauses with it and simply
// catches up on the next request that wakes it back up — fine for this,
// since cleaning up abandoned checkouts isn't time-critical.

const cron = require("node-cron");
const Order = require("../models/Order");
const { resolveUnpaidOrder } = require("../controllers/orderController");

const ABANDONED_ORDER_MINUTES = 10;

const sweepAbandonedOrders = async () => {
  const cutoff = new Date(Date.now() - ABANDONED_ORDER_MINUTES * 60 * 1000);

  const staleOrders = await Order.find({
    paymentMethod: "razorpay",
    paymentStatus: "pending",
    orderStatus: "placed",
    createdAt: { $lt: cutoff },
  });

  for (const order of staleOrders) {
    try {
      // Asks Razorpay first: a paid order gets confirmed (not deleted), one
      // with a payment still in progress (or if Razorpay can't be reached) is
      // kept for the next sweep, and only a truly unpaid one is removed.
      const outcome = await resolveUnpaidOrder(order);
      console.log(`[cleanupAbandonedOrders] Order ${order._id}: ${outcome}`);
    } catch (error) {
      // Don't let one bad order stop the rest of the sweep.
      console.error(`[cleanupAbandonedOrders] Failed to clean up order ${order._id}:`, error);
    }
  }
};

// Runs every 10 minutes.
const startAbandonedOrderCleanup = () => {
  // Also sweep at boot. A hosted service may sleep between cron ticks, so
  // waiting another ten minutes after it wakes unnecessarily locks stock.
  sweepAbandonedOrders().catch((error) => {
    console.error("[cleanupAbandonedOrders] Initial sweep failed:", error);
  });
  cron.schedule("*/10 * * * *", () => {
    sweepAbandonedOrders().catch((error) => {
      console.error("[cleanupAbandonedOrders] Sweep failed:", error);
    });
  });
  console.log("[cleanupAbandonedOrders] Scheduled — sweeping every 10 minutes.");
};

module.exports = { startAbandonedOrderCleanup, sweepAbandonedOrders };
