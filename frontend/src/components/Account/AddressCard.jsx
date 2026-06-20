import React from 'react';
import { MapPin, Star, Edit2, Trash2 } from 'lucide-react';

const AddressCard = ({ address, onEdit, onDelete, onSetDefault }) => {
  return (
    <div
      className="p-4 flex flex-col gap-3 relative"
      style={{ backgroundColor: '#181713', border: `1px solid ${address.isDefault ? '#C9A84C50' : '#2A2820'}` }}
    >
      {/* Label + default badge */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MapPin size={13} style={{ color: '#C0202A' }} />
          <span className="text-sm font-semibold" style={{ color: '#F5F0E8' }}>
            {address.label}
          </span>
        </div>
        {address.isDefault && (
          <span
            className="text-[9px] tracking-widest uppercase px-2 py-0.5 flex items-center gap-1"
            style={{ backgroundColor: '#C9A84C18', border: '1px solid #C9A84C40', color: '#C9A84C', fontFamily: "'Space Mono', monospace" }}
          >
            <Star size={9} fill="#C9A84C" /> Default
          </span>
        )}
      </div>

      {/* Address text */}
      <div className="text-xs leading-relaxed" style={{ color: '#9A9690' }}>
        <p style={{ color: '#C8C4BC' }}>{address.name}</p>
        <p>{address.line1}</p>
        {address.line2 && <p>{address.line2}</p>}
        <p>{address.city}, {address.state} — {address.pin}</p>
        <p className="mt-1">{address.phone}</p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4 pt-2" style={{ borderTop: '1px solid #2A2820' }}>
        <button
          onClick={() => onEdit(address)}
          className="flex items-center gap-1.5 text-[10px] font-semibold tracking-widest uppercase transition-opacity hover:opacity-80"
          style={{ color: '#C9A84C', fontFamily: "'Space Mono', monospace" }}
        >
          <Edit2 size={11} /> Edit
        </button>
        {!address.isDefault && (
          <button
            onClick={() => onSetDefault(address.id)}
            className="text-[10px] font-semibold tracking-widest uppercase transition-opacity hover:opacity-80"
            style={{ color: '#6B6760', fontFamily: "'Space Mono', monospace" }}
          >
            Set Default
          </button>
        )}
        <button
          onClick={() => onDelete(address.id)}
          className="flex items-center gap-1.5 text-[10px] font-semibold tracking-widest uppercase transition-opacity hover:opacity-80 ml-auto"
          style={{ color: '#C0202A', fontFamily: "'Space Mono', monospace" }}
        >
          <Trash2 size={11} /> Remove
        </button>
      </div>
    </div>
  );
};

export default AddressCard;
