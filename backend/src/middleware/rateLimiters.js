const { rateLimit, ipKeyGenerator } = require("express-rate-limit");
const { realIp } = require("./cloudflare");

const base = {
    standardHeaders: "draft-7",
    legacyHeaders: false,
    keyGenerator: (req) => ipKeyGenerator(realIp(req)),
    // We read the IP from CF-Connecting-IP ourselves, so silence the proxy warnings
    validate: { trustProxy: false, xForwardedForHeader: false },
};

// Whole API: generous, stops scrapers / floods that slip past Cloudflare
const globalLimiter = rateLimit({
    ...base,
    windowMs: 15 * 60 * 1000,
    limit: 600,
    message: { message: "Too many requests. Please try again later." },
});

// Login / signup / OTP / password reset: strict, stops brute force & OTP abuse
const authLimiter = rateLimit({
    ...base,
    windowMs: 15 * 60 * 1000,
    limit: 20,
    skip: (req) => req.method !== "POST",
    message: { message: "Too many attempts. Please wait 15 minutes and try again." },
});

module.exports = { globalLimiter, authLimiter };