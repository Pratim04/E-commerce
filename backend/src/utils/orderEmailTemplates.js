// utils/orderEmailTemplates.js
// HTML templates for order-related emails, matching the Retroriwaaz brand
// (dark background, gold/red accents — same look as the OTP email).

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

// ── ORDER CONFIRMATION ──────────────────────────────────────────────────────
// Sent right after an order is placed (COD) or payment is verified (Razorpay).
const orderConfirmationEmail = (order) => {
  const itemsHtml = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #2A2820;">
          <p style="margin:0;color:#F0EBE0;font-size:14px;">${item.name}</p>
          <p style="margin:2px 0 0;color:#6B6550;font-size:12px;font-family:monospace;">
            ${item.size ? `Size ${item.size} · ` : ""}Qty ${item.quantity}
          </p>
        </td>
        <td style="padding:10px 0;border-bottom:1px solid #2A2820;text-align:right;color:#C9A84C;font-size:14px;">
          ₹${(item.price * item.quantity).toLocaleString()}
        </td>
      </tr>`
    )
    .join("");

  return `
    <div style="font-family:sans-serif;max-width:520px;margin:0 auto;background:#181713;color:#F0EBE0;padding:32px;border-radius:8px;">
      <p style="color:#C9A84C;font-size:11px;letter-spacing:0.3em;text-transform:uppercase;font-family:monospace;margin:0 0 8px;">Retroriwaaz</p>
      <h2 style="margin:0 0 6px;">Order Confirmed</h2>
      <p style="color:#9A9070;font-size:14px;margin:0 0 24px;">
        Hi ${order.shippingAddress.fullName}, thanks for your order! Here's your summary.
      </p>

      <p style="font-size:12px;color:#6B6550;font-family:monospace;margin:0 0 4px;">
        ORDER #${order._id.toString().slice(-8).toUpperCase()} · ${formatDate(order.createdAt)}
      </p>

      <table style="width:100%;border-collapse:collapse;margin:16px 0;">
        ${itemsHtml}
      </table>

      <table style="width:100%;font-size:13px;color:#9A9070;margin-bottom:24px;">
        <tr><td>Subtotal</td><td style="text-align:right;">₹${order.subtotal.toLocaleString()}</td></tr>
        <tr><td>Delivery</td><td style="text-align:right;">₹${(order.deliveryCharge || 0).toLocaleString()}</td></tr>
        ${order.discount > 0 ? `<tr><td>Discount</td><td style="text-align:right;">-₹${order.discount.toLocaleString()}</td></tr>` : ""}
        <tr style="color:#C9A84C;font-weight:700;font-size:15px;">
          <td style="padding-top:8px;">Total</td>
          <td style="text-align:right;padding-top:8px;">₹${order.total.toLocaleString()}</td>
        </tr>
      </table>

      <p style="font-size:11px;color:#6B6550;text-transform:uppercase;letter-spacing:0.1em;font-family:monospace;margin:0 0 8px;">
        Shipping To
      </p>
      <p style="font-size:13px;color:#F0EBE0;line-height:1.6;margin:0 0 24px;">
        ${order.shippingAddress.addressLine1}${order.shippingAddress.addressLine2 ? `, ${order.shippingAddress.addressLine2}` : ""}<br/>
        ${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}<br/>
        ${order.shippingAddress.phone}
      </p>

      <p style="font-size:12px;color:#6B6550;margin:0;">
        Payment method: ${order.paymentMethod === "cod" ? "Cash on Delivery" : "Prepaid (Razorpay)"}
      </p>
      <p style="font-size:12px;color:#6B6550;margin:8px 0 0;">
        We'll email you again with tracking details once your order ships.
      </p>
    </div>
  `;
};

// ── SHIPPED / TRACKING EMAIL ────────────────────────────────────────────────
// Sent when an admin marks an order as "shipped" and provides a tracking link.
const shippedEmail = (order) => `
  <div style="font-family:sans-serif;max-width:520px;margin:0 auto;background:#181713;color:#F0EBE0;padding:32px;border-radius:8px;">
    <p style="color:#C9A84C;font-size:11px;letter-spacing:0.3em;text-transform:uppercase;font-family:monospace;margin:0 0 8px;">Retroriwaaz</p>
    <h2 style="margin:0 0 6px;">Your Order Has Shipped</h2>
    <p style="color:#9A9070;font-size:14px;margin:0 0 24px;">
      Hi ${order.shippingAddress.fullName}, your order is on its way!
    </p>

    <p style="font-size:12px;color:#6B6550;font-family:monospace;margin:0 0 20px;">
      ORDER #${order._id.toString().slice(-8).toUpperCase()}
      ${order.courierPartner ? ` · Shipped via ${order.courierPartner}` : ""}
      ${order.awbNumber ? ` · AWB ${order.awbNumber}` : ""}
    </p>

    ${
      order.trackingLink
        ? `<a href="${order.trackingLink}" style="display:inline-block;background:#C0202A;color:#fff;text-decoration:none;padding:12px 28px;border-radius:4px;font-size:14px;font-weight:700;font-family:monospace;">Track Your Order</a>`
        : `<p style="font-size:13px;color:#9A9070;">Tracking details will be shared shortly.</p>`
    }

    <p style="font-size:12px;color:#6B6550;margin:28px 0 0;">
      Delivering to: ${order.shippingAddress.addressLine1}, ${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}
    </p>
  </div>
`;

module.exports = { orderConfirmationEmail, shippedEmail };