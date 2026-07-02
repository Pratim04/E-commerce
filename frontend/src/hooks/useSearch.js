import { useMemo } from "react";

/**
 * Generic, reusable search/filter hook.
 * Works on any array of objects — you tell it which fields to match against.
 *
 * @param {Array} items - the list to search (products, orders, anything)
 * @param {string} query - the raw search text
 * @param {Array<string|Function>} fields - dot-path strings ("items.name") or
 *   getter functions (item => item.someComputedValue) to match against
 * @returns {Array} filtered items
 *
 * Usage:
 *   const results = useSearch(products, query, ["name", "category", "description"]);
 *   const results = useSearch(orders, query, ["_id", o => o.items.map(i => i.name).join(" ")]);
 */
export function useSearch(items = [], query = "", fields = []) {
  return useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;

    return items.filter((item) =>
      fields.some((field) => {
        const value = typeof field === "function" ? field(item) : getByPath(item, field);
        if (value == null) return false;
        return String(value).toLowerCase().includes(q);
      })
    );
  }, [items, query, fields]);
}

// Resolves "a.b.c" style paths safely, returns undefined if any link is missing
function getByPath(obj, path) {
  return path.split(".").reduce((acc, key) => (acc == null ? acc : acc[key]), obj);
}

export default useSearch;