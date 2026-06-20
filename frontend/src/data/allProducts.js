// data/allProducts.js
// Combines customizedProducts + readyMadeProducts into one array for the
// "All Products" page. Each product gets a `type` tag so the page can
// filter between Customized / Non-Customized / All.

import { dummyProducts as customizedProducts } from "./customizedProducts";
import { readyMadeProducts } from "./readyMadeProducts";

// Tag each product with its origin type. Spreads keep all original fields intact.
const taggedCustomized = customizedProducts.map(p => ({ ...p, type: "Customized" }));
const taggedReadyMade   = readyMadeProducts.map(p => ({ ...p, type: "Non-Customized" }));

export const allProducts = [...taggedCustomized, ...taggedReadyMade];

// Union of categories from both collections, "All" first, no duplicates.
const customizedCats = ["Paint", "Embroidery", "Bleach", "LaceUp"];
const readyMadeCats   = ["Shirts", "T-Shirts", "Kurtas", "Bottoms", "Jackets"];

export const allCategories = ["All", ...Array.from(new Set([...customizedCats, ...readyMadeCats]))];

export const productTypes = ["All", "Customized", "Non-Customized"];
