// utils/notifyAdmin.js
// Single entry point for alerting the admin about a customer-initiated event
// (new order, cancellation, return/exchange request). Writes a Notification
// doc (powers the in-app bell) and emails ADMIN_EMAIL — both best-effort,
// never allowed to break the calling request if either fails.

const Notification = require("../models/Notification");
const sendEmail = require("./sendEmail");
const { adminNotificationEmail } = require("./adminEmailTemplates");

const ADMIN_PANEL_URL = process.env.ADMIN_PANEL_URL || process.env.FRONTEND_URL || "";

/**
 * @param {Object} opts
 * @param {"order_placed"|"order_cancelled"|"return_requested"|"exchange_requested"} opts.type
 * @param {string} opts.title
 * @param {string} opts.message
 * @param {string} [opts.relatedOrder]  Order _id
 * @param {string} [opts.relatedReturn] Return _id
 * @param {string} [opts.ctaPath]       e.g. "/admin/orders" or "/admin/returns"
 */
const notifyAdmin = async ({ type, title, message, relatedOrder, relatedReturn, ctaPath }) => {
  // In-app bell — always attempted, independent of whether email is configured.
  try {
    await Notification.create({
      type,
      title,
      message,
      relatedOrder: relatedOrder || null,
      relatedReturn: relatedReturn || null,
    });
  } catch (error) {
    console.error("Failed to create admin notification:", error.message);
  }

  // Email alert — silently skipped if ADMIN_EMAIL isn't configured yet.
  if (process.env.ADMIN_EMAIL) {
    try {
      const ctaUrl = ctaPath && ADMIN_PANEL_URL ? `${ADMIN_PANEL_URL.replace(/\/$/, "")}${ctaPath}` : null;
      await sendEmail(
        process.env.ADMIN_EMAIL,
        `[Retroriwaaz Admin] ${title}`,
        adminNotificationEmail(title, message, "View in Admin Panel", ctaUrl)
      );
    } catch (error) {
      // Never let a failed admin email crash the server or break order placement
      console.error("Failed to email admin notification:", error.message);
    }
  }
};

module.exports = notifyAdmin;