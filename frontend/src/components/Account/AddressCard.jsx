import React from 'react';
import { MapPin, Star, Edit2, Trash2 } from 'lucide-react';

const AddressCard = ({ address, onEdit, onDelete, onSetDefault }) => {
  return (
    <div
      className="p-4 flex flex-col gap-3 relative"
      style={{ backgroundColor: '#1D1D1D', border: `1px solid ${address.isDefault ? '#6C6D6E50' : '#6C6D6E'}` }}
    >
      {/* Label + default badge */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MapPin size={13} style={{ color: '#C0202A' }} />
          <span className="text-sm font-semibold" style={{ color: '#FCFFFC' }}>
            {address.label}
          </span>
        </div>
        {address.isDefault && (
          <span
            className="text-[9px] tracking-widest uppercase px-2 py-0.5 flex items-center gap-1"
            style={{ backgroundColor: '#6C6D6E18', border: '1px solid #6C6D6E40', color: '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}
          >
            <Star size={9} fill="#FCFFFC" /> Default
          </span>
        )}
      </div>

      {/* Address text */}
      <div className="text-xs leading-relaxed" style={{ color: '#6C6D6E' }}>
        <p style={{ color: '#6C6D6E' }}>{address.name}</p>
        <p>{address.line1}</p>
        {address.line2 && <p>{address.line2}</p>}
        <p>{address.city}, {address.state} — {address.pin}</p>
        <p className="mt-1">{address.phone}</p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4 pt-2" style={{ borderTop: '1px solid #6C6D6E' }}>
        <button
          onClick={() => onEdit(address)}
          className="flex items-center gap-1.5 text-[10px] font-semibold tracking-widest uppercase transition-opacity hover:opacity-80"
          style={{ color: '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}
        >
          <Edit2 size={11} /> Edit
        </button>
        {!address.isDefault && (
          <button
            onClick={() => onSetDefault(address.id)}
            className="text-[10px] font-semibold tracking-widest uppercase transition-opacity hover:opacity-80"
            style={{ color: '#6C6D6E', fontFamily: "'Alegreya SC', serif" }}
          >
            Set Default
          </button>
        )}
        <button
          onClick={() => onDelete(address.id)}
          className="flex items-center gap-1.5 text-[10px] font-semibold tracking-widest uppercase transition-opacity hover:opacity-80 ml-auto"
          style={{ color: '#C0202A', fontFamily: "'Alegreya SC', serif" }}
        >
          <Trash2 size={11} /> Remove
        </button>
      </div>
    </div>
  );
};

export default AddressCard;
