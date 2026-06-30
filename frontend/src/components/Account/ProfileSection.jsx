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
    <div style={{ backgroundColor: '#1E1C17', border: '1px solid #2A2820' }}>
      {/* Section header */}
      <div
        className="flex items-center justify-between px-5 py-4"
        style={{ borderBottom: '1px solid #2A2820' }}
      >
        <div className="flex items-center gap-2">
          <User size={15} style={{ color: '#C0202A' }} />
          <span
            className="text-[10px] tracking-[0.25em] uppercase"
            style={{ color: '#C9A84C', fontFamily: "'Space Mono', monospace" }}
          >
            Profile Information
          </span>
        </div>
        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            className="flex items-center gap-1.5 text-xs font-medium transition-opacity hover:opacity-80"
            style={{ color: '#C9A84C', fontFamily: "'Space Mono', monospace" }}
          >
            <Edit2 size={12} /> Edit
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              className="flex items-center gap-1 text-xs font-medium transition-opacity hover:opacity-80"
              style={{ color: '#5B8C5A', fontFamily: "'Space Mono', monospace" }}
            >
              <Check size={13} /> Save
            </button>
            <button
              onClick={handleCancel}
              className="flex items-center gap-1 text-xs font-medium transition-opacity hover:opacity-80"
              style={{ color: '#6B6760', fontFamily: "'Space Mono', monospace" }}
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
                style={{ color: '#6B6760', fontFamily: "'Space Mono', monospace" }}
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
                    backgroundColor: '#181713',
                    border: '1px solid #3A3830',
                    color: '#F5F0E8',
                    fontFamily: "'Inter', sans-serif",
                  }}
                  onFocus={e => (e.target.style.borderColor = '#C9A84C')}
                  onBlur={e => (e.target.style.borderColor = '#3A3830')}
                />
              ) : (
                <div className="flex items-center gap-2">
                  <Icon size={14} style={{ color: '#6B6760' }} />
                  <span className="text-sm" style={{ color: '#F5F0E8' }}>{user[key] || "—"}</span>
                </div>
              )}
            </div>
          );
        })}

        {user.joined && (
          <p className="text-[10px] mt-1" style={{ color: '#3A3830', fontFamily: "'Space Mono', monospace" }}>
            Member since {user.joined}
          </p>
        )}
      </div>
    </div>
  );
};

export default ProfileSection;