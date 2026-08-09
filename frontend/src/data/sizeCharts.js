// data/sizeCharts.js
//
// All the size charts the admin can attach to a product. Each product stores
// just a key (e.g. "chart1") on `product.sizeChart` — the actual measurement
// data lives here, in one place, so updating a chart updates it everywhere
// it's used at once.
//
// To add a third chart later: add a new entry here with a unique key, then
// it automatically shows up as a selectable option in the admin product form
// (see AdminProductForm.jsx — it reads this same file).

export const SIZE_CHARTS = {
  // Chart 1 — the chart already in use today (bottoms: waist / hips / length).
  chart1: {
    key: "chart1",
    label: "Chart 1 — Bottoms (Waist / Hips / Length)",
    columns: ["waist", "hips", "length"],
    columnLabels: { waist: "Waist", hips: "Hips", length: "Length" },
    units: {
      in: [
        { size: "XS", waist: "26",   hips: "34",  length: "42" },
        { size: "S",  waist: "28",   hips: "36",  length: "42" },
        { size: "M",  waist: "30",   hips: "38",  length: "42" },
        { size: "L",  waist: "32",   hips: "40",  length: "42" },
        { size: "XL", waist: "34",   hips: "42",  length: "42" },
      ],
      cm: [
        { size: "XS", waist: "66",   hips: "86.4", length: "107" },
        { size: "S",  waist: "71.1", hips: "91.4", length: "107" },
        { size: "M",  waist: "76.2", hips: "96.5", length: "107" },
        { size: "L",  waist: "81.3", hips: "102",  length: "107" },
        { size: "XL", waist: "86.4", hips: "107",  length: "107" },
      ],
    },
  },

  // Chart 2 — SAMPLE placeholder (tops: chest / shoulder / sleeve).
  // Numbers here are just a starting point — swap in the real measurements
  // whenever you're ready, the admin form and product page will pick up the
  // change automatically.
  chart2: {
    key: "chart2",
    label: "Chart 2 — Tops (Chest / Shoulder / Sleeve) — sample, update me",
    columns: ["chest", "shoulder", "sleeve"],
    columnLabels: { chest: "Chest", shoulder: "Shoulder", sleeve: "Sleeve" },
    units: {
      in: [
        { size: "XS", chest: "34", shoulder: "16",   sleeve: "23"   },
        { size: "S",  chest: "36", shoulder: "16.5", sleeve: "23.5" },
        { size: "M",  chest: "38", shoulder: "17",   sleeve: "24"   },
        { size: "L",  chest: "40", shoulder: "17.5", sleeve: "24.5" },
        { size: "XL", chest: "42", shoulder: "18",   sleeve: "25"   },
      ],
      cm: [
        { size: "XS", chest: "86.4",  shoulder: "40.6", sleeve: "58.4" },
        { size: "S",  chest: "91.4",  shoulder: "41.9", sleeve: "59.7" },
        { size: "M",  chest: "96.5",  shoulder: "43.2", sleeve: "61"   },
        { size: "L",  chest: "101.6", shoulder: "44.5", sleeve: "62.2" },
        { size: "XL", chest: "106.7", shoulder: "45.7", sleeve: "63.5" },
      ],
    },
  },
};

export const DEFAULT_SIZE_CHART_KEY = "chart1";

// Handy array form for rendering a picker (admin form dropdown/toggle).
export const SIZE_CHART_OPTIONS = Object.values(SIZE_CHARTS).map((c) => ({
  key: c.key,
  label: c.label,
}));
