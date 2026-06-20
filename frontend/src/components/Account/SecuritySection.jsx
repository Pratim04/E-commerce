import React, { useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';

const SecuritySection = ({ onChangePassword }) => {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = () => {
    setError('');
    setSuccess(false);

    if (!form.current || !form.next || !form.confirm) {
      setError('Please fill in all fields.');
      return;
    }
    if (form.next.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (form.next !== form.confirm) {
      setError('New password and confirmation do not match.');
      return;
    }

    onChangePassword(form);
    setForm({ current: '', next: '', confirm: '' });
    setSuccess(true);
  };

  const fields = [
    { key: 'current', label: 'Current Password', show: showCurrent, toggle: () => setShowCurrent(s => !s) },
    { key: 'next',    label: 'New Password',     show: showNew,     toggle: () => setShowNew(s => !s) },
    { key: 'confirm', label: 'Confirm New Password', show: showNew, toggle: () => setShowNew(s => !s) },
  ];

  return (
    <div style={{ backgroundColor: '#1E1C17', border: '1px solid #2A2820' }}>
      {/* Section header */}
      <div
        className="flex items-center gap-2 px-5 py-4"
        style={{ borderBottom: '1px solid #2A2820' }}
      >
        <Lock size={15} style={{ color: '#C0202A' }} />
        <span
          className="text-[10px] tracking-[0.25em] uppercase"
          style={{ color: '#C9A84C', fontFamily: "'Space Mono', monospace" }}
        >
          Change Password
        </span>
      </div>

      {/* Fields */}
      <div className="p-5 flex flex-col gap-4 max-w-sm">
        {fields.map(({ key, label, show, toggle }) => (
          <div key={key} className="flex flex-col gap-1.5">
            <label
              className="text-[10px] tracking-[0.2em] uppercase"
              style={{ color: '#6B6760', fontFamily: "'Space Mono', monospace" }}
            >
              {label}
            </label>
            <div className="relative">
              <input
                type={show ? 'text' : 'password'}
                value={form[key]}
                onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                className="w-full px-3 py-2.5 pr-10 text-sm outline-none transition-colors"
                style={{
                  backgroundColor: '#181713',
                  border: '1px solid #3A3830',
                  color: '#F5F0E8',
                  fontFamily: "'Inter', sans-serif",
                }}
                onFocus={e => (e.target.style.borderColor = '#C9A84C')}
                onBlur={e => (e.target.style.borderColor = '#3A3830')}
              />
              <button
                type="button"
                onClick={toggle}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: '#6B6760' }}
              >
                {show ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
        ))}

        {error && (
          <p className="text-xs" style={{ color: '#C0202A', fontFamily: "'Space Mono', monospace" }}>
            {error}
          </p>
        )}
        {success && (
          <p className="text-xs" style={{ color: '#5B8C5A', fontFamily: "'Space Mono', monospace" }}>
            Password updated successfully.
          </p>
        )}

        <button
          onClick={handleSubmit}
          className="self-start px-5 py-2.5 text-xs font-semibold tracking-widest uppercase transition-opacity hover:opacity-90 mt-1"
          style={{ backgroundColor: '#C0202A', color: '#fff', fontFamily: "'Space Mono', monospace" }}
        >
          Update Password
        </button>
      </div>
    </div>
  );
};

export default SecuritySection;
