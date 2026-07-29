// ── Single source of truth for the pre-launch lock. ──────────────────────────
// Flip LAUNCH_LOCKED in the backend .env (and hosting platform env vars) to
// "false" when you're ready to open the site for real orders, then restart
// the backend. No frontend rebuild needed — it reads this at runtime.
const getLaunchStatus = (req, res) => {
    const locked = process.env.LAUNCH_LOCKED === "true";
    res.json({ locked });
};

module.exports = { getLaunchStatus };