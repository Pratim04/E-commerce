import React, { useState } from 'react';
import { MapPin, Save, Edit2, X } from 'lucide-react';

const FIELDS = [
  { key: "fullName",     label: "Full Name",              span: 2 },
  { key: "phone",        label: "Phone Number",           span: 1 },
  { key: "email",        label: "Email",                  span: 1 },
  { key: "addressLine1", label: "Address Line 1",         span: 2 },
  { key: "addressLine2", label: "Address Line 2 (optional)", span: 2 },
  { key: "city",         label: "City",                   span: 1 },
  { key: "state",        label: "State",                  span: 1 },
  { key: "pincode",      label: "Pincode",                span: 1 },
  { key: "country",      label: "Country",                span: 1 },
];

const inputClasses =
  "w-full bg-brand-dark border border-brand-border rounded-[3px] px-[11px] py-[9px] text-[13px] text-brand-gold outline-none box-border font-body focus:border-brand-gold";

const AddressSection = ({ address, onSave }) => {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(address);

  // Keep form in sync if parent address changes (e.g. on first load)
  React.useEffect(() => { setForm(address); }, [address]);

  const updateField = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const handleSave = () => {
    onSave(form);
    setEditing(false);
  };

  const handleCancel = () => {
    setForm(address);
    setEditing(false);
  };

  const hasAddress = address && Object.values(address).some(v => v);

  return (
    <div className="bg-brand-dark border border-brand-border">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-brand-border">
        <div className="flex items-center gap-2">
          <MapPin size={15} className="text-brand-btn" />
          <span className="text-[10px] tracking-[0.25em] uppercase text-brand-gold font-body">
            Saved Address
          </span>
        </div>
        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            className="flex items-center gap-1.5 text-xs font-medium transition-opacity hover:opacity-80 text-brand-gold font-body"
          >
            <Edit2 size={12} /> {hasAddress ? "Edit" : "Add Address"}
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              className="flex items-center gap-1 text-xs font-medium transition-opacity hover:opacity-80 text-brand-success font-body"
            >
              <Save size={12} /> Save
            </button>
            <button
              onClick={handleCancel}
              className="flex items-center gap-1 text-xs font-medium transition-opacity hover:opacity-80 text-brand-muted font-body"
            >
              <X size={13} /> Cancel
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        {!hasAddress && !editing ? (
          <p className="text-sm text-center py-4 text-brand-muted font-body">
            No saved address yet. Click "Add Address" to add one.
          </p>
        ) : editing ? (
          /* Edit form */
          <div className="grid grid-cols-2 gap-3.5">
            {FIELDS.map(({ key, label, span }) => (
              <div key={key} className={span === 2 ? "col-span-2" : undefined}>
                <label className="text-[10px] text-brand-muted font-body tracking-[0.2em] uppercase block mb-1.5">
                  {label}
                </label>
                <input
                  type="text"
                  value={form[key] || ""}
                  onChange={e => updateField(key, e.target.value)}
                  className={inputClasses}
                />
              </div>
            ))}
          </div>
        ) : (
          /* Display saved address */
          <div className="text-[13px] text-brand-muted leading-[1.8]">
            <p className="text-brand-muted font-semibold mb-0.5">{address.fullName}</p>
            <p>{address.addressLine1}</p>
            {address.addressLine2 && <p>{address.addressLine2}</p>}
            <p>{address.city}{address.city && address.state ? ", " : ""}{address.state}{address.pincode ? ` — ${address.pincode}` : ""}</p>
            {address.phone && <p className="mt-1">{address.phone}</p>}
            {address.email && <p>{address.email}</p>}
          </div>
        )}
      </div>
    </div>
  );
};

export default AddressSection;