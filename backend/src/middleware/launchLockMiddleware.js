// ── Defense in depth ──────────────────────────────────────────────────────
// The frontend hides/disables the Buy buttons while LAUNCH_LOCKED=true, but
// that alone doesn't stop someone from calling the order API directly. This
// middleware blocks the actual order-creation / payment-verification routes
// server-side, so no real order can go through no matter what the client does.
const requireUnlocked = (req, res, next) => {
    if (process.env.LAUNCH_LOCKED === "true") {
        return res.status(423).json({
            message: "Orders are not open yet. We're launching soon — check back shortly!",
            locked: true,
        });
    }
    next();
};

module.exports = { requireUnlocked };