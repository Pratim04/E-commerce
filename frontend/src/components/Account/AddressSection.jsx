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

const inputStyle = {
  width: "100%", background: "#1D1D1D", border: "1px solid #6C6D6E",
  borderRadius: 3, padding: "9px 11px", fontSize: 13, color: "#FCFFFC",
  outline: "none", boxSizing: "border-box", fontFamily: "'Alegreya SC', serif",
};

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
    <div style={{ backgroundColor: '#1D1D1D', border: '1px solid #6C6D6E' }}>
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-4"
        style={{ borderBottom: '1px solid #6C6D6E' }}
      >
        <div className="flex items-center gap-2">
          <MapPin size={15} style={{ color: '#C0202A' }} />
          <span
            className="text-[10px] tracking-[0.25em] uppercase"
            style={{ color: '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}
          >
            Saved Address
          </span>
        </div>
        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            className="flex items-center gap-1.5 text-xs font-medium transition-opacity hover:opacity-80"
            style={{ color: '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}
          >
            <Edit2 size={12} /> {hasAddress ? "Edit" : "Add Address"}
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              className="flex items-center gap-1 text-xs font-medium transition-opacity hover:opacity-80"
              style={{ color: '#5B8C5A', fontFamily: "'Alegreya SC', serif" }}
            >
              <Save size={12} /> Save
            </button>
            <button
              onClick={handleCancel}
              className="flex items-center gap-1 text-xs font-medium transition-opacity hover:opacity-80"
              style={{ color: '#6C6D6E', fontFamily: "'Alegreya SC', serif" }}
            >
              <X size={13} /> Cancel
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        {!hasAddress && !editing ? (
          <p className="text-sm text-center py-4" style={{ color: '#6C6D6E', fontFamily: "'Alegreya SC', serif" }}>
            No saved address yet. Click "Add Address" to add one.
          </p>
        ) : editing ? (
          /* Edit form */
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {FIELDS.map(({ key, label, span }) => (
              <div key={key} style={{ gridColumn: span === 2 ? "1 / -1" : undefined }}>
                <label style={{ fontSize: 10, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif", letterSpacing: "0.2em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>
                  {label}
                </label>
                <input
                  type="text"
                  value={form[key] || ""}
                  onChange={e => updateField(key, e.target.value)}
                  style={inputStyle}
                  onFocus={e => (e.target.style.borderColor = '#FCFFFC')}
                  onBlur={e => (e.target.style.borderColor = '#6C6D6E')}
                />
              </div>
            ))}
          </div>
        ) : (
          /* Display saved address */
          <div style={{ fontSize: 13, color: "#6C6D6E", lineHeight: 1.8 }}>
            <p style={{ color: "#6C6D6E", fontWeight: 600, marginBottom: 2 }}>{address.fullName}</p>
            <p>{address.addressLine1}</p>
            {address.addressLine2 && <p>{address.addressLine2}</p>}
            <p>{address.city}{address.city && address.state ? ", " : ""}{address.state}{address.pincode ? ` — ${address.pincode}` : ""}</p>
            {address.phone && <p style={{ marginTop: 4 }}>{address.phone}</p>}
            {address.email && <p>{address.email}</p>}
          </div>
        )}
      </div>
    </div>
  );
};

export default AddressSection;