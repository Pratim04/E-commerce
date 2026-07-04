const { resolveZone } = require("../utils/deliveryZones");

// Adds `days` working days (Sundays excluded) to a date.
const addWorkingDays = (startDate, days) => {
  const date = new Date(startDate);
  let added = 0;
  while (added < days) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() !== 0) added++; // 0 = Sunday
  }
  return date;
};

const formatDate = (date) =>
  date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

// GET /api/delivery/check/:pincode
// Public — resolves an Indian pincode to state/district via the free India
// Post API, then estimates a delivery window from the static zone map.
// No fee is calculated here; that's still driven by the existing flat
// delivery-charge rule until real Shiprocket serviceability is wired in.
const checkPincode = async (req, res) => {
  try {
    const { pincode } = req.params;

    if (!/^\d{6}$/.test(pincode)) {
      return res.status(400).json({ message: "Enter a valid 6-digit pincode." });
    }

    let postOffice;
    try {
      const response = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
      const data = await response.json();
      postOffice = data?.[0]?.PostOffice?.[0];
    } catch (err) {
      console.error("Pincode lookup failed:", err.message);
      return res.status(503).json({
        message: "Couldn't verify this pincode right now. Please try again in a moment.",
      });
    }

    if (!postOffice) {
      return res.json({
        serviceable: false,
        message: "We couldn't find this pincode. Please double-check and try again.",
      });
    }

    const state = postOffice.State;
    const district = postOffice.District;
    const zone = resolveZone(state);

    if (!zone) {
      return res.json({
        serviceable: false,
        state,
        district,
        message: "Sorry, we don't currently deliver to this area.",
      });
    }

    const today = new Date();
    const earliest = addWorkingDays(today, zone.minDays);
    const latest = addWorkingDays(today, zone.maxDays);

    res.json({
      serviceable: true,
      pincode,
      city: district,
      state,
      estimatedDeliveryMin: formatDate(earliest),
      estimatedDeliveryMax: formatDate(latest),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

module.exports = { checkPincode };
