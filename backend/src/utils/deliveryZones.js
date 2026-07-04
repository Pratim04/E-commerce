// Static zone map used only to estimate delivery *dates* (not fees — fee
// calculation is still the flat rule in CartWishlistContext / orderController
// until real Shiprocket serviceability + rate calculation is integrated).
//
// Ships from West Bengal. Update this file (or swap resolveZone's
// implementation for a real Shiprocket serviceability call) once that
// integration lands — nothing else needs to change.

const WAREHOUSE_STATE = "West Bengal";

// States/UTs we don't currently ship to at all.
const NOT_SERVICEABLE_STATES = ["Lakshadweep"];

// Delivery window in working days (Sundays excluded), by zone.
const ZONES = [
  { states: ["West Bengal"], minDays: 2, maxDays: 3 },
  { states: ["Bihar", "Jharkhand", "Odisha", "Assam", "Sikkim", "Tripura"], minDays: 3, maxDays: 5 },
  {
    states: [
      "Andaman and Nicobar Islands", "Arunachal Pradesh", "Manipur",
      "Meghalaya", "Mizoram", "Nagaland", "Jammu and Kashmir", "Ladakh",
    ],
    minDays: 7, maxDays: 10,
  },
];

// Everything else in India (default zone).
const DEFAULT_ZONE = { minDays: 4, maxDays: 6 };

// Returns { minDays, maxDays } for a state, or null if we don't ship there.
const resolveZone = (state) => {
  if (!state) return DEFAULT_ZONE;
  const normalized = state.trim().toLowerCase();

  if (NOT_SERVICEABLE_STATES.some((s) => s.toLowerCase() === normalized)) {
    return null;
  }

  const zone = ZONES.find((z) => z.states.some((s) => s.toLowerCase() === normalized));
  return zone || DEFAULT_ZONE;
};

module.exports = { resolveZone, WAREHOUSE_STATE, NOT_SERVICEABLE_STATES };
