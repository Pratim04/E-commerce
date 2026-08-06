import React, { useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const SecuritySection = () => {
  const { user, setUser } = useAuth();
  const isGoogleUser = user?.authProvider === "google";

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    setSuccess('');

    if (!form.next || !form.confirm) { setError('Please fill in all fields.'); return; }
    if (form.next.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (form.next !== form.confirm) { setError('Passwords do not match.'); return; }
    if (!isGoogleUser && !form.current) { setError('Please enter your current password.'); return; }

    setLoading(true);
    try {
      if (isGoogleUser) {
        const res = await api.put('/auth/set-password', { newPassword: form.next });
        // Update localStorage and user state so UI switches to change-password mode
        const updatedUser = { ...user, authProvider: res.data.authProvider || 'local' };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setSuccess('Password set! You can now also log in with your email and password.');
      } else {
        await api.put('/auth/change-password', {
          currentPassword: form.current,
          newPassword: form.next,
        });
        setSuccess('Password updated successfully.');
      }
      setForm({ current: '', next: '', confirm: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1D1D1D', border: '1px solid #6C6D6E' }}>

      {/* Header */}
      <div className="flex items-center gap-2 px-5 py-4" style={{ borderBottom: '1px solid #6C6D6E' }}>
        <Lock size={15} style={{ color: '#C0202A' }} />
        <span className="text-[10px] tracking-[0.25em] uppercase" style={{ color: '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}>
          {isGoogleUser ? 'Set Password' : 'Change Password'}
        </span>
      </div>

      <div className="p-5 flex flex-col gap-4 max-w-sm">

        {/* Info banner for Google users */}
        {isGoogleUser && (
          <div style={{ padding: '10px 14px', background: '#1D1D1D', border: '1px solid #4A7FA540', borderRadius: 4, fontSize: 12, color: '#6C6D6E', lineHeight: 1.6 }}>
            Your account was created with Google. Set a password here if you'd also like to log in with your email directly.
          </div>
        )}

        {/* Current password — only for local users */}
        {!isGoogleUser && (
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] tracking-[0.2em] uppercase" style={{ color: '#6C6D6E', fontFamily: "'Alegreya SC', serif" }}>
              Current Password
            </label>
            <div className="relative">
              <input
                type={showCurrent ? 'text' : 'password'}
                value={form.current}
                onChange={e => setForm(f => ({ ...f, current: e.target.value }))}
                className="w-full px-3 py-2.5 pr-10 text-sm outline-none transition-colors"
                style={{ backgroundColor: '#1D1D1D', border: '1px solid #6C6D6E', color: '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}
                onFocus={e => (e.target.style.borderColor = '#FCFFFC')}
                onBlur={e => (e.target.style.borderColor = '#6C6D6E')}
              />
              <button type="button" onClick={() => setShowCurrent(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: '#6C6D6E' }}>
                {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
        )}

        {/* New password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] tracking-[0.2em] uppercase" style={{ color: '#6C6D6E', fontFamily: "'Alegreya SC', serif" }}>
            New Password
          </label>
          <div className="relative">
            <input
              type={showNew ? 'text' : 'password'}
              value={form.next}
              onChange={e => setForm(f => ({ ...f, next: e.target.value }))}
              className="w-full px-3 py-2.5 pr-10 text-sm outline-none transition-colors"
              style={{ backgroundColor: '#1D1D1D', border: '1px solid #6C6D6E', color: '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}
              onFocus={e => (e.target.style.borderColor = '#FCFFFC')}
              onBlur={e => (e.target.style.borderColor = '#6C6D6E')}
            />
            <button type="button" onClick={() => setShowNew(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: '#6C6D6E' }}>
              {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        {/* Confirm password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] tracking-[0.2em] uppercase" style={{ color: '#6C6D6E', fontFamily: "'Alegreya SC', serif" }}>
            Confirm Password
          </label>
          <div className="relative">
            <input
              type={showNew ? 'text' : 'password'}
              value={form.confirm}
              onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))}
              className="w-full px-3 py-2.5 pr-10 text-sm outline-none transition-colors"
              style={{ backgroundColor: '#1D1D1D', border: '1px solid #6C6D6E', color: '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}
              onFocus={e => (e.target.style.borderColor = '#FCFFFC')}
              onBlur={e => (e.target.style.borderColor = '#6C6D6E')}
            />
          </div>
        </div>

        {error && <p className="text-xs" style={{ color: '#C0202A', fontFamily: "'Alegreya SC', serif" }}>{error}</p>}
        {success && <p className="text-xs" style={{ color: '#5B8C5A', fontFamily: "'Alegreya SC', serif" }}>✓ {success}</p>}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="self-start px-5 py-2.5 text-xs font-semibold tracking-widest uppercase transition-opacity hover:opacity-90 mt-1"
          style={{ backgroundColor: loading ? '#6C6D6E' : '#C0202A', color: '#fff', fontFamily: "'Alegreya SC', serif", cursor: loading ? 'not-allowed' : 'pointer' }}
        >
          {loading ? 'Saving...' : isGoogleUser ? 'Set Password' : 'Update Password'}
        </button>
      </div>
    </div>
  );
};

export default SecuritySection;