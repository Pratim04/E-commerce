// data/stockStatus.js
// Maps product IDs to stock status + quantity.
// Replace this with a real API call when backend is ready.
// Usage: getStockInfo(product.id) → { status, quantity }

// ─── Status label + color definitions ────────────────────────────────────────
export const STOCK_LABELS = {
  "in-stock":     { label: "In Stock",      color: "#5B8C5A" },
  "low-stock":    { label: "Low Stock",     color: "#FCFFFC" },
  "out-of-stock": { label: "Out of Stock",  color: "#500006" },
  "pre-order":    { label: "Pre-Order",     color: "#4A7FA5" },
};

// ─── Per-product overrides ────────────────────────────────────────────────────
// Each entry: { status, quantity }
// quantity = null means "don't show a number" (for pre-order / out-of-stock etc.)
// quantity = a number means show "Only X left!" on low-stock
const STOCK_OVERRIDES = {
  1:   { status: "in-stock",     quantity: null  },
  2:   { status: "pre-order",    quantity: null  },
  3:   { status: "low-stock",    quantity: 3     },
  4:   { status: "in-stock",     quantity: null  },
  5:   { status: "out-of-stock", quantity: 0     },
  6:   { status: "low-stock",    quantity: 1     },
  7:   { status: "in-stock",     quantity: null  },
  8:   { status: "pre-order",    quantity: null  },
  9:   { status: "in-stock",     quantity: null  },
  10:  { status: "low-stock",    quantity: 2     },
  // Ready-made products
  101: { status: "in-stock",     quantity: null  },
  102: { status: "low-stock",    quantity: 4     },
  103: { status: "in-stock",     quantity: null  },
  104: { status: "out-of-stock", quantity: 0     },
  105: { status: "in-stock",     quantity: null  },
  106: { status: "pre-order",    quantity: null  },
};

// ─── Default fallback ─────────────────────────────────────────────────────────
const DEFAULT = { status: "in-stock", quantity: null };

// ─── Public helper ────────────────────────────────────────────────────────────
export function getStockInfo(productId) {
  return STOCK_OVERRIDES[productId] || DEFAULT;
}

// Convenience: just get the status string
export function getStockStatus(productId) {
  return (STOCK_OVERRIDES[productId] || DEFAULT).status;
}

// Convenience: just get the quantity (null if not applicable)
export function getStockQuantity(productId) {
  return (STOCK_OVERRIDES[productId] || DEFAULT).quantity;
}
