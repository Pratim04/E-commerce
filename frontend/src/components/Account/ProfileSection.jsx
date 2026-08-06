import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Edit2, Check, X } from 'lucide-react';

const FIELD_ICONS = { name: User, email: Mail, phone: Phone };

const ProfileSection = ({ user, onSave }) => {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(user);

  // Keep form in sync when user data loads from API
  useEffect(() => { setForm(user); }, [user]);

  const handleSave = () => {
    onSave(form);
    setEditing(false);
  };

  const handleCancel = () => {
    setForm(user);
    setEditing(false);
  };

  const fields = [
    { key: 'name',  label: 'Full Name' },
    { key: 'email', label: 'Email Address' },
    { key: 'phone', label: 'Phone Number' },
  ];

  return (
    <div style={{ backgroundColor: '#1D1D1D', border: '1px solid #6C6D6E' }}>
      {/* Section header */}
      <div
        className="flex items-center justify-between px-5 py-4"
        style={{ borderBottom: '1px solid #6C6D6E' }}
      >
        <div className="flex items-center gap-2">
          <User size={15} style={{ color: '#C0202A' }} />
          <span
            className="text-[10px] tracking-[0.25em] uppercase"
            style={{ color: '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}
          >
            Profile Information
          </span>
        </div>
        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            className="flex items-center gap-1.5 text-xs font-medium transition-opacity hover:opacity-80"
            style={{ color: '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}
          >
            <Edit2 size={12} /> Edit
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              className="flex items-center gap-1 text-xs font-medium transition-opacity hover:opacity-80"
              style={{ color: '#5B8C5A', fontFamily: "'Alegreya SC', serif" }}
            >
              <Check size={13} /> Save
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

      {/* Fields */}
      <div className="p-5 flex flex-col gap-4">
        {fields.map(({ key, label }) => {
          const Icon = FIELD_ICONS[key];
          return (
            <div key={key} className="flex flex-col gap-1.5">
              <label
                className="text-[10px] tracking-[0.2em] uppercase"
                style={{ color: '#6C6D6E', fontFamily: "'Alegreya SC', serif" }}
              >
                {label}
              </label>
              {editing ? (
                <input
                  type={key === 'email' ? 'email' : 'text'}
                  value={form[key] || ""}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  className="w-full px-3 py-2.5 text-sm outline-none transition-colors"
                  style={{
                    backgroundColor: '#1D1D1D',
                    border: '1px solid #6C6D6E',
                    color: '#FCFFFC',
                    fontFamily: "'Alegreya SC', serif",
                  }}
                  onFocus={e => (e.target.style.borderColor = '#FCFFFC')}
                  onBlur={e => (e.target.style.borderColor = '#6C6D6E')}
                />
              ) : (
                <div className="flex items-center gap-2">
                  <Icon size={14} style={{ color: '#6C6D6E' }} />
                  <span className="text-sm" style={{ color: '#FCFFFC' }}>{user[key] || "—"}</span>
                </div>
              )}
            </div>
          );
        })}

        {user.joined && (
          <p className="text-[10px] mt-1" style={{ color: '#6C6D6E', fontFamily: "'Alegreya SC', serif" }}>
            Member since {user.joined}
          </p>
        )}
      </div>
    </div>
  );
};

export default ProfileSection;