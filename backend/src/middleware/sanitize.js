// Blocks NoSQL operator injection ({"email": {"$ne": null}}).
// Replacement for express-mongo-sanitize, which crashes on Express 5
// (req.query is read-only there). Strips keys starting with "$" or containing "."
// from req.body and req.params; req.query is cleaned in place.
function clean(obj) {
    if (!obj || typeof obj !== "object") return obj;
    for (const key of Object.keys(obj)) {
        if (key.startsWith("$") || key.includes(".")) {
            delete obj[key];
        } else {
            clean(obj[key]);
        }
    }
    return obj;
}

function mongoSanitize(req, res, next) {
    clean(req.body);
    clean(req.params);
    clean(req.query); // mutates in place, no reassignment
    next();
}

module.exports = { mongoSanitize };