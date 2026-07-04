const Order   = require("../models/Order");
const Coupon  = require("../models/Coupon");
const CouponClaim = require("../models/CouponClaim");
const crypto  = require("crypto");
const sendEmail = require("../utils/sendEmail");
const { orderConfirmationEmail, shippedEmail } = require("../utils/orderEmailTemplates");
const generateInvoice = require("../utils/generateInvoice");

// ── Helper: generate short order number ──────────────────────────────────────
const generateOrderNumber = () => {
  return "RR" + Date.now().toString().slice(-8).toUpperCase();
};

// ── Helper: record that a coupon was actually used on a confirmed order.
// Increments the coupon's global usedCount (enforces admin's usageLimit) and,
// if this user/email previously claimed it (e.g. via the welcome popup),
// marks that claim as used (enforces perUserLimit). Safe no-op if no coupon
// code was applied to the order. ─────────────────────────────────────────────
const applyCouponUsage = async (couponCode, userId, userEmail) => {
  if (!couponCode) return;
  try {
    const coupon = await Coupon.findOneAndUpdate(
      { code: couponCode.trim().toUpperCase() },
      { $inc: { usedCount: 1 } },
      { new: true }
    );
    if (!coupon) return;

    await CouponClaim.findOneAndUpdate(
      {
        coupon: coupon._id,
        used: false,
        $or: [{ user: userId }, { email: (userEmail || "").toLowerCase() }],
      },
      { used: true }
    );
  } catch (error) {
    console.error("Failed to apply coupon usage:", error);
  }
};

// ── PLACE ORDER ───────────────────────────────────────────────────────────────
// POST /api/orders
const placeOrder = async (req, res) => {
  try {
    const {
      items, shippingAddress, paymentMethod,
      subtotal, deliveryCharge, discount, total, couponCode,
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "No items in order." });
    }

    // Create order in DB
    const order = await Order.create({
      user:           req.user._id,
      items,
      shippingAddress,
      paymentMethod,
      paymentStatus:  paymentMethod === "cod" ? "pending" : "pending",
      orderStatus:    "placed",
      subtotal,
      deliveryCharge,
      discount,
      couponCode:     couponCode || "",
      total,
    });

    // If Razorpay — create Razorpay order
    if (paymentMethod === "razorpay") {
      try {
        const Razorpay = require("razorpay");
        const razorpay = new Razorpay({
          key_id:     process.env.RAZORPAY_KEY_ID,
          key_secret: process.env.RAZORPAY_KEY_SECRET,
        });

        const razorpayOrder = await razorpay.orders.create({
          amount:   Math.round(total * 100), // paise
          currency: "INR",
          receipt:  order._id.toString(),
        });

        order.razorpayOrderId = razorpayOrder.id;
        await order.save();

        return res.status(201).json({
          message:        "Order created. Complete payment.",
          orderId:        order._id,
          razorpayOrderId: razorpayOrder.id,
        });
      } catch (err) {
          console.error("Razorpay error:", err.message);
          return res.status(500).json({
          message: "Payment gateway error. Please try again.",
        }
      );
    }
  }

    // COD — order placed directly
    await applyCouponUsage(order.couponCode, order.user, order.shippingAddress?.email);

    sendEmail(
      order.shippingAddress.email,
      "Your Retroriwaaz order is confirmed",
      orderConfirmationEmail(order)
    );

    res.status(201).json({
      message: "Order placed successfully!",
      orderId: order._id,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// ── VERIFY RAZORPAY PAYMENT ────────────────────────────────────────────────────
// POST /api/orders/verify-payment
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    // Verify signature
    const body      = razorpay_order_id + "|" + razorpay_payment_id;
    const expected  = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expected !== razorpay_signature) {
      return res.status(400).json({ message: "Payment verification failed." });
    }

    // Update order
    const order = await Order.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      {
        paymentStatus:     "paid",
        orderStatus:       "confirmed",
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
      },
      { new: true }
    );

    if (!order) return res.status(404).json({ message: "Order not found." });

    await applyCouponUsage(order.couponCode, order.user, order.shippingAddress?.email);

    sendEmail(
      order.shippingAddress.email,
      "Your Retroriwaaz order is confirmed",
      orderConfirmationEmail(order)
    );

    res.json({ message: "Payment verified. Order confirmed!", order });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// ── GET MY ORDERS ─────────────────────────────────────────────────────────────
// GET /api/orders/my
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// ── GET SINGLE ORDER ──────────────────────────────────────────────────────────
// GET /api/orders/:id
const getOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ message: "Order not found." });
    res.json({ order });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// ── CANCEL ORDER ──────────────────────────────────────────────────────────────
// PUT /api/orders/:id/cancel
const cancelOrder = async (req, res) => {
  try {
    const { reason } = req.body;
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ message: "Order not found." });

    if (!["placed", "confirmed"].includes(order.orderStatus)) {
      return res.status(400).json({ message: "Order cannot be cancelled at this stage." });
    }

    order.orderStatus = "cancelled";
    order.cancelReason = reason || "";
    await order.save();

    res.json({ message: "Order cancelled successfully.", order });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};
// ── ADMIN: GET ALL ORDERS ──────────────────────────────────────────────────────
// GET /api/orders/admin/all
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// ── ADMIN: UPDATE ORDER STATUS ─────────────────────────────────────────────────
// PUT /api/orders/admin/:id/status
const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus, courierPartner, awbNumber, trackingLink } = req.body;

    const update = { orderStatus };
    if (courierPartner !== undefined) update.courierPartner = courierPartner;
    if (awbNumber !== undefined)      update.awbNumber = awbNumber;
    if (trackingLink !== undefined)   update.trackingLink = trackingLink;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true }
    );
    if (!order) return res.status(404).json({ message: "Order not found." });

    // Notify the customer when the order ships
    if (orderStatus === "shipped") {
      sendEmail(
        order.shippingAddress.email,
        "Your Retroriwaaz order has shipped",
        shippedEmail(order)
      );
    }

    res.json({ message: "Order status updated.", order });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// ── DOWNLOAD INVOICE ─────────────────────────────────────────────────────────
// GET /api/orders/:id/invoice
// Customer can download their own order's invoice; admin can download any.
const downloadInvoice = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found." });

    const isOwner = order.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not authorized to view this invoice." });
    }

    generateInvoice(order, res);
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

module.exports = {
  placeOrder,
  verifyPayment,
  getMyOrders,
  getOrder,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
  downloadInvoice,
};