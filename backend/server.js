const dotenv = require("dotenv");
dotenv.config(); // must run before any other file is loaded, so process.env is ready

const express = require("express");
const cors = require("cors");
const connectDB = require("./src/config/db");
const { startAbandonedOrderCleanup } = require("./src/jobs/cleanupAbandonedOrders");

connectDB();

const app = express();

// app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000", credentials: true }));

const allowedOrigins = [
    "https://www.retroriwaaz.com",
    "https://retroriwaaz.com",
    "http://localhost:3000",
];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    credentials: true,
    exposedHeaders: ["Content-Disposition"], // lets the frontend read the invoice filename
}));

// Razorpay webhook needs the RAW request body to verify its signature, so it
// must be registered BEFORE express.json() parses (and consumes) the body.
const { razorpayWebhook } = require("./src/controllers/orderController");
app.post("/api/orders/razorpay-webhook", express.raw({ type: "application/json" }), razorpayWebhook);

app.use(express.json());
// console.log("RAZORPAY KEY: ", process.env.RAZORPAY_KEY_ID);
// Routes
app.use("/api/orders", require("./src/routes/orderRoutes"));
app.use("/api/auth", require("./src/routes/authRoutes"));
app.use("/api/admin", require("./src/routes/adminRoutes"));
app.use("/api/cart", require("./src/routes/cartRoutes"));
app.use("/api/wishlist", require("./src/routes/wishlistRoutes"));
app.use("/api/reviews", require("./src/routes/reviewRoutes"));
app.use("/api/coupons", require("./src/routes/couponRoutes"));
app.use("/api/subscribers", require("./src/routes/subscriberRoutes"));
app.use("/api/delivery", require("./src/routes/deliveryRoutes"));
app.use("/api/notify", require("./src/routes/notifyRoutes"));
app.use("/api/launch", require("./src/routes/launchRoutes"));
app.use("/api/returns", require("./src/routes/returnRoutes"));
app.use("/api/wallet", require("./src/routes/walletRoutes"));
app.use("/api/admin/notifications", require("./src/routes/notificationRoutes"));

// Health check
app.use("/", require("./src/routes/apiCheckRoutes"));
app.use("/api/health", require("./src/routes/healthRoutes"));

app.get("/favicon.ico", (req, res) => res.status(204).end());
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    startAbandonedOrderCleanup();
});