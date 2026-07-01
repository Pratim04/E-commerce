// utils/generateInvoice.js
// Streams a PDF invoice for an order directly to an HTTP response using pdfkit.
// Printed invoices are kept on a clean white background (not the dark site theme)
// since that's standard for anything meant to be printed/saved/emailed.

const PDFDocument = require("pdfkit");

const GOLD = "#9C7A2E"; // slightly darker than the site's #C9A84C so it reads on white
const DARK = "#1A1810";
const GREY = "#6B6550";

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

/**
 * Generates an invoice PDF for the given order and pipes it to `res`.
 * @param {object} order  Mongoose order document (plain object is fine)
 * @param {object} res    Express response object
 */
function generateInvoice(order, res) {
  const doc = new PDFDocument({ size: "A4", margin: 50 });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=invoice-${order._id.toString().slice(-8).toUpperCase()}.pdf`
  );

  doc.pipe(res);

  // ── Header ──────────────────────────────────────────────────────────
  doc
    .fillColor(GOLD)
    .fontSize(20)
    .font("Helvetica-Bold")
    .text("RETRORIWAAZ", 50, 50);

  doc
    .fillColor(GREY)
    .fontSize(9)
    .font("Helvetica")
    .text("Heritage & Boutique Ethnic Wear", 50, 74);

  doc
    .fillColor(DARK)
    .fontSize(16)
    .font("Helvetica-Bold")
    .text("INVOICE", 400, 50, { align: "right" });

  doc
    .fillColor(GREY)
    .fontSize(9)
    .font("Helvetica")
    .text(`Invoice #: ${order._id.toString().slice(-8).toUpperCase()}`, 400, 74, { align: "right" })
    .text(`Date: ${formatDate(order.createdAt)}`, 400, 88, { align: "right" });

  doc.moveTo(50, 110).lineTo(545, 110).strokeColor("#DDD6C8").stroke();

  // ── Billing / shipping info ────────────────────────────────────────
  const addr = order.shippingAddress || {};
  doc
    .fillColor(GOLD)
    .fontSize(9)
    .font("Helvetica-Bold")
    .text("BILL TO / SHIP TO", 50, 128);

  doc
    .fillColor(DARK)
    .fontSize(11)
    .font("Helvetica-Bold")
    .text(addr.fullName || "", 50, 144);

  doc
    .fillColor(GREY)
    .fontSize(9.5)
    .font("Helvetica")
    .text(
      [
        addr.addressLine1,
        addr.addressLine2,
        `${addr.city || ""}, ${addr.state || ""} - ${addr.pincode || ""}`,
        addr.phone,
        addr.email,
      ]
        .filter(Boolean)
        .join("\n"),
      50,
      160,
      { width: 260, lineGap: 2 }
    );

  doc
    .fillColor(GOLD)
    .fontSize(9)
    .font("Helvetica-Bold")
    .text("PAYMENT", 350, 128);

  doc
    .fillColor(GREY)
    .fontSize(9.5)
    .font("Helvetica")
    .text(`Method: ${order.paymentMethod === "cod" ? "Cash on Delivery" : "Razorpay (Prepaid)"}`, 350, 144)
    .text(`Status: ${(order.paymentStatus || "").toUpperCase()}`, 350, 158)
    .text(`Order Status: ${(order.orderStatus || "").toUpperCase()}`, 350, 172);

  // ── Items table ─────────────────────────────────────────────────────
  let y = 240;
  doc.rect(50, y, 495, 22).fill("#F5F0E4");
  doc
    .fillColor(DARK)
    .fontSize(9)
    .font("Helvetica-Bold")
    .text("ITEM", 60, y + 6)
    .text("SIZE", 300, y + 6)
    .text("QTY", 360, y + 6)
    .text("PRICE", 410, y + 6)
    .text("TOTAL", 480, y + 6);

  y += 22;
  const items = order.items || [];
  items.forEach((item, i) => {
    const rowHeight = 24;
    if (i % 2 === 1) {
      doc.rect(50, y, 495, rowHeight).fill("#FBF9F4");
    }
    doc
      .fillColor(DARK)
      .fontSize(9.5)
      .font("Helvetica")
      .text(item.name || "", 60, y + 7, { width: 230 })
      .text(item.size || "-", 300, y + 7)
      .text(String(item.quantity || 1), 360, y + 7)
      .text(`Rs ${(item.price || 0).toLocaleString("en-IN")}`, 410, y + 7)
      .text(`Rs ${((item.price || 0) * (item.quantity || 1)).toLocaleString("en-IN")}`, 480, y + 7);
    y += rowHeight;
  });

  doc.moveTo(50, y + 4).lineTo(545, y + 4).strokeColor("#DDD6C8").stroke();
  y += 16;

  // ── Totals ──────────────────────────────────────────────────────────
  const totalsX = 380;
  const row = (label, value, bold = false) => {
    doc
      .fillColor(bold ? DARK : GREY)
      .fontSize(bold ? 11 : 9.5)
      .font(bold ? "Helvetica-Bold" : "Helvetica")
      .text(label, totalsX, y, { width: 100 })
      .text(value, totalsX + 100, y, { width: 65, align: "right" });
    y += bold ? 20 : 16;
  };

  row("Subtotal", `Rs ${(order.subtotal || 0).toLocaleString("en-IN")}`);
  row("Delivery", order.deliveryCharge ? `Rs ${order.deliveryCharge.toLocaleString("en-IN")}` : "FREE");
  if (order.discount > 0) row("Discount", `- Rs ${order.discount.toLocaleString("en-IN")}`);
  doc.moveTo(totalsX, y).lineTo(545, y).strokeColor("#DDD6C8").stroke();
  y += 8;
  row("Total Paid", `Rs ${(order.total || 0).toLocaleString("en-IN")}`, true);

  // ── Footer ──────────────────────────────────────────────────────────
  doc
    .fillColor(GREY)
    .fontSize(8.5)
    .font("Helvetica")
    .text(
      "This is a system-generated invoice for your Retroriwaaz order. For questions, contact us at " +
        (process.env.EMAIL_USER || "support@retroriwaaz.com") + ".",
      50,
      750,
      { width: 495, align: "center" }
    );

  doc.end();
}

module.exports = generateInvoice;