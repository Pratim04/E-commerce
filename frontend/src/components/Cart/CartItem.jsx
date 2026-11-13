import React, { useState } from "react";
import { Trash2, Plus, Minus } from "lucide-react";
import { getOptimizedImage } from "../../utils/cloudinaryImage";
import SubName from "../Common/SubName";

export default function CartItem({ item, onRemove, onIncrease, onDecrease }) {
  const subtotal = item.price * item.quantity;
  const [qtyError, setQtyError] = useState("");

  const handleIncrease = async () => {
    setQtyError("");
    const result = await onIncrease(item.id, item.selectedSize);
    if (result && !result.success) {
      setQtyError(result.message);
      setTimeout(() => setQtyError(""), 2500);
    }
  };

  return (
    <div className="flex gap-3 py-3.5 border-b border-brand-muted">
      {/* Product Image */}
      <div className="w-20 h-24 flex-shrink-0 rounded-md overflow-hidden bg-brand-dark border border-brand-muted">
        {item.image ? (
          <img
            src={getOptimizedImage(item.image, 200)}
            alt={item.name}
            className="w-full h-full object-cover block"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[9px] text-brand-muted font-body uppercase">
            No Image
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 flex flex-col gap-1.5">

        {/* Category */}
        <p className="text-[10px] text-brand-muted uppercase tracking-[0.15em] font-body m-0">
          {item.category}
        </p>

        {/* Name */}
        <p className="text-[13px] font-semibold text-brand-gold m-0 leading-tight">
          {item.name}<SubName text={item.subName} />
        </p>

        {/* Size + Color */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] px-[7px] py-0.5 border border-brand-muted rounded text-brand-muted font-body">
            {item.selectedSize}
          </span>
          {item.colors?.[0] && (
            <div
              className="w-3 h-3 rounded-full border-[1.5px] border-brand-muted"
              style={{ background: item.colors[0] }}
            />
          )}
        </div>

        {/* Price */}
        <p className="text-[13px] font-bold text-brand-gold m-0">
          ₹{subtotal.toLocaleString()}
          {item.quantity > 1 && (
            <span className="text-[11px] text-brand-muted font-normal ml-[5px]">
              (₹{item.price.toLocaleString()} × {item.quantity})
            </span>
          )}
        </p>

        {/* Quantity controls + Remove */}
        <div className="flex items-center justify-between mt-1">

          {/* +/- */}
          <div className="flex items-center border border-brand-muted rounded overflow-hidden">
            <button
              onClick={() => onDecrease(item.id, item.selectedSize)}
              className="w-7 h-7 bg-transparent border-none text-brand-muted cursor-pointer flex items-center justify-center"
            >
              <Minus size={12} />
            </button>
            <span className="text-[13px] font-semibold text-brand-gold px-2.5 border-l border-r border-brand-muted leading-7">
              {item.quantity}
            </span>
            <button
              onClick={handleIncrease}
              className="w-7 h-7 bg-transparent border-none text-brand-muted cursor-pointer flex items-center justify-center"
            >
              <Plus size={12} />
            </button>
          </div>

          {/* Remove */}
          <button
            onClick={() => onRemove(item.id, item.selectedSize)}
            className="bg-transparent border-none cursor-pointer text-brand-muted p-1"
          >
            <Trash2 size={15} className="stroke-brand-btn" />
          </button>
        </div>
        {qtyError && (
          <p className="text-[11px] text-brand-btn m-0 mt-0.5">{qtyError}</p>
        )}
      </div>
    </div>
  );
}