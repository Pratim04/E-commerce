import React, { useState } from 'react';
import { LogOut, AlertTriangle } from 'lucide-react';

const LogoutButton = ({ onLogout }) => {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div
        className="p-5 flex flex-col gap-4"
        style={{ backgroundColor: '#1E1C17', border: '1px solid #C0202A40' }}
      >
        <div className="flex items-center gap-2">
          <AlertTriangle size={15} style={{ color: '#C0202A' }} />
          <span className="text-sm" style={{ color: '#F5F0E8' }}>
            Are you sure you want to log out?
          </span>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setConfirming(false)}
            className="flex-1 py-2.5 text-xs font-semibold tracking-widest uppercase transition-colors hover:bg-[#2A2820]"
            style={{ border: '1px solid #3A3830', color: '#9A9690', fontFamily: "'Space Mono', monospace" }}
          >
            Cancel
          </button>
          <button
            onClick={onLogout}
            className="flex-1 py-2.5 text-xs font-semibold tracking-widest uppercase transition-opacity hover:opacity-90"
            style={{ backgroundColor: '#C0202A', color: '#fff', fontFamily: "'Space Mono', monospace" }}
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
      className="flex items-center justify-center gap-2 w-full py-3.5 text-xs font-semibold tracking-widest uppercase transition-colors hover:bg-[#C0202A18]"
      style={{ backgroundColor: '#1E1C17', border: '1px solid #C0202A40', color: '#C0202A', fontFamily: "'Space Mono', monospace" }}
    >
      <LogOut size={14} /> Log Out
    </button>
  );
};

export default LogoutButton;
