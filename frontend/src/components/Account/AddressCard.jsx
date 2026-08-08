import React from 'react';
import { MapPin, Star, Edit2, Trash2 } from 'lucide-react';

const AddressCard = ({ address, onEdit, onDelete, onSetDefault }) => {
  return (
    <div className="p-4 flex flex-col gap-3 relative bg-brand-dark border border-brand-border">
      {/* Label + default badge */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MapPin size={13} className="text-brand-btn" />
          <span className="text-sm font-semibold text-brand-gold">
            {address.label}
          </span>
        </div>
        {address.isDefault && (
          <span className="text-[9px] tracking-widest uppercase px-2 py-0.5 flex items-center gap-1 bg-brand-dark border border-brand-border text-brand-gold font-body">
            <Star size={9} className="fill-brand-gold text-brand-gold" /> Default
          </span>
        )}
      </div>

      {/* Address text */}
      <div className="text-xs leading-relaxed text-brand-muted">
        <p className="text-brand-muted">{address.name}</p>
        <p>{address.line1}</p>
        {address.line2 && <p>{address.line2}</p>}
        <p>{address.city}, {address.state} — {address.pin}</p>
        <p className="mt-1">{address.phone}</p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4 pt-2 border-t border-brand-border">
        <button
          onClick={() => onEdit(address)}
          className="flex items-center gap-1.5 text-[10px] font-semibold tracking-widest uppercase transition-opacity hover:opacity-80 text-brand-gold font-body"
        >
          <Edit2 size={11} /> Edit
        </button>
        {!address.isDefault && (
          <button
            onClick={() => onSetDefault(address.id)}
            className="text-[10px] font-semibold tracking-widest uppercase transition-opacity hover:opacity-80 text-brand-muted font-body"
          >
            Set Default
          </button>
        )}
        <button
          onClick={() => onDelete(address.id)}
          className="flex items-center gap-1.5 text-[10px] font-semibold tracking-widest uppercase transition-opacity hover:opacity-80 ml-auto text-brand-btn font-body"
        >
          <Trash2 size={11} /> Remove
        </button>
      </div>
    </div>
  );
};

export default AddressCard;