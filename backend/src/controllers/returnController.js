const Return  = require("../models/Return");
const Order   = require("../models/Order");
const Product = require("../models/Product");
const razorpay = require("../config/razorpay");
const sendEmail = require("../utils/sendEmail");
const { creditWallet } = require("../utils/walletHelpers");
const notifyAdmin = require("../utils/notifyAdmin");
const { getSizeQuantity } = require("../utils/stockHelpers");
const {
  returnRequestedEmail,
  returnStatusEmail,
  refundProcessedEmail,
  exchangeShippedEmail,
} = require("../utils/returnEmailTemplates");

// ── Admin status pipeline. Refund release for "return" type happens through
// the separate releaseReturnRefund action below, not through this map — the
// admin needs to explicitly confirm the money/wallet movement after
// inspecting the returned item. ────────────────────────────────────────────
const ALLOWED_TRANSITIONS = {
  requested: ["approved", "rejected"],
  approved:  ["picked_up", "rejected"],
  picked_up: ["received"],
  // Exchange-only: lets the admin retry auto-fulfillment after restocking,
  // if it failed the first time due to insufficient stock in the new size.
  received:  ["received"],
};

// ── Helper: reserve stock for the exchange's new size. Availability is
// decided by the admin-controlled `inStock` toggle AND, per size, the real
// `sizeQuantities` count for the size being exchanged into — an exchange
// can't be granted into a size that's actually depleted, even if the
// product overall is still marked in stock. `stock` is still decremented
// afterward (floored at 0) purely to keep the display-only "N left" hint
// roughly accurate. Duplicated locally (rather than imported) to keep the
// two controllers independently deployable. ───────────────────────────────
const reserveExchangeStock = async (items) => {
  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product) {
      const err = new Error(`"${item.name}" is no longer available.`);
      err.isStockError = true;
      throw err;
    }
    if (!product.inStock) {
      const err = new Error(`"${item.name}" is out of stock for the exchange.`);
      err.isStockError = true;
      throw err;
    }
    const availableForSize = getSizeQuantity(product, item.size);
    if (item.quantity > availableForSize) {
      const err = new Error(`"${item.name}" (size ${item.size}) is out of stock for the exchange.`);
      err.isStockError = true;
      throw err;
    }
  }

  const reserved = [];
  for (const item of items) {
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
                      { $max: [{ $subtract: ["$$sq.quantity", item.quantity] }, 0] },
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
            stock: { $max: [{ $subtract: ["$stock", item.quantity] }, 0] },
            stockQuantity: {
              $reduce: {
                input: "$sizeQuantities",
                initialValue: 0,
                in: { $add: ["$$value", "$$this.quantity"] },
              },
            },
          },
        },
      ],
      { updatePipeline: true }
    ).catch(() => {});
    reserved.push({ productId: item.product, size: item.size, quantity: item.quantity });
  }
  return reserved;
};

// ── CREATE RETURN / EXCHANGE REQUEST ────────────────────────────────────────
// POST /api/returns
const createReturnRequest = async (req, res) => {
  try {
    const { orderId, type, items: rawItems, refundPreference, customerUpiId } = req.body;

    if (!orderId || !type || !Array.isArray(rawItems) || rawItems.length === 0) {
      return res.status(400).json({ message: "Missing order, type, or items." });
    }
    if (!["return", "exchange"].includes(type)) {
      return res.status(400).json({ message: "Type must be 'return' or 'exchange'." });
    }

    const order = await Order.findOne({ _id: orderId, user: req.user._id });
    if (!order) return res.status(404).json({ message: "Order not found." });

    if (order.orderStatus !== "delivered") {
      return res.status(400).json({ message: "Only delivered orders are eligible for return or exchange." });
    }
    // Return/exchange window: 2 days from delivery. Orders delivered before
    // this feature shipped won't have deliveredAt set — treat those as still
    // eligible rather than silently locking out existing customers.
    const RETURN_WINDOW_MS = 2 * 24 * 60 * 60 * 1000;
    if (order.deliveredAt && Date.now() - new Date(order.deliveredAt).getTime() > RETURN_WINDOW_MS) {
      return res.status(400).json({ message: "The 2-day return/exchange window for this order has ended." });
    }
    if (order.activeReturn) {
      return res.status(400).json({ message: "There's already an active return/exchange request for this order." });
    }

    // ── Figure out how much of each order line item has already been
    // used up by a PAST return/exchange request on this order, so the same
    // item can't be returned or exchanged over and over once a prior
    // request is resolved (activeReturn only blocks concurrent requests —
    // it says nothing about requests that already finished). Any request
    // that wasn't rejected/cancelled counts as consuming that quantity,
    // including ones still in progress (those are also blocked above via
    // activeReturn, but we sum them too for safety/defense-in-depth). ─────
    const priorReturns = await Return.find({
      order: order._id,
      status: { $nin: ["rejected", "cancelled"] },
    });
    const alreadyConsumedQty = (productId, size) => {
      let sum = 0;
      for (const pr of priorReturns) {
        for (const it of pr.items) {
          if (it.product.toString() === productId.toString() && (it.size || "") === size) {
            sum += it.quantity;
          }
        }
      }
      return sum;
    };

    // ── Rebuild + validate every item against the order's actual items —
    // never trust price/name from the client. ────────────────────────────
    const items = [];
    for (const raw of rawItems) {
      const productId = raw.product;
      const size = raw.size || "";
      const quantity = Number(raw.quantity) || 0;

      if (!productId || quantity <= 0) {
        return res.status(400).json({ message: "Invalid item in request." });
      }

      const orderItem = order.items.find(
        (i) => i.product?.toString() === productId.toString() && (i.size || "") === size
      );
      if (!orderItem) {
        return res.status(400).json({ message: "One of the items doesn't match this order." });
      }

      const consumed = alreadyConsumedQty(productId, size);
      const remaining = orderItem.quantity - consumed;
      if (remaining <= 0) {
        return res.status(400).json({
          message: `"${orderItem.name}" has already been fully returned or exchanged on this order.`,
        });
      }
      if (quantity > remaining) {
        return res.status(400).json({
          message: `Cannot ${type} more than ${remaining} of "${orderItem.name}" — ${consumed} already requested previously.`,
        });
      }

      let exchangeToSize = "";
      if (type === "exchange") {
        const product = await Product.findById(productId);
        if (!product) return res.status(400).json({ message: "Product no longer exists." });
        if (!product.exchangeable) {
          return res.status(400).json({ message: `"${orderItem.name}" is not eligible for exchange.` });
        }
        exchangeToSize = raw.exchangeToSize || "";
        if (!exchangeToSize) {
          return res.status(400).json({ message: `Select a size to exchange "${orderItem.name}" for.` });
        }
        if (exchangeToSize === size) {
          return res.status(400).json({ message: "New size must be different from the size you have." });
        }
        if (product.sizes?.length && !product.sizes.includes(exchangeToSize)) {
          return res.status(400).json({ message: `Size ${exchangeToSize} isn't available for "${orderItem.name}".` });
        }
        if (getSizeQuantity(product, exchangeToSize) <= 0) {
          return res.status(400).json({ message: `Size ${exchangeToSize} is currently out of stock for "${orderItem.name}".` });
        }
      }

      items.push({
        product:  orderItem.product,
        name:     orderItem.name,
        image:    orderItem.image,
        price:    orderItem.price,
        quantity,
        size,
        reason:   raw.reason || "",
        exchangeToSize,
      });
    }

    let normalizedPreference = "";
    let normalizedUpi = "";
    let refundAmount = 0;

    if (type === "return") {
      if (!["refund", "wallet"].includes(refundPreference)) {
        return res.status(400).json({ message: "Choose either 'refund' or 'wallet' credit." });
      }
      normalizedPreference = refundPreference;
      refundAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

      // COD orders have no original online payment to refund automatically —
      // the customer must supply a UPI ID for the admin to pay out manually.
      if (refundPreference === "refund" && order.paymentMethod === "cod") {
        if (!customerUpiId || !customerUpiId.trim()) {
          return res.status(400).json({ message: "UPI ID is required for refunds on Cash on Delivery orders." });
        }
        normalizedUpi = customerUpiId.trim();
      }
    }

    const ret = await Return.create({
      order:  order._id,
      user:   req.user._id,
      type,
      items,
      refundPreference: normalizedPreference,
      customerUpiId: normalizedUpi,
      refundAmount,
    });

    order.activeReturn = ret._id;
    await order.save();

    sendEmail(
      order.shippingAddress.email,
      `Your ${type === "exchange" ? "exchange" : "return"} request has been received`,
      returnRequestedEmail(ret, order)
    );
    notifyAdmin({
      type: type === "exchange" ? "exchange_requested" : "return_requested",
      title: `New ${type} request`,
      message: `Order #${order._id.toString().slice(-8).toUpperCase()} — customer requested ${type === "exchange" ? "an exchange" : "a return"} for ${items.length} item${items.length > 1 ? "s" : ""}.`,
      relatedOrder: order._id,
      relatedReturn: ret._id,
      ctaPath: "/admin/returns",
    });

    res.status(201).json({ message: "Request submitted successfully.", return: ret });
  } catch (error) {
    console.error("createReturnRequest failed:", error);
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// ── GET MY RETURNS ───────────────────────────────────────────────────────────
// GET /api/returns/my
const getMyReturns = async (req, res) => {
  try {
    const returns = await Return.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ returns });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// ── GET SINGLE RETURN ────────────────────────────────────────────────────────
// GET /api/returns/:id  (owner or admin)
const getReturn = async (req, res) => {
  try {
    const ret = await Return.findById(req.params.id).populate("order");
    if (!ret) return res.status(404).json({ message: "Return request not found." });

    const isOwner = ret.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) return res.status(403).json({ message: "Not authorized." });

    res.json({ return: ret });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// ── CANCEL RETURN REQUEST (customer) ─────────────────────────────────────────
// PUT /api/returns/:id/cancel — only while still "requested" (before admin
// has approved / arranged pickup).
const cancelReturnRequest = async (req, res) => {
  try {
    const ret = await Return.findOne({ _id: req.params.id, user: req.user._id });
    if (!ret) return res.status(404).json({ message: "Return request not found." });

    if (ret.status !== "requested") {
      return res.status(400).json({ message: "This request can no longer be cancelled — it's already being processed." });
    }

    ret.status = "cancelled";
    ret.resolvedAt = new Date();
    await ret.save();
    await Order.findByIdAndUpdate(ret.order, { activeReturn: null });

    res.json({ message: "Request cancelled.", return: ret });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// ── ADMIN: GET ALL RETURNS ───────────────────────────────────────────────────
// GET /api/returns/admin/all
const getAllReturns = async (req, res) => {
  try {
    const returns = await Return.find()
      .populate("user", "name email")
      .populate("order", "paymentMethod orderStatus total createdAt shippingAddress razorpayPaymentId")
      .sort({ createdAt: -1 });
    res.json({ returns });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// ── ADMIN: UPDATE RETURN STATUS ──────────────────────────────────────────────
// PUT /api/returns/admin/:id/status
// Handles: approve, reject, mark picked up, mark received.
// Marking an EXCHANGE as "received" automatically creates the replacement
// order (new size, no additional charge) and decrements stock for it.
const updateReturnStatus = async (req, res) => {
  try {
    const { status, rejectionReason, adminNotes } = req.body;

    const ret = await Return.findById(req.params.id);
    if (!ret) return res.status(404).json({ message: "Return request not found." });

    const order = await Order.findById(ret.order);
    if (!order) return res.status(404).json({ message: "Original order not found." });

    const allowedNext = ALLOWED_TRANSITIONS[ret.status] || [];
    if (!allowedNext.includes(status)) {
      return res.status(400).json({ message: `Cannot move a "${ret.status}" request to "${status}".` });
    }

    ret.status = status;
    if (adminNotes !== undefined) ret.adminNotes = adminNotes;

    if (status === "rejected") {
      ret.rejectionReason = rejectionReason || "";
      ret.resolvedAt = new Date();
      order.activeReturn = null;
      await order.save();
      await ret.save();
      sendEmail(
        order.shippingAddress.email,
        `Your ${ret.type} request update — Order #${order._id.toString().slice(-8).toUpperCase()}`,
        returnStatusEmail(ret, order)
      );
      return res.json({ message: "Return status updated.", return: ret });
    }

    // ── Exchange auto-fulfillment on "received" ───────────────────────────
    if (status === "received" && ret.type === "exchange") {
      try {
        const exchangeStockItems = ret.items.map((i) => ({
          product: i.product,
          name: i.name,
          quantity: i.quantity,
          size: i.exchangeToSize,
        }));
        await reserveExchangeStock(exchangeStockItems);

        const exchangeOrder = await Order.create({
          user: ret.user,
          items: ret.items.map((i) => ({
            product: i.product,
            name: i.name,
            image: i.image,
            price: i.price,
            quantity: i.quantity,
            size: i.exchangeToSize,
          })),
          shippingAddress: order.shippingAddress,
          paymentMethod: order.paymentMethod,
          paymentStatus: "paid", // already paid for as part of the original order
          orderStatus: "confirmed",
          subtotal: 0,
          discount: 0,
          total: 0,
          isExchangeOrder: true,
          parentReturn: ret._id,
          parentOrder: order._id,
        });

        ret.exchangeOrder = exchangeOrder._id;
        ret.status = "exchange_shipped";
        ret.resolvedAt = new Date();
        await ret.save();

        order.activeReturn = null;
        await order.save();

        sendEmail(
          order.shippingAddress.email,
          "Your exchange is on its way",
          exchangeShippedEmail(ret, order, exchangeOrder)
        );

        return res.json({ message: "Item received. Exchange order created.", return: ret, exchangeOrder });
      } catch (error) {
        // Item is physically back, but we couldn't auto-create the
        // replacement (usually out of stock in the requested size). Keep
        // status at "received" so the admin can resolve stock manually
        // and retry, rather than silently losing the request.
        await ret.save();
        if (error.isStockError) {
          return res.status(400).json({
            message: `Item marked as received, but the exchange order couldn't be created: ${error.message} Restock and try again.`,
            return: ret,
          });
        }
        throw error;
      }
    }

    await ret.save();

    if (status === "approved") {
      sendEmail(
        order.shippingAddress.email,
        `Your ${ret.type} request has been approved`,
        returnStatusEmail(ret, order)
      );
    }

    res.json({ message: "Return status updated.", return: ret });
  } catch (error) {
    console.error("updateReturnStatus failed:", error);
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// ── ADMIN: RELEASE REFUND / WALLET CREDIT ────────────────────────────────────
// POST /api/returns/admin/:id/release-refund
// Only for type "return", and only once the item is confirmed "received" —
// this is the deliberate, separate action the admin takes after inspecting
// the returned item, per the customer's chosen preference (refund vs wallet).
const releaseReturnRefund = async (req, res) => {
  try {
    const ret = await Return.findById(req.params.id);
    if (!ret) return res.status(404).json({ message: "Return request not found." });

    if (ret.type !== "return") {
      return res.status(400).json({ message: "Only return requests use this action — exchanges resolve automatically." });
    }
    if (ret.status !== "received") {
      return res.status(400).json({ message: 'The item must be marked "received" before releasing a refund.' });
    }

    const order = await Order.findById(ret.order);
    if (!order) return res.status(404).json({ message: "Original order not found." });

    let refundMethod = "";

    if (ret.refundPreference === "wallet") {
      await creditWallet(
        ret.user,
        ret.refundAmount,
        `Return refund — Order #${order._id.toString().slice(-8).toUpperCase()}`,
        { relatedOrder: order._id, relatedReturn: ret._id }
      );
      refundMethod = "wallet";
    } else if (ret.refundPreference === "refund") {
      if (order.paymentMethod === "razorpay" && order.razorpayPaymentId) {
        try {
          const refund = await razorpay.payments.refund(order.razorpayPaymentId, {
            amount: Math.round(ret.refundAmount * 100), // paise
            speed: "normal",
          });
          ret.razorpayRefundId = refund.id;
          refundMethod = "razorpay_auto";
        } catch (err) {
          console.error("Razorpay refund failed:", JSON.stringify(err, Object.getOwnPropertyNames(err), 2));
          return res.status(500).json({
            message: "Razorpay refund failed. Please try again or process it manually.",
            error: err.error?.description || err.message,
          });
        }
      } else {
        // COD order — no online payment to reverse. Admin pays the customer
        // manually via the UPI ID collected at request time; this just
        // records that the payout was made.
        refundMethod = "manual_upi";
      }
    } else {
      return res.status(400).json({ message: "This request has no refund preference set." });
    }

    ret.refundMethod = refundMethod;
    ret.status = "refunded";
    ret.resolvedAt = new Date();
    await ret.save();

    order.activeReturn = null;
    await order.save();

    sendEmail(
      order.shippingAddress.email,
      refundMethod === "wallet" ? "Your wallet has been credited" : "Your refund has been processed",
      refundProcessedEmail(ret, order)
    );

    res.json({ message: "Refund released.", return: ret });
  } catch (error) {
    console.error("releaseReturnRefund failed:", error);
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

module.exports = {
  createReturnRequest,
  getMyReturns,
  getReturn,
  cancelReturnRequest,
  getAllReturns,
  updateReturnStatus,
  releaseReturnRefund,
};