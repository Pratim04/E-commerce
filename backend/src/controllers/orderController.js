const Order   = require("../models/Order");
const crypto  = require("crypto");

// ── Helper: generate short order number ──────────────────────────────────────
const generateOrderNumber = () => {
  return "RR" + Date.now().toString().slice(-8).toUpperCase();
};

// ── PLACE ORDER ───────────────────────────────────────────────────────────────
// POST /api/orders
const placeOrder = async (req, res) => {
  try {
    const {
      items, shippingAddress, paymentMethod,
      subtotal, deliveryCharge, discount, total,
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
        // Razorpay not configured yet — return order anyway
        console.error("Razorpay error:", err.message);
        return res.status(201).json({
          message:        "Order created. Razorpay not configured yet.",
          orderId:        order._id,
          razorpayOrderId: null,
        });
      }
    }

    // COD — order placed directly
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
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ message: "Order not found." });

    if (!["placed", "confirmed"].includes(order.orderStatus)) {
      return res.status(400).json({ message: "Order cannot be cancelled at this stage." });
    }

    order.orderStatus = "cancelled";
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
    const { orderStatus } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: "Order not found." });
    res.json({ message: "Order status updated.", order });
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
};
