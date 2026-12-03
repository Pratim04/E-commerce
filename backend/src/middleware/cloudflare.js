const crypto = require("crypto");

// Paths that must stay reachable WITHOUT the Cloudflare secret header:
//  - Render's own health check (it hits the service directly, not via Cloudflare)
//  - Razorpay webhook (still protected by its HMAC signature check)
const ORIGIN_LOCK_EXEMPT = ["/", "/api/health", "/api/orders/razorpay-webhook"];

// 1) ORIGIN LOCK — only accept traffic that came through Cloudflare.
// Cloudflare adds the header "x-origin-secret" (Transform Rule, see guide).
// Anyone hitting retroriwaaz.onrender.com directly (bypassing the WAF) gets 403.
// Does nothing until ORIGIN_SECRET is set in Render env, so it is safe to deploy first.
function originLock(req, res, next) {
    const secret = process.env.ORIGIN_SECRET;
    if (!secret) return next();
    if (ORIGIN_LOCK_EXEMPT.includes(req.path)) return next();

    const sent = Buffer.from(String(req.headers["x-origin-secret"] || ""));
    const expected = Buffer.from(secret);
    if (sent.length === expected.length && crypto.timingSafeEqual(sent, expected)) {
        return next();
    }
    return res.status(403).json({ message: "Forbidden" });
}

// 2) REAL CLIENT IP — behind Cloudflare, req.ip is Cloudflare's/Render's IP.
// CF-Connecting-IP holds the visitor's real IP. Safe to trust only because
// originLock blocks requests that did not come through Cloudflare.
function realIp(req) {
    return req.headers["cf-connecting-ip"] || req.ip;
}

module.exports = { originLock, realIp };