import React from 'react';
import { MapPin, Plus } from 'lucide-react';
import AddressCard from './AddressCard';

const AddressSection = ({ addresses, onAdd, onEdit, onDelete, onSetDefault }) => {
  return (
    <div style={{ backgroundColor: '#1E1C17', border: '1px solid #2A2820' }}>
      {/* Section header */}
      <div
        className="flex items-center justify-between px-5 py-4"
        style={{ borderBottom: '1px solid #2A2820' }}
      >
        <div className="flex items-center gap-2">
          <MapPin size={15} style={{ color: '#C0202A' }} />
          <span
            className="text-[10px] tracking-[0.25em] uppercase"
            style={{ color: '#C9A84C', fontFamily: "'Space Mono', monospace" }}
          >
            Saved Addresses
          </span>
        </div>
        <button
          onClick={onAdd}
          className="flex items-center gap-1.5 text-xs font-medium transition-opacity hover:opacity-80"
          style={{ color: '#C9A84C', fontFamily: "'Space Mono', monospace" }}
        >
          <Plus size={13} /> Add New
        </button>
      </div>

      {/* Address list */}
      <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {addresses.length === 0 ? (
          <p className="text-sm col-span-2 text-center py-6" style={{ color: '#6B6760' }}>
            No saved addresses yet.
          </p>
        ) : (
          addresses.map(addr => (
            <AddressCard
              key={addr.id}
              address={addr}
              onEdit={onEdit}
              onDelete={onDelete}
              onSetDefault={onSetDefault}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default AddressSection;
