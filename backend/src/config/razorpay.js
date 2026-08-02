// config/razorpay.js
const Razorpay = require("razorpay");

const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;

// ── Fail loudly at startup instead of failing silently on the first order.
// If either var is missing on Render, this throws immediately when the
// server boots, and you'll see it right at the top of your Render logs —
// no need to wait for a customer to hit checkout to find out.
if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    throw new Error(
        "Razorpay keys missing. Make sure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET " +
        "are set in your environment (Render → Environment tab for production).",
    );
}

// ── Sanity check: key_id prefix tells you which mode you're in.
// rzp_test_... => Test Mode key
// rzp_live_... => Live Mode key
// If key_id and key_secret were generated in different modes (e.g. you
// regenerated a test secret but left the live key_id, or vice versa),
// Razorpay's API will reject every request with an authentication error.
const mode = RAZORPAY_KEY_ID.startsWith("rzp_test_")
    ? "TEST"
    : RAZORPAY_KEY_ID.startsWith("rzp_live_")
        ? "LIVE"
        : "UNKNOWN";

console.log(
    `[Razorpay] Initializing in ${mode} mode (key_id: ${RAZORPAY_KEY_ID.slice(0, 12)}...)`,
);

if (mode === "UNKNOWN") {
    console.warn(
        "[Razorpay] WARNING: key_id doesn't match expected rzp_test_ or rzp_live_ prefix. " +
        "Double-check RAZORPAY_KEY_ID is copied correctly, with no extra spaces or quotes.",
    );
}

const razorpay = new Razorpay({
    key_id: RAZORPAY_KEY_ID,
    key_secret: RAZORPAY_KEY_SECRET,
});

module.exports = razorpay;
