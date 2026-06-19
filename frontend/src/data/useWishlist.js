import { useState } from "react";

const initialWishlist = [
  { id: 1, name: "Handcrafted Kurta Set", category: "kurta", price: 2499, originalPrice: 3200, colors: ["#8B1A1A", "#1A3A8B", "#1A6B1A"], sizes: ["S", "M", "L", "XL"], rating: 4.8, reviews: 124, badge: "Bestseller", image: "kurta" },
  { id: 2, name: "Embroidered Sherwani", category: "sherwani", price: 5999, originalPrice: 7500, colors: ["#2C1A0E", "#0E2C1A", "#1A1A2C"], sizes: ["M", "L", "XL"], rating: 4.9, reviews: 87, badge: "New", image: "sherwani" },
  { id: 4, name: "Block Print Anarkali", category: "anarkali", price: 3799, originalPrice: 4500, colors: ["#6B1A8B", "#8B1A1A", "#1A6B5A"], sizes: ["S", "M", "L"], rating: 4.7, reviews: 156, badge: "Limited", image: "anarkali" },
  { id: 6, name: "Mughal Motif Palazzo Set", category: "palazzo", price: 2199, originalPrice: 2800, colors: ["#8B3A1A", "#3A1A8B", "#1A8B3A"], sizes: ["S", "M", "L", "XL"], rating: 4.8, reviews: 172, badge: "Trending", image: "palazzo" },
];

export default function useWishlist() {
  const [items, setItems]             = useState(initialWishlist);
  const [addedToCart, setAddedToCart] = useState([]);
  const [removed, setRemoved]         = useState(null);

  const removeItem = (id) => {
    const item = items.find((i) => i.id === id);
    setRemoved(item);
    setItems((prev) => prev.filter((i) => i.id !== id));
    setTimeout(() => setRemoved(null), 4000);
  };

  const undoRemove = () => {
    if (removed) {
      setItems((prev) => [...prev, removed]);
      setRemoved(null);
    }
  };

  const moveToCart = (id) => {
    setAddedToCart((prev) => [...prev, id]);
    setTimeout(() => setAddedToCart((prev) => prev.filter((x) => x !== id)), 2000);
  };

  const clearAll = () => {
    setItems([]);
    setRemoved(null);
  };

  const totalSavings = items.reduce(
    (sum, p) => sum + (p.originalPrice - p.price),
    0
  );

  const isAddedToCart = (id) => addedToCart.includes(id);

  return {
    items,
    removed,
    totalSavings,
    removeItem,
    undoRemove,
    moveToCart,
    clearAll,
    isAddedToCart,
  };
}
