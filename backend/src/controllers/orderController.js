const Order   = require("../models/Order");
const Product = require("../models/Product");
const User    = require("../models/User");
const Coupon  = require("../models/Coupon");
const CouponClaim = require("../models/CouponClaim");
const crypto  = require("crypto");
const sendEmail = require("../utils/sendEmail");
const { orderConfirmationEmail, shippedEmail } = require("../utils/orderEmailTemplates");
const generateInvoice = require("../utils/generateInvoice");
const { ensureInvoiceId } = require("../utils/invoiceId");
const { isExpired, isUsageExhausted, computeDiscount } = require("../utils/couponHelpers");
const { creditWallet, debitWallet } = require("../utils/walletHelpers");
const notifyAdmin = require("../utils/notifyAdmin");
const { getSizeQuantity } = require("../utils/stockHelpers");
const razorpay = require("../config/razorpay"); // FIX: shared, validated Razorpay
                                                  // instance instead of creating a
                                                  // new one inline on every order —
                                                  // logs mode + fails loudly at boot
                                                  // if keys are missing/misconfigured.

// ── Helper: generate short order number ──────────────────────────────────────
// FIX: appended a random 3-char suffix — Date.now() alone can collide if two
// orders are created in the same millisecond under concurrent load (e.g. a
// flash sale), which would violate the unique orderNumber index.
const generateOrderNumber = () => {
  const rand = Math.random().toString(36).slice(2, 5).toUpperCase();
  return "RR" + Date.now().toString().slice(-8) + rand;
};

// ── Payment-method-based adjustments ─────────────────────────────────────────
// Flat ₹30 off for paying online (Razorpay), flat ₹50 handling fee for COD.
// Kept server-side as the source of truth — never trust a client-sent
// amount for either of these, same principle as price/subtotal below.
const ONLINE_PAYMENT_DISCOUNT = 30;
const COD_HANDLING_FEE = 50;
// Delivery is currently free.  Keeping this explicit makes the displayed and
// charged amount match, and gives one server-side place to change later.
const DELIVERY_CHARGE = 0;

const validShippingAddress = (address = {}) => {
  const required = ["fullName", "email", "addressLine1", "city", "state", "country"];
  if (required.some((key) => !String(address[key] || "").trim())) return false;
  return /^\d{10}$/.test(String(address.phone || "")) && /^\d{6}$/.test(String(address.pincode || ""));
};

// ── Helper: record that a coupon was actually used on a confirmed order.
// Increments the coupon's global usedCount (enforces admin's usageLimit) and,
// if this user/email previously claimed it (e.g. via the welcome popup),
// marks that claim as used (enforces perUserLimit). Safe no-op if no coupon
// code was applied to the order. ─────────────────────────────────────────────
const reserveCouponUsage = async (couponCode) => {
  if (!couponCode) return true;
  const coupon = await Coupon.findOneAndUpdate(
    {
      code: couponCode.trim().toUpperCase(),
      $or: [{ usageLimit: 0 }, { $expr: { $lt: ["$usedCount", "$usageLimit"] } }],
    },
    { $inc: { usedCount: 1 } },
    { returnDocument: "after" }
  );
  return Boolean(coupon);
};

const releaseReservedCouponUsage = async (couponCode, reserved) => {
  if (!couponCode || !reserved) return;
  await Coupon.updateOne(
    { code: couponCode.trim().toUpperCase(), usedCount: { $gt: 0 } },
    { $inc: { usedCount: -1 } }
  ).catch((error) => console.error("Failed to release coupon reservation:", error));
};

const applyCouponUsage = async (couponCode, userId, userEmail, alreadyReserved = false) => {
  if (!couponCode) return;
  try {
    const coupon = alreadyReserved
      ? await Coupon.findOne({ code: couponCode.trim().toUpperCase() })
      : await Coupon.findOneAndUpdate(
          { code: couponCode.trim().toUpperCase(), $or: [{ usageLimit: 0 }, { $expr: { $lt: ["$usedCount", "$usageLimit"] } }] },
          { $inc: { usedCount: 1 } },
          { returnDocument: "after" }
        );
    if (!coupon) {
      console.error("Coupon usage limit was reached while confirming an order:", couponCode);
      return;
    }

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

// ── Helper: reserve stock for every item in the order.
// Availability is gated by three things: the admin-controlled `inStock`
// toggle, and — per size — the real per-size inventory count in
// `sizeQuantities`. An item whose ordered quantity exceeds what's actually
// left for THAT size is rejected, so the storefront can never sell more
// units of a given size than exist, even if other sizes of the same
// product still have plenty of stock. The `stock` number is a separate,
// display-only "N left" marketing hint and never blocks a purchase. ───────
const reserveStock = async (items) => {
  // Each item is reserved with ONE conditional update: it only matches if the
  // size still has enough units, and decrements in the same operation. Two
  // buyers racing for the last unit can no longer both succeed. If any item
  // fails, everything reserved so far is rolled back.
  const done = [];
  try {
    for (const item of items) {
      const r = await Product.updateOne(
        {
          _id: item.product,
          inStock: true,
          sizeQuantities: { $elemMatch: { size: item.size, quantity: { $gte: item.quantity } } },
        },
        {
          $inc: {
            "sizeQuantities.$.quantity": -item.quantity,
            stock: -item.quantity,
            stockQuantity: -item.quantity,
          },
        }
      );
      if (r.modifiedCount === 0) {
        const err = new Error(
          item.size
            ? `"${item.name}" (size ${item.size}) just sold out or has fewer units left than you asked for.`
            : `"${item.name}" just sold out or has fewer units left than you asked for.`
        );
        err.isStockError = true;
        throw err;
      }
      done.push(item);

      // Display-only "N left" hint never goes below 0.
      await Product.updateOne({ _id: item.product, stock: { $lt: 0 } }, { $set: { stock: 0 } });
      // Auto out-of-stock once every size is depleted (never flips back on here).
      await Product.updateOne({ _id: item.product, stockQuantity: { $lte: 0 } }, { $set: { inStock: false } });
    }
  } catch (error) {
    await releaseStock(done);
    throw error;
  }
  return done.map((i) => ({ productId: i.product, size: i.size, quantity: i.quantity }));
};

// ── Helper: restore the display-only stock count AND the real per-size
// inventory for an order's items (used on cancellation, or to roll back
// after a later failure). Also re-enables `inStock` once total stock is
// back above 0 — mirrors reserveStock's auto-depletion flip, so a
// cancelled/mistaken order actually makes the product purchasable again
// instead of just bumping a number nobody can act on. Note: if an admin
// deliberately turned a product off for a reason unrelated to stock
// (discontinued, etc.) while units still remained, a later cancellation
// affecting that product will flip it back on — there's no separate flag
// to distinguish "auto-depleted" from "manually disabled". ─────────────
const releaseStock = async (items) => {
  for (const item of items) {
    // FIX: same `updatePipeline: true` opt-in required here — this one was
    // failing silently (swallowed by .catch) so cancelled/rolled-back orders
    // never actually restored their stock count.
    await Product.updateOne(
      { _id: item.product },
      [
        {
          $set: {
            sizeQuantities: {
              $map: {
                input: "$sizeQuantities",
                as: "sq",
                in: {
                  size: "$$sq.size",
                  quantity: {
                    $cond: [
                      { $eq: ["$$sq.size", item.size] },
                      { $add: ["$$sq.quantity", item.quantity] },
                      "$$sq.quantity",
                    ],
                  },
                },
              },
            },
          },
        },
        {
          $set: {
            stock: { $add: ["$stock", item.quantity] },
            stockQuantity: {
              $reduce: {
                input: "$sizeQuantities",
                initialValue: 0,
                in: { $add: ["$$value", "$$this.quantity"] },
              },
            },
          },
        },
        {
          $set: {
            inStock: { $cond: [{ $gt: ["$stockQuantity", 0] }, true, "$inStock"] },
          },
        },
      ],
      { updatePipeline: true }
    ).catch(() => {});
  }
};


// POST /api/orders
const placeOrder = async (req, res) => {
  try {
    const {
      items: rawItems, shippingAddress, paymentMethod, couponCode, useWalletAmount, checkoutRequestId,
    } = req.body;

    if (!rawItems || rawItems.length === 0) {
      return res.status(400).json({ message: "No items in order." });
    }
    if (!validShippingAddress(shippingAddress)) {
      return res.status(400).json({ message: "Enter a complete delivery address, valid 10-digit phone number, and 6-digit pincode." });
    }
    if (!checkoutRequestId || !/^[a-zA-Z0-9_-]{16,120}$/.test(checkoutRequestId)) {
      return res.status(400).json({ message: "Invalid checkout request. Please refresh and try again." });
    }

    // A retry after a slow/lost response must continue the already-created
    // payment attempt rather than create a second order or charge.
    const previous = await Order.findOne({ user: req.user._id, checkoutRequestId });
    if (previous) {
      if (previous.orderStatus === "cancelled") {
        return res.status(409).json({ message: "This checkout attempt was cancelled. Please start again." });
      }
      return res.status(200).json({
        message: previous.paymentStatus === "paid" ? "Order already confirmed." : "Checkout already started.",
        orderId: previous._id,
        razorpayOrderId: previous.razorpayOrderId || undefined,
      });
    }

    // ── Rebuild every item from the database. We never trust price, name,
    // or image sent by the client — only product id, quantity, and size. ────
    const items = [];
    for (const raw of rawItems) {
      const productId = raw.product || raw._id || raw.id;
      const quantity = Number(raw.quantity);

      if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
        return res.status(400).json({ message: "Invalid item in cart." });
      }

      const product = await Product.findById(productId);
      if (!product) {
        return res.status(400).json({ message: "One of the items in your cart is no longer available." });
      }
      if (!product.inStock) {
        return res.status(400).json({
          message: `"${product.name}" is out of stock.`,
        });
      }
      const size = raw.size || "";
      const availableForSize = getSizeQuantity(product, size);
      if (quantity > availableForSize) {
        return res.status(400).json({
          message: size
            ? `Only ${availableForSize} of "${product.name}" (size ${size}) left in stock.`
            : `Only ${availableForSize} of "${product.name}" left in stock.`,
        });
      }

      items.push({
        product:  product._id,
        name:     product.name,
        image:    product.images?.[0] || "",
        price:    product.price, // authoritative price, ignores client-sent price
        quantity,
        size,
      });
    }

    // ── Recompute subtotal / discount / total server-side ───────────────────
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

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

    const total = Math.max(0, subtotal - discount + DELIVERY_CHARGE);

    // ── Payment-method adjustment: ₹30 off for paying online, ₹50 handling
    // fee for COD. Applied after the coupon discount, before wallet credit. ──
    let onlinePaymentDiscount = 0;
    let codHandlingFee = 0;
    if (paymentMethod === "razorpay") {
      onlinePaymentDiscount = Math.min(ONLINE_PAYMENT_DISCOUNT, total);
    } else if (paymentMethod === "cod") {
      codHandlingFee = COD_HANDLING_FEE;
    }
    const totalAfterPaymentAdjustment = Math.max(0, total - onlinePaymentDiscount + codHandlingFee);

    // ── Apply store-wallet credit, if the customer opted to use it. Clamped
    // server-side to both their actual balance and the order total — never
    // trust a client-sent amount directly. ──────────────────────────────────
    const requestedWallet = Math.max(0, Number(useWalletAmount) || 0);
    const walletAmountUsed = requestedWallet > 0
      ? Math.min(Math.floor(requestedWallet), Math.floor(req.user.walletBalance || 0), totalAfterPaymentAdjustment)
      : 0;
    const payableTotal = Math.max(0, totalAfterPaymentAdjustment - walletAmountUsed);

    // Reserve the coupon before money/order creation.  This closes the race
    // where several shoppers could all pay with the final remaining use.
    const couponUsageReserved = await reserveCouponUsage(normalizedCouponCode);
    if (!couponUsageReserved) {
      return res.status(400).json({ message: "This coupon has reached its usage limit." });
    }

    // ── Reserve stock atomically before creating the order. ─────────────────
    let reserved;
    try {
      reserved = await reserveStock(items);
    } catch (error) {
      if (error.isStockError) {
        await releaseReservedCouponUsage(normalizedCouponCode, Boolean(normalizedCouponCode));
        return res.status(400).json({ message: error.message });
      }
      await releaseReservedCouponUsage(normalizedCouponCode, Boolean(normalizedCouponCode));
      throw error;
    }

    // ── Debit the wallet now that stock is safely reserved. If this fails
    // (e.g. a race condition dropped the balance since we checked), give the
    // stock back and fail the whole order rather than under-charging. ──────
    if (walletAmountUsed > 0) {
      try {
        await debitWallet(req.user._id, walletAmountUsed, "Used at checkout", { relatedOrder: null });
      } catch (error) {
        await releaseStock(reserved.map((r) => ({ product: r.productId, size: r.size, quantity: r.quantity })));
        await releaseReservedCouponUsage(normalizedCouponCode, Boolean(normalizedCouponCode));
        if (error.isWalletError) {
          return res.status(400).json({ message: "Your wallet balance has changed. Please refresh and try again." });
        }
        throw error;
      }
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
        discount,
        couponCode:     normalizedCouponCode,
        couponUsageReserved: Boolean(normalizedCouponCode),
        checkoutRequestId,
        deliveryCharge: DELIVERY_CHARGE,
        walletAmountUsed,
        onlinePaymentDiscount,
        codHandlingFee,
        total: payableTotal,
      });
    } catch (error) {
      // Order creation failed after stock was reserved (and wallet debited) — give both back.
      await releaseStock(reserved.map((r) => ({ product: r.productId, size: r.size, quantity: r.quantity })));
      if (walletAmountUsed > 0) {
        await creditWallet(req.user._id, walletAmountUsed, "Refund — order creation failed").catch(() => {});
      }
      await releaseReservedCouponUsage(normalizedCouponCode, Boolean(normalizedCouponCode));
      // A concurrent retry may have won the unique checkout-request race.
      // Return that order after undoing this attempt's reservation.
      if (error?.code === 11000) {
        const existing = await Order.findOne({ user: req.user._id, checkoutRequestId });
        if (existing) {
          return res.status(200).json({
            message: "Checkout already started.",
            orderId: existing._id,
            razorpayOrderId: existing.razorpayOrderId || undefined,
          });
        }
      }
      throw error;
    }

    // ── Wallet covered the entire order — nothing left to pay online or on
    // delivery. Confirm immediately, same as a completed payment. ──────────
    if (payableTotal === 0) {
      order.paymentStatus = "paid";
      order.orderStatus = "confirmed";
      await order.save();
      await ensureInvoiceId(order); // fully paid now, so it gets its number now

      await applyCouponUsage(order.couponCode, order.user, order.shippingAddress?.email, order.couponUsageReserved);
      sendEmail(
        order.shippingAddress.email,
        "Your Retroriwaaz order is confirmed",
        orderConfirmationEmail(order)
      );
      notifyAdmin({
        type: "order_placed",
        title: "New order placed",
        message: `Order #${order._id.toString().slice(-8).toUpperCase()} — ₹${order.total.toLocaleString()} — paid fully via wallet.`,
        relatedOrder: order._id,
        ctaPath: "/admin/orders",
      });

      return res.status(201).json({
        message: "Order placed successfully! Paid fully with wallet balance.",
        orderId: order._id,
      });
    }

    // If Razorpay — create Razorpay order
    if (paymentMethod === "razorpay") {
      try {
        const razorpayOrder = await razorpay.orders.create({
          amount:   Math.round(payableTotal * 100), // paise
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
        // be paid, so give the stock (and any wallet amount used) back and
        // mark it cancelled rather than leaving a phantom "placed" order
        // holding inventory/wallet funds forever.
        await releaseStock(items);
        if (walletAmountUsed > 0) {
          await creditWallet(req.user._id, walletAmountUsed, "Refund — payment gateway error").catch(() => {});
        }
        await releaseReservedCouponUsage(order.couponCode, order.couponUsageReserved);
        order.orderStatus = "cancelled";
        order.cancelReason = "Payment gateway error during order creation.";
        order.cancelledBy = "system";
        await order.save().catch(() => {});
        return res.status(500).json({
          message: "Payment gateway error. Please try again.",
        });
      }
    }

    // COD — order placed directly
    await applyCouponUsage(order.couponCode, order.user, order.shippingAddress?.email, order.couponUsageReserved);

    sendEmail(
      order.shippingAddress.email,
      "Your Retroriwaaz order is confirmed",
      orderConfirmationEmail(order)
    );
    notifyAdmin({
      type: "order_placed",
      title: "New order placed",
      message: `Order #${order._id.toString().slice(-8).toUpperCase()} — ₹${order.total.toLocaleString()} — Cash on Delivery.`,
      relatedOrder: order._id,
      ctaPath: "/admin/orders",
    });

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

// ── Shared: confirm an online (Razorpay) order as paid ───────────────────────
// Used by the browser callback (verifyPayment), the Razorpay webhook, and the
// abandoned-order checks. Idempotent and race-safe: the update only matches an
// order that is not yet paid, so if two of those paths fire at once, exactly
// one of them runs the one-time side effects (invoice number, coupon usage,
// emails, admin alert). Returns { order, newlyConfirmed }.
// A payment arrived for an order that the cleanup (or popup dismiss) already
// auto-cancelled. Try to bring the order back: take the stock again, re-debit
// any wallet amount, mark it paid. If that's impossible (sold out meanwhile,
// wallet spent), refund the customer automatically and tell the admin.
const reviveSystemCancelledOrder = async (razorpayOrderId, paymentId) => {
  const stale = await Order.findOne({
    razorpayOrderId,
    orderStatus: "cancelled",
    cancelledBy: "system",
    paymentStatus: "pending",
  });
  if (!stale) return null;

  const refundAndReport = async (reason) => {
    if (paymentId) {
      await razorpay.payments
        .refund(paymentId, { speed: "normal" })
        .catch((e) => console.error("Auto-refund failed:", e.message));
    }
    await reportPaymentWithoutOrder(razorpayOrderId, paymentId, `${reason} Auto-refund attempted.`);
    return null;
  };

  const couponReserved = await reserveCouponUsage(stale.couponCode);
  if (!couponReserved) {
    return refundAndReport("Late payment, coupon limit was reached meanwhile.");
  }

  try {
    await reserveStock(stale.items);
  } catch {
    await releaseReservedCouponUsage(stale.couponCode, Boolean(stale.couponCode));
    return refundAndReport("Late payment, item sold out meanwhile.");
  }

  if (stale.walletAmountUsed > 0) {
    try {
      await debitWallet(stale.user, stale.walletAmountUsed, "Used at checkout (late payment)", { relatedOrder: stale._id });
    } catch {
      await releaseStock(stale.items);
      await releaseReservedCouponUsage(stale.couponCode, Boolean(stale.couponCode));
      return refundAndReport("Late payment, wallet balance changed.");
    }
  }

  return Order.findOneAndUpdate(
    { _id: stale._id, orderStatus: "cancelled", cancelledBy: "system" },
    {
      $set: { orderStatus: "confirmed", paymentStatus: "paid", razorpayPaymentId: paymentId || "", cancelReason: "" },
      $unset: { cancelledBy: "" },
    },
    { returnDocument: "after" }
  );
};

const confirmRazorpayOrder = async (razorpayOrderId, { paymentId, signature } = {}) => {
  const set = { paymentStatus: "paid", orderStatus: "confirmed" };
  if (paymentId)  set.razorpayPaymentId = paymentId;
  if (signature)  set.razorpaySignature = signature;

  let order = await Order.findOneAndUpdate(
    { razorpayOrderId, paymentStatus: { $ne: "paid" }, orderStatus: { $ne: "cancelled" } },
    { $set: set },
    { returnDocument: "after" }
  );

  if (!order) {
    // Maybe our own cleanup cancelled it just before the payment landed.
    order = await reviveSystemCancelledOrder(razorpayOrderId, paymentId);
    if (!order) {
      const existing = await Order.findOne({ razorpayOrderId });
      // Protect legacy/customer-cancelled pending payments too. New checkout
      // flows cannot create this state, but a late gateway capture must never
      // leave a charged customer with only a manual-support path.
      if (existing?.orderStatus === "cancelled" && paymentId && !existing.razorpayRefundId && existing.refundStatus !== "processing") {
        const claimed = await Order.findOneAndUpdate(
          { _id: existing._id, razorpayRefundId: "", refundStatus: { $in: ["", "failed"] } },
          { $set: { refundStatus: "processing" } },
          { returnDocument: "after" }
        );
        if (claimed) {
          try {
            const refund = await razorpay.payments.refund(paymentId, { speed: "normal" });
            await Order.updateOne({ _id: claimed._id }, { $set: { razorpayRefundId: refund.id, refundStatus: "initiated" } });
          } catch (error) {
            await Order.updateOne({ _id: claimed._id }, { $set: { refundStatus: "failed" } });
            console.error("Late-payment auto-refund failed:", error.message);
          }
        }
      }
      return { order: existing, newlyConfirmed: false };
    }
  }

  // The invoice number is only taken now that the money has actually arrived.
  try {
    await ensureInvoiceId(order);
  } catch (error) {
    console.error("confirmRazorpayOrder: invoice ID failed (will be assigned on first download):", error);
  }

  await applyCouponUsage(order.couponCode, order.user, order.shippingAddress?.email, order.couponUsageReserved);

  sendEmail(
    order.shippingAddress.email,
    "Your Retroriwaaz order is confirmed",
    orderConfirmationEmail(order)
  );
  notifyAdmin({
    type: "order_placed",
    title: "New order placed",
    message: `Order #${order._id.toString().slice(-8).toUpperCase()} — ₹${order.total.toLocaleString()} — paid via Razorpay.`,
    relatedOrder: order._id,
    ctaPath: "/admin/orders",
  });

  return { order, newlyConfirmed: true };
};

// A payment reached us but there is no live order to attach it to (deleted,
// or cancelled). Money was taken, so make sure the admin hears about it.
const reportPaymentWithoutOrder = (razorpayOrderId, paymentId, reason) => {
  console.error(`[payment_issue] ${reason} — razorpay_order_id=${razorpayOrderId} payment_id=${paymentId || "unknown"}`);
  return notifyAdmin({
    type: "payment_issue",
    title: "Payment received but order missing",
    message: `${reason} Razorpay order ${razorpayOrderId}, payment ${paymentId || "unknown"}. Check the Razorpay dashboard and either create the order manually or refund the customer.`,
    ctaPath: "/admin/orders",
  });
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

    const { order } = await confirmRazorpayOrder(razorpay_order_id, {
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    if (!order || order.paymentStatus !== "paid") {
      await reportPaymentWithoutOrder(
        razorpay_order_id,
        razorpay_payment_id,
        order ? "Payment arrived for a cancelled order." : "Payment arrived but the order no longer exists."
      );
      return res.status(404).json({ message: "Order not found." });
    }

    res.json({ message: "Payment verified. Order confirmed!", order });
  } catch (error) {
    console.error("verifyPayment failed:", error);
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// ── RAZORPAY WEBHOOK ──────────────────────────────────────────────────────────
// POST /api/orders/razorpay-webhook   (mounted in server.js with a RAW body)
// Razorpay calls this from its own servers when a payment is captured, so the
// order is confirmed even if the customer closed the tab, lost connection or
// switched apps before the browser could call verify-payment.
// Needs RAZORPAY_WEBHOOK_SECRET (set in the Razorpay dashboard + Render env).
const razorpayWebhook = async (req, res) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) {
      console.error("razorpayWebhook: RAZORPAY_WEBHOOK_SECRET is not set — cannot verify webhook.");
      return res.status(500).json({ message: "Webhook not configured." });
    }

    const signature = req.headers["x-razorpay-signature"];
    const raw = req.body;
    if (!signature || !Buffer.isBuffer(raw)) {
      return res.status(400).json({ message: "Bad webhook request." });
    }

    const expected = crypto.createHmac("sha256", secret).update(raw).digest("hex");
    const a = Buffer.from(expected);
    const b = Buffer.from(String(signature));
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(400).json({ message: "Invalid signature." });
    }

    const event = JSON.parse(raw.toString("utf8"));

    if (event.event === "payment.captured" || event.event === "order.paid") {
      const payment = event.payload?.payment?.entity;
      const razorpayOrderId = payment?.order_id;
      if (razorpayOrderId) {
        const { order } = await confirmRazorpayOrder(razorpayOrderId, { paymentId: payment.id });
        if (!order || order.paymentStatus !== "paid") {
          await reportPaymentWithoutOrder(
            razorpayOrderId,
            payment.id,
            order ? "Payment arrived for a cancelled order." : "Payment arrived but the order no longer exists."
          );
        }
      }
    }

    // Always 200 for events we don't act on, so Razorpay doesn't keep retrying.
    res.status(200).json({ received: true });
  } catch (error) {
    // 5xx makes Razorpay retry later — right for transient failures (DB down etc).
    console.error("razorpayWebhook failed:", error);
    res.status(500).json({ message: "Webhook processing failed." });
  }
};

// Auto-cancelled, never-paid checkouts: kept in the DB for late-payment
// recovery, but hidden from customers and the admin list.
const hideAbandoned = { $nor: [{ cancelledBy: "system", paymentStatus: "pending" }] };

// ── GET MY ORDERS ─────────────────────────────────────────────────────────────
// GET /api/orders/my
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id, ...hideAbandoned }).sort({ createdAt: -1 });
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

    // A pending Razorpay payment may still capture after the customer closes
    // the page or returns from a UPI app. Resolve it with Razorpay first;
    // never turn it into an ordinary cancellation while money is in flight.
    if (order.paymentMethod === "razorpay" && order.paymentStatus === "pending" && order.orderStatus === "placed") {
      const outcome = await resolveUnpaidOrder(order);
      if (outcome === "confirmed") {
        return res.status(409).json({ message: "Payment was received, so this order is confirmed and cannot be cancelled here." });
      }
      if (outcome === "kept") {
        return res.status(409).json({ message: "Your payment is still being processed. Please wait before cancelling." });
      }
      return res.json({ message: "Unpaid order cancelled safely." });
    }

    // ── Business rule: customer self-service cancellation is only allowed
    // while the order is still "placed" — i.e. before the brand has started
    // acting on it (confirming, processing, shipping via Ekart). Once it
    // moves past that, cancellation is off; the admin decides from there. ──
    if (order.orderStatus !== "placed") {
      return res.status(400).json({ message: "This order can no longer be cancelled — it's already being processed." });
    }

    order.orderStatus = "cancelled";
    order.cancelReason = reason || "";
    order.cancelledBy = "customer";
    await order.save();

    await releaseStock(order.items);

    // Give back any wallet amount spent on this order.
    if (order.walletAmountUsed > 0) {
      await creditWallet(
        order.user,
        order.walletAmountUsed,
        `Refund — cancelled order #${order._id.toString().slice(-8).toUpperCase()}`,
        { relatedOrder: order._id }
      ).catch(() => {});
    }

    notifyAdmin({
      type: "order_cancelled",
      title: "Order cancelled by customer",
      message: `Order #${order._id.toString().slice(-8).toUpperCase()} was cancelled by the customer.${reason ? ` Reason: ${reason}` : ""}`,
      relatedOrder: order._id,
      ctaPath: "/admin/orders",
    });

    res.json({ message: "Order cancelled successfully.", order });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};
// ── ADMIN: CREATE ORDER MANUALLY ─────────────────────────────────────────────
// POST /api/orders/admin/create
// For phone/in-person orders the admin takes down and enters themselves.
// The customer must already have a Retroriwaaz account (found by email) —
// this reuses the same stock/price rebuilding logic as the storefront
// checkout so admin-entered orders can't accidentally sell more stock than
// exists. Always Cash on Delivery — there's no in-admin payment collection
// flow; the brand is expected to have already agreed payment with the
// customer over phone before entering the order.
const adminCreateOrder = async (req, res) => {
  try {
    const { userEmail, items: rawItems, shippingAddress, couponCode } = req.body;

    if (!userEmail) return res.status(400).json({ message: "Customer email is required." });
    if (!rawItems || rawItems.length === 0) return res.status(400).json({ message: "No items in order." });
    if (!shippingAddress) return res.status(400).json({ message: "Shipping address is required." });

    const customer = await User.findOne({ email: userEmail.trim().toLowerCase() });
    if (!customer) {
      return res.status(404).json({ message: "No account found for that email. The customer needs to sign up first." });
    }

    const items = [];
    for (const raw of rawItems) {
      const productId = raw.product || raw._id || raw.id;
      const quantity = Number(raw.quantity);
      if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
        return res.status(400).json({ message: "Invalid item in order." });
      }
      const product = await Product.findById(productId);
      if (!product) return res.status(400).json({ message: "One of the items no longer exists." });
      if (!product.inStock) {
        return res.status(400).json({ message: `"${product.name}" is out of stock.` });
      }
      const size = raw.size || "";
      const availableForSize = getSizeQuantity(product, size);
      if (quantity > availableForSize) {
        return res.status(400).json({
          message: size
            ? `Only ${availableForSize} of "${product.name}" (size ${size}) left in stock.`
            : `Only ${availableForSize} of "${product.name}" left in stock.`,
        });
      }
      items.push({
        product:  product._id,
        name:     product.name,
        image:    product.images?.[0] || "",
        price:    product.price,
        quantity,
        size,
      });
    }

    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    let discount = 0;
    let normalizedCouponCode = "";
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.trim().toUpperCase() });
      if (coupon && coupon.isActive && !isExpired(coupon) && !isUsageExhausted(coupon) && subtotal >= coupon.minOrderValue) {
        discount = computeDiscount(coupon, subtotal);
        normalizedCouponCode = coupon.code;
      }
    }

    const total = Math.max(0, subtotal - discount);

    let reserved;
    try {
      reserved = await reserveStock(items);
    } catch (error) {
      if (error.isStockError) return res.status(400).json({ message: error.message });
      throw error;
    }

    let order;
    try {
      order = await Order.create({
        user:           customer._id,
        orderNumber:    generateOrderNumber(),
        items,
        shippingAddress,
        paymentMethod:  "cod",
        paymentStatus:  "pending",
        orderStatus:    "confirmed", // admin already spoke to the customer — skip the "placed" pending step
        subtotal,
        discount,
        couponCode:     normalizedCouponCode,
        total,
        placedByAdmin:  true,
      });
    } catch (error) {
      await releaseStock(reserved.map((r) => ({ product: r.productId, size: r.size, quantity: r.quantity })));
      throw error;
    }

    await applyCouponUsage(order.couponCode, order.user, order.shippingAddress?.email);
    sendEmail(
      order.shippingAddress.email,
      "Your Retroriwaaz order is confirmed",
      orderConfirmationEmail(order)
    );

    res.status(201).json({ message: "Order created successfully.", order });
  } catch (error) {
    console.error("adminCreateOrder failed:", error);
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// ── ADMIN: GET ALL ORDERS ──────────────────────────────────────────────────────
// GET /api/orders/admin/all
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find(hideAbandoned)
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// Refund a captured online payment before an order is marked cancelled. The
// stored refund ID ensures a retry cannot refund the same payment twice.
const refundCancelledRazorpayOrder = async (order) => {
  if (order.paymentMethod !== "razorpay" || order.paymentStatus !== "paid" || !order.razorpayPaymentId) return null;
  if (order.razorpayRefundId) return order.razorpayRefundId;
  try {
    const refund = await razorpay.payments.refund(order.razorpayPaymentId, {
      amount: Math.round(order.total * 100),
      speed: "normal",
    });
    order.razorpayRefundId = refund.id;
    order.refundStatus = "initiated";
    return refund.id;
  } catch (error) {
    order.refundStatus = "failed";
    await order.save().catch(() => {});
    throw error;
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
    // Admin explicitly picked "cancelled" from the status dropdown — tag it
    // so the admin panel can show "Cancelled by admin" vs "by customer".
    if (orderStatus === "cancelled") update.cancelledBy = "admin";

    const existing = await Order.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Order not found." });

    // Only restock if this transition is *newly* cancelling the order —
    // avoids double-crediting stock if it was already cancelled before.
    const isNewlyCancelled = orderStatus === "cancelled" && existing.orderStatus !== "cancelled";

    // Do not mark a prepaid order cancelled unless its refund was accepted.
    // Otherwise the UI could promise a refund that was never initiated.
    if (isNewlyCancelled) {
      try {
        const refundId = await refundCancelledRazorpayOrder(existing);
        if (refundId) {
          update.razorpayRefundId = refundId;
          update.refundStatus = "initiated";
        }
      } catch {
        return res.status(502).json({
          message: "Could not start the Razorpay refund. The order was not cancelled; please try again.",
        });
      }
    }

    // Stamp deliveredAt the moment the order newly becomes "delivered" — this
    // is what starts the 2-day return/exchange eligibility window. Re-stamped
    // every time it freshly transitions into "delivered" (e.g. if it was
    // bounced back to shipped and marked delivered again), so the window
    // always counts from the most recent delivery.
    const isNewlyDelivered = orderStatus === "delivered" && existing.orderStatus !== "delivered";
    if (isNewlyDelivered) update.deliveredAt = new Date();

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      update,
      { returnDocument: "after" }
    );
    if (!order) return res.status(404).json({ message: "Order not found." });

    if (isNewlyCancelled) {
      await releaseStock(order.items);
      if (order.walletAmountUsed > 0) {
        await creditWallet(
          order.user,
          order.walletAmountUsed,
          `Refund — cancelled order #${order._id.toString().slice(-8).toUpperCase()}`,
          { relatedOrder: order._id }
        ).catch(() => {});
      }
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

// ── CANCEL UNPAID/ABANDONED RAZORPAY ORDER ─────────────────────────────────────
// PUT /api/orders/:id/cancel-pending
// Called by the frontend the moment the customer closes/dismisses the Razorpay
// checkout modal without completing payment. Without this, an order created
// right before the Razorpay modal opens (so Razorpay has an order_id to bind
// to) would sit forever as a "placed" order with paymentStatus "pending" even
// though the customer never paid — cluttering the admin panel with orders that
// never actually happened. Safe/idempotent: only acts on an order that's still
// razorpay + pending + placed (i.e. verify-payment never ran for it); anything
// else (already verified, already cancelled, COD, etc.) is left untouched.
// ── Shared: discard an order that never got paid ────────────────────────────
// One order document, given back its stock and any wallet amount used, then
// deleted outright — there's no payment on record, so there's nothing worth
// keeping. Used by both the "customer closed the Razorpay popup" endpoint
// below and the scheduled sweep in jobs/cleanupAbandonedOrders.js that
// catches the cases where the popup's dismiss handler never fired (closed
// tab, lost connection, phone died mid-checkout, etc).
const discardUnpaidOrder = async (order) => {
  // Delete FIRST, and only if the order is still unpaid + placed. If a payment
  // was confirmed a moment ago (browser callback or webhook), this matches
  // nothing and we leave the order alone — no stock/wallet is given back.
  // Soft-cancel (not delete) so a payment that lands late can still find the
  // order and revive it (see reviveSystemCancelledOrder).
  const removed = await Order.findOneAndUpdate(
    { _id: order._id, paymentStatus: "pending", orderStatus: "placed" },
    { $set: { orderStatus: "cancelled", cancelledBy: "system", cancelReason: "Payment not completed" } },
    { returnDocument: "after" }
  );
  if (!removed) return false;

  await releaseStock(removed.items);
  if (removed.walletAmountUsed > 0) {
    await creditWallet(
      removed.user,
      removed.walletAmountUsed,
      "Refund — payment not completed",
      { relatedOrder: removed._id }
    ).catch(() => {});
  }
  await releaseReservedCouponUsage(removed.couponCode, removed.couponUsageReserved);
  return true;
};

// Ask Razorpay what actually happened to this order's payment attempts.
//   "paid"      -> a payment was captured (customer paid!)
//   "in_flight" -> an attempt is authorized, or started very recently
//   "none"      -> Razorpay positively shows no successful/in-progress payment
//   "unknown"   -> we couldn't reach Razorpay; never delete in that case
const IN_FLIGHT_MINUTES = 30;
const getRazorpayActivity = async (order) => {
  if (!order.razorpayOrderId) return { state: "none" };
  try {
    const result = await razorpay.orders.fetchPayments(order.razorpayOrderId);
    const items = result?.items || [];
    const captured = items.find((p) => p.status === "captured");
    if (captured) return { state: "paid", paymentId: captured.id };

    const nowSec = Date.now() / 1000;
    const inFlight = items.some(
      (p) =>
        p.status === "authorized" ||
        (p.status === "created" && nowSec - p.created_at < IN_FLIGHT_MINUTES * 60)
    );
    return { state: inFlight ? "in_flight" : "none" };
  } catch (error) {
    console.error("getRazorpayActivity failed:", error.message);
    return { state: "unknown" };
  }
};

// Decide what to do with an unpaid-looking online order. Only deletes when
// Razorpay confirms there is no payment. Returns "confirmed" | "kept" | "discarded".
const resolveUnpaidOrder = async (order) => {
  const activity = await getRazorpayActivity(order);

  if (activity.state === "paid") {
    await confirmRazorpayOrder(order.razorpayOrderId, { paymentId: activity.paymentId });
    return "confirmed";
  }
  if (activity.state === "in_flight" || activity.state === "unknown") {
    return "kept";
  }
  const removed = await discardUnpaidOrder(order);
  return removed ? "discarded" : "kept";
};

const cancelPendingPayment = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ message: "Order not found." });

    const isAbandonable =
      order.paymentMethod === "razorpay" &&
      order.paymentStatus === "pending" &&
      order.orderStatus === "placed";

    if (!isAbandonable) {
      // Already paid/verified (or already cleaned up) in the time it took the
      // dismiss handler to fire — nothing to do, and definitely don't touch it.
      return res.json({ message: "Nothing to cancel." });
    }

    const outcome = await resolveUnpaidOrder(order);

    if (outcome === "confirmed") {
      return res.json({ message: "Payment received. Order confirmed.", confirmed: true });
    }
    if (outcome === "kept") {
      return res.json({ message: "Payment is still being processed.", pending: true });
    }
    res.json({ message: "Unpaid order removed." });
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

    // No invoice for orders that are only placed (not yet confirmed) or were cancelled
    if (!["confirmed", "processing", "shipped", "delivered"].includes(order.orderStatus)) {
      return res.status(400).json({
        message: "Invoice is available once the order is confirmed.",
      });
    }

    await ensureInvoiceId(order); // older orders get their ID the first time here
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
  cancelPendingPayment,
  discardUnpaidOrder,
  resolveUnpaidOrder,
  razorpayWebhook,
  confirmRazorpayOrder,
  getAllOrders,
  updateOrderStatus,
  downloadInvoice,
  adminCreateOrder,
};
