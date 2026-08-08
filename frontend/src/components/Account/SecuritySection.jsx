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
    <div className="bg-brand-dark border border-brand-muted">

      {/* Header */}
      <div className="flex items-center gap-2 px-5 py-4 border-b border-brand-muted">
        <Lock size={15} className="text-brand-btn" />
        <span className="text-[10px] tracking-[0.25em] uppercase text-brand-gold font-body">
          {isGoogleUser ? 'Set Password' : 'Change Password'}
        </span>
      </div>

      <div className="p-5 flex flex-col gap-4 max-w-sm">

        {/* Info banner for Google users */}
        {isGoogleUser && (
          <div className="px-3.5 py-2.5 bg-brand-dark border border-[#4A7FA5]/25 rounded text-xs text-brand-muted leading-relaxed font-body">
            Your account was created with Google. Set a password here if you'd also like to log in with your email directly.
          </div>
        )}

        {/* Current password — only for local users */}
        {!isGoogleUser && (
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] tracking-[0.2em] uppercase text-brand-muted font-body">
              Current Password
            </label>
            <div className="relative">
              <input
                type={showCurrent ? 'text' : 'password'}
                value={form.current}
                onChange={e => setForm(f => ({ ...f, current: e.target.value }))}
                className="w-full px-3 py-2.5 pr-10 text-sm outline-none transition-colors bg-brand-dark border border-brand-muted text-brand-gold font-body focus:border-brand-gold"
              />
              <button type="button" onClick={() => setShowCurrent(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted">
                {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
        )}

        {/* New password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] tracking-[0.2em] uppercase text-brand-muted font-body">
            New Password
          </label>
          <div className="relative">
            <input
              type={showNew ? 'text' : 'password'}
              value={form.next}
              onChange={e => setForm(f => ({ ...f, next: e.target.value }))}
              className="w-full px-3 py-2.5 pr-10 text-sm outline-none transition-colors bg-brand-dark border border-brand-muted text-brand-gold font-body focus:border-brand-gold"
            />
            <button type="button" onClick={() => setShowNew(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted">
              {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        {/* Confirm password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] tracking-[0.2em] uppercase text-brand-muted font-body">
            Confirm Password
          </label>
          <div className="relative">
            <input
              type={showNew ? 'text' : 'password'}
              value={form.confirm}
              onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))}
              className="w-full px-3 py-2.5 pr-10 text-sm outline-none transition-colors bg-brand-dark border border-brand-muted text-brand-gold font-body focus:border-brand-gold"
            />
          </div>
        </div>

        {error && <p className="text-xs text-brand-btn font-body">{error}</p>}
        {success && <p className="text-xs text-brand-success font-body">✓ {success}</p>}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className={`self-start px-5 py-2.5 text-xs font-semibold tracking-widest uppercase transition-opacity hover:opacity-90 mt-1 text-white font-body disabled:cursor-not-allowed ${
            loading ? 'bg-brand-muted' : 'bg-brand-btn'
          }`}
        >
          {loading ? 'Saving...' : isGoogleUser ? 'Set Password' : 'Update Password'}
        </button>
      </div>
    </div>
  );
};

export default SecuritySection;