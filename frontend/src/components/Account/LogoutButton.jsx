import React, { useState } from 'react';
import { LogOut, AlertTriangle } from 'lucide-react';

const LogoutButton = ({ onLogout }) => {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className="p-5 flex flex-col gap-4 bg-brand-dark border border-brand-btn">
        <div className="flex items-center gap-2">
          <AlertTriangle size={15} className="text-brand-btn" />
          <span className="text-sm text-brand-gold">
            Are you sure you want to log out?
          </span>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setConfirming(false)}
            className="flex-1 py-2.5 text-xs font-semibold tracking-widest uppercase transition-colors hover:bg-brand-muted hover:text-brand-dark border border-brand-border text-brand-muted font-body">
            Cancel
          </button>
          <button
            onClick={onLogout}
            className="flex-1 py-2.5 text-xs font-semibold tracking-widest uppercase transition-opacity hover:opacity-90 bg-brand-btn text-white font-body"
          >
            Log Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="flex items-center justify-center gap-2 w-full py-3.5 text-xs font-semibold tracking-widest uppercase transition-colors hover:bg-brand-btn bg-brand-dark border border-brand-btn text-brand-cream font-body"
    >
      <LogOut size={14} /> Log Out
    </button>
  );
};

export default LogoutButton;