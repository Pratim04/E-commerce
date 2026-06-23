const { protect } = require("./authMiddleware");

const adminOnly = async (req, res, next) => {
    await protect(req, res, () => {
        if (req.user.role !== "admin") {
            return res.status(403).json({ message: "Access denied. Admins only." });
        }
        next();
    });
};

module.exports = { adminOnly };