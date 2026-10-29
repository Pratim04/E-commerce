// utils/returnEmailTemplates.js
// HTML templates for return/exchange-related emails — same dark/gold brand
// look as utils/orderEmailTemplates.js.

const shell = (title, bodyHtml) => `
  <div style="font-family:sans-serif;max-width:520px;margin:0 auto;background:#181713;color:#F0EBE0;padding:32px;border-radius:8px;">
    <p style="color:#C9A84C;font-size:11px;letter-spacing:0.3em;text-transform:uppercase;font-family:monospace;margin:0 0 8px;">Retroriwaaz</p>
    <h2 style="margin:0 0 6px;">${title}</h2>
    ${bodyHtml}
    <p style="color:#6B6550;font-size:11px;margin:24px 0 0;">
      Questions? Just reply to this email and we'll help out.
    </p>
  </div>
`;

const shortId = (id) => id.toString().slice(-8).toUpperCase();

// ── Sent the moment a return/exchange request is submitted. ────────────────
const returnRequestedEmail = (ret, order) => shell(
  `${ret.type === "exchange" ? "Exchange" : "Return"} Request Received`,
  `
    <p style="color:#9A9070;font-size:14px;margin:0 0 20px;">
      We've received your ${ret.type} request for Order #${shortId(order._id)}.
      We'll review it and get back to you shortly.
    </p>
    <p style="font-size:12px;color:#6B6550;font-family:monospace;margin:0;">
      ${ret.items.length} item${ret.items.length > 1 ? "s" : ""} · Request #${shortId(ret._id)}
    </p>
  `
);

// ── Sent when admin approves or rejects the request. ────────────────────────
const returnStatusEmail = (ret, order) => {
  const isApproved = ret.status === "approved";
  const isRejected = ret.status === "rejected";
  const title = isApproved
    ? `${ret.type === "exchange" ? "Exchange" : "Return"} Approved`
    : `${ret.type === "exchange" ? "Exchange" : "Return"} Request Declined`;

  return shell(
    title,
    `
      <p style="color:#9A9070;font-size:14px;margin:0 0 16px;">
        ${isApproved
          ? "Your request has been approved. Please keep the item(s) ready for pickup — we'll be in touch with pickup details."
          : "We're sorry, but we're unable to process this request."}
      </p>
      ${isRejected && ret.rejectionReason ? `<p style="font-size:13px;color:#F0EBE0;margin:0 0 16px;">Reason: ${ret.rejectionReason}</p>` : ""}
      <p style="font-size:12px;color:#6B6550;font-family:monospace;margin:0;">
        Order #${shortId(order._id)} · Request #${shortId(ret._id)}
      </p>
    `
  );
};

// ── Sent once the refund/wallet credit has actually been released. ─────────
const refundProcessedEmail = (ret, order) => shell(
  ret.refundMethod === "wallet" ? "Wallet Credited" : "Refund Processed",
  `
    <p style="color:#9A9070;font-size:14px;margin:0 0 16px;">
      ${ret.refundMethod === "wallet"
        ? `₹${ret.refundAmount.toLocaleString()} has been added to your Retroriwaaz wallet. You can use it on your next order.`
        : ret.refundMethod === "razorpay_auto"
          ? `RetroRiwaaz has processed your refund of ₹${ret.refundAmount.toLocaleString()} via Razorpay. As per Razorpay's policy, it will reflect in your bank account within 5–10 business days.`
          : `₹${ret.refundAmount.toLocaleString()} has been sent to the UPI ID you provided.`}
    </p>
    <p style="font-size:12px;color:#6B6550;font-family:monospace;margin:0;">
      Order #${shortId(order._id)} · Request #${shortId(ret._id)}
    </p>
  `
);

// ── Sent once an exchange's replacement order is created and ready. ────────
const exchangeShippedEmail = (ret, order, exchangeOrder) => shell(
  "Your Exchange Is On Its Way",
  `
    <p style="color:#9A9070;font-size:14px;margin:0 0 16px;">
      We've received your returned item and created a new order for your replacement size.
      It'll ship out shortly.
    </p>
    <p style="font-size:12px;color:#6B6550;font-family:monospace;margin:0;">
      Original Order #${shortId(order._id)} · New Order #${shortId(exchangeOrder._id)}
    </p>
  `
);

// ── Sent to the admin (ADMIN_EMAIL) for new orders, cancellations and
// return/exchange requests. Used by utils/notifyAdmin.js. ────────────────────
const adminNotificationEmail = (title, message, ctaLabel, ctaUrl) => shell(
  title,
  `
    <p style="color:#9A9070;font-size:14px;margin:0 0 20px;">
      ${message}
    </p>
    ${ctaUrl ? `
    <a href="${ctaUrl}" style="display:inline-block;background:#C9A84C;color:#181713;text-decoration:none;font-size:12px;font-weight:bold;padding:10px 18px;border-radius:4px;">
      ${ctaLabel || "View in Admin Panel"}
    </a>` : ""}
  `
);

module.exports = {
  adminNotificationEmail,
  returnRequestedEmail,
  returnStatusEmail,
  refundProcessedEmail,
  exchangeShippedEmail,
};