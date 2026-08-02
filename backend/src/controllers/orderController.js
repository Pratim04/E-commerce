const Order   = require("../models/Order");
const Product = require("../models/Product");
const Coupon  = require("../models/Coupon");
const CouponClaim = require("../models/CouponClaim");
const crypto  = require("crypto");
const sendEmail = require("../utils/sendEmail");
const { orderConfirmationEmail, shippedEmail } = require("../utils/orderEmailTemplates");
const generateInvoice = require("../utils/generateInvoice");
const { isExpired, isUsageExhausted, computeDiscount } = require("../utils/couponHelpers");
const razorpay = require("../config/razorpay"); // FIX: shared, validated Razorpay
                                                  // instance instead of creating a
                                                  // new one inline on every order —
                                                  // logs mode + fails loudly at boot
                                                  // if keys are missing/misconfigured.

// ── Delivery rule — must match frontend CartWishlistContext so previews
// shown at checkout match what the server actually charges. ─────────────────
const FREE_DELIVERY_THRESHOLD = 999;
const DELIVERY_FEE = 99;
const computeDeliveryCharge = (subtotal) =>
  subtotal === 0 ? 0 : subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;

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

// ── Helper: atomically reserve stock for every item in the order.
// Each decrement is a single conditional update (stock >= quantity), so two
// simultaneous requests can't both succeed for the last unit. If any item in
// the list fails (not found / insufficient stock), everything already
// decremented in this call is rolled back and an error is thrown describing
// which product ran out. ─────────────────────────────────────────────────────
const reserveStock = async (items) => {
  const reserved = []; // { productId, quantity } already decremented, for rollback
  try {
    for (const item of items) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.quantity } },
        [
          { $set: { stock: { $subtract: ["$stock", item.quantity] } } },
          { $set: { inStock: { $gt: ["$stock", 0] } } },
        ],
        { new: true, updatePipeline: true }
      );

      if (!updated) {
        const err = new Error(`"${item.name}" is out of stock or doesn't have enough quantity available.`);
        err.isStockError = true;
        throw err;
      }

      reserved.push({ productId: item.product, quantity: item.quantity });
    }
    return reserved;
  } catch (error) {
    // Roll back whatever was already decremented before the failure.
    for (const r of reserved) {
      await Product.findByIdAndUpdate(r.productId, [
        { $set: { stock: { $add: ["$stock", r.quantity] } } },
        { $set: { inStock: { $gt: ["$stock", 0] } } },
      ], { updatePipeline: true }).catch(() => {});
    }
    throw error;
  }
};

// ── Helper: restore stock for an order's items (used on cancellation). ──────
const releaseStock = async (items) => {
  for (const item of items) {
    await Product.findByIdAndUpdate(item.product, [
      { $set: { stock: { $add: ["$stock", item.quantity] } } },
      { $set: { inStock: { $gt: ["$stock", 0] } } },
    ], { updatePipeline: true }).catch(() => {});
  }
};


// POST /api/orders
const placeOrder = async (req, res) => {
  try {
    const {
      items: rawItems, shippingAddress, paymentMethod, couponCode,
    } = req.body;

    if (!rawItems || rawItems.length === 0) {
      return res.status(400).json({ message: "No items in order." });
    }

    // ── Rebuild every item from the database. We never trust price, name,
    // or image sent by the client — only product id, quantity, and size. ────
    const items = [];
    for (const raw of rawItems) {
      const productId = raw.product || raw._id || raw.id;
      const quantity = Number(raw.quantity) || 0;

      if (!productId || quantity <= 0) {
        return res.status(400).json({ message: "Invalid item in cart." });
      }

      const product = await Product.findById(productId);
      if (!product) {
        return res.status(400).json({ message: "One of the items in your cart is no longer available." });
      }
      if (!product.inStock || product.stock < quantity) {
        return res.status(400).json({
          message: `"${product.name}" only has ${product.stock} left in stock.`,
        });
      }

      items.push({
        product:  product._id,
        name:     product.name,
        image:    product.images?.[0] || "",
        price:    product.price, // authoritative price, ignores client-sent price
        quantity,
        size:     raw.size || "",
      });
    }

    // ── Recompute subtotal / delivery / discount / total server-side ────────
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const deliveryCharge = computeDeliveryCharge(subtotal);

    let discount = 0;
    let normalizedCouponCode = "";
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.trim().toUpperCase() });
      if (!coupon) return res.status(400).json({ message: "Invalid coupon code." });
      if (!coupon.isActive) return res.status(400).json({ message: "This coupon is no longer active." });
      if (isExpired(coupon)) return res.status(400).json({ message: "This coupon has expired." });
      if (isUsageExhausted(coupon)) return res.status(400).json({ message: "This coupon has reached its usage limit." });
      if (subtotal < coupon.minOrderValue) {
        return res.status(400).json({
          message: `Add items worth ₹${coupon.minOrderValue - subtotal} more to use this coupon.`,
        });
      }
      if (req.user && coupon.perUserLimit > 0) {
        const claimCount = await CouponClaim.countDocuments({
          user: req.user._id,
          coupon: coupon._id,
          used: true,
        });
        if (claimCount >= coupon.perUserLimit) {
          return res.status(400).json({ message: "You've already used this coupon." });
        }
      }

      discount = computeDiscount(coupon, subtotal);
      normalizedCouponCode = coupon.code;
    }

    const total = Math.max(0, subtotal + deliveryCharge - discount);

    // ── Reserve stock atomically before creating the order. ─────────────────
    let reserved;
    try {
      reserved = await reserveStock(items);
    } catch (error) {
      if (error.isStockError) {
        return res.status(400).json({ message: error.message });
      }
      throw error;
    }

    // Create order in DB
    let order;
    try {
      order = await Order.create({
        user:           req.user._id,
        orderNumber:    generateOrderNumber(), // FIX: was never being generated/passed,
                                                // which throws a Mongoose ValidationError
                                                // if the Order schema requires it —
                                                // that's what was causing this 500.
        items,
        shippingAddress,
        paymentMethod,
        paymentStatus:  "pending",
        orderStatus:    "placed",
        subtotal,
        deliveryCharge,
        discount,
        couponCode:     normalizedCouponCode,
        total,
      });
    } catch (error) {
      // Order creation failed after stock was reserved — give it back.
      await releaseStock(reserved.map((r) => ({ product: r.productId, quantity: r.quantity })));
      throw error;
    }

    // If Razorpay — create Razorpay order
    if (paymentMethod === "razorpay") {
      try {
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
        // FIX: log the full error object, not just err.message.
        // Razorpay's SDK puts the actual reason in err.error.description
        // and err.statusCode — err.message alone is often just "Unauthorized"
        // whether the problem is a wrong secret, a live/test key mismatch,
        // or something else entirely. This makes the real cause visible in
        // Render logs on the very next failed attempt.
        console.error("Razorpay error:", JSON.stringify(err, Object.getOwnPropertyNames(err), 2));
        // Razorpay order creation failed immediately — this order will never
        // be paid, so give the stock back and mark it cancelled rather than
        // leaving a phantom "placed" order holding inventory forever.
        await releaseStock(items);
        order.orderStatus = "cancelled";
        order.cancelReason = "Payment gateway error during order creation.";
        await order.save().catch(() => {});
        return res.status(500).json({
          message: "Payment gateway error. Please try again.",
        });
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
    console.error("placeOrder failed:", error); // FIX: log full error server-side
                                                  // so future 500s show up in Render
                                                  // logs immediately, not just in the
                                                  // JSON response.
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
    console.error("verifyPayment failed:", error);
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

    await releaseStock(order.items);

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

    const existing = await Order.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Order not found." });

    // Only restock if this transition is *newly* cancelling the order —
    // avoids double-crediting stock if it was already cancelled before.
    const isNewlyCancelled = orderStatus === "cancelled" && existing.orderStatus !== "cancelled";

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true }
    );
    if (!order) return res.status(404).json({ message: "Order not found." });

    if (isNewlyCancelled) {
      await releaseStock(order.items);
    }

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
    console.error("updateOrderStatus failed:", error);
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