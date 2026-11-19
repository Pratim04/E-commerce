const mongoose = require("mongoose");
const { generateInvoiceId } = require("../utils/invoiceId");

const orderItemSchema = new mongoose.Schema({
  product:  { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
  name:     { type: String, required: true },
  image:    { type: String, default: "" },
  price:    { type: Number, required: true },
  quantity: { type: Number, required: true },
  size:     { type: String, default: "" },
});

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [orderItemSchema],

    // Human-readable invoice number, e.g. NCPO20261029A001 (see utils/invoiceId.js).
    // Generated automatically for every new order (storefront, admin, exchange).
    invoiceId: { type: String, unique: true, sparse: true, trim: true },

    shippingAddress: {
      fullName:     { type: String, required: true },
      phone:        { type: String, required: true },
      email:        { type: String, required: true },
      addressLine1: { type: String, required: true },
      addressLine2: { type: String, default: "" },
      city:         { type: String, required: true },
      state:        { type: String, required: true },
      pincode:      { type: String, required: true },
      country:      { type: String, default: "India" },
      notes:        { type: String, default: "" },
    },
    paymentMethod: {
      type: String,
      enum: ["razorpay", "cod"],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    orderStatus: {
      type: String,
      enum: ["placed", "confirmed", "processing", "shipped", "delivered", "cancelled"],
      default: "placed",
    },
    // Set the moment orderStatus first transitions to "delivered". Drives the
    // 2-day return/exchange eligibility window — kept separate from
    // updatedAt since that field also changes on unrelated updates
    // (tracking info, activeReturn toggling, etc).
    deliveredAt: { type: Date, default: null },

    cancelReason: { type: String, default: "" },
    // Who actually cancelled it — lets the admin panel distinguish a
    // customer-initiated cancellation from one the admin made themselves.
    // "system" covers automatic cleanup (e.g. unpaid Razorpay orders).
    cancelledBy: { type: String, enum: ["customer", "admin", "system"], default: undefined },

    // Shipping / tracking (filled in manually for now — becomes automatic once
    // a courier API like Ekart is integrated)
    courierPartner: { type: String, default: "" },
    awbNumber:      { type: String, default: "" },
    trackingLink:   { type: String, default: "" },

    subtotal:       { type: Number, required: true },
    deliveryCharge: { type: Number, default: 0 },
    discount:       { type: Number, default: 0 },
    couponCode:     { type: String, default: "" },
    // A limited coupon is reserved when checkout begins and released only if
    // that checkout is abandoned before becoming an order.
    couponUsageReserved: { type: Boolean, default: false },
    walletAmountUsed: { type: Number, default: 0 }, // store-wallet credit applied at checkout

    // ── Payment-method-based adjustments ────────────────────────────────────
    // Online payment (Razorpay) gets a small flat discount to nudge people
    // away from COD; COD instead carries a flat handling fee. Only one of
    // the two is ever non-zero on a given order, decided by paymentMethod.
    onlinePaymentDiscount: { type: Number, default: 0 },
    codHandlingFee:        { type: Number, default: 0 },

    total:          { type: Number, required: true },

    // A client-generated key makes checkout retries safe.  The same attempt
    // must always return the same order instead of reserving stock twice.
    checkoutRequestId: { type: String, unique: true, sparse: true, trim: true },

    // Razorpay fields
    razorpayOrderId:   { type: String, default: "" },
    razorpayPaymentId: { type: String, default: "" },
    razorpaySignature: { type: String, default: "" },
    razorpayRefundId:  { type: String, default: "" },
    refundStatus: {
      type: String,
      enum: ["", "processing", "initiated", "failed"],
      default: "",
    },

    // ── Return / Exchange linkage ──────────────────────────────────────────
    // Points at the active Return/Exchange request against this order, if
    // any. Prevents a customer from filing two requests for the same order
    // at once. Cleared (set back to null) if a request is rejected/cancelled.
    activeReturn: { type: mongoose.Schema.Types.ObjectId, ref: "Return", default: null },

    // Set on the *new* order created automatically once an exchange's
    // original item is received back in the warehouse. Lets the admin (and
    // customer) trace an exchange order back to the return request and the
    // original order it replaced.
    isExchangeOrder: { type: Boolean, default: false },
    parentReturn:    { type: mongoose.Schema.Types.ObjectId, ref: "Return", default: null },
    parentOrder:      { type: mongoose.Schema.Types.ObjectId, ref: "Order", default: null },

    // Set when this order was created directly by an admin (manual/phone
    // orders), rather than by the customer through the storefront.
    placedByAdmin: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Assign the invoice ID once, when an order is first SAVED as a real order.
// Runs on "save" (after validation passes) so a failed validation never burns
// a serial number. Online (Razorpay) orders are created as "pending" before
// the customer has paid, so they get NO invoice ID here — it is assigned the
// moment payment is confirmed (see confirmRazorpayOrder in orderController).
// That way abandoned checkouts never use up a number in the sequence.
orderSchema.pre("save", async function () {
  if (!this.isNew || this.invoiceId) return;
  const isRealOrderNow = this.paymentMethod === "cod" || this.paymentStatus === "paid";
  if (!isRealOrderNow) return;
  this.invoiceId = await generateInvoiceId({
    items: this.items,
    paymentMethod: this.paymentMethod,
  });
});

module.exports = mongoose.model("Order", orderSchema);
