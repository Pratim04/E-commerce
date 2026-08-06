import React, { useState } from 'react';
import { LogOut, AlertTriangle } from 'lucide-react';

const LogoutButton = ({ onLogout }) => {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div
        className="p-5 flex flex-col gap-4"
        style={{ backgroundColor: '#1D1D1D', border: '1px solid #C0202A40' }}
      >
        <div className="flex items-center gap-2">
          <AlertTriangle size={15} style={{ color: '#C0202A' }} />
          <span className="text-sm" style={{ color: '#FCFFFC' }}>
            Are you sure you want to log out?
          </span>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setConfirming(false)}
            className="flex-1 py-2.5 text-xs font-semibold tracking-widest uppercase transition-colors hover:bg-[#6C6D6E]"
            style={{ border: '1px solid #6C6D6E', color: '#6C6D6E', fontFamily: "'Alegreya SC', serif" }}
          >
            Cancel
          </button>
          <button
            onClick={onLogout}
            className="flex-1 py-2.5 text-xs font-semibold tracking-widest uppercase transition-opacity hover:opacity-90"
            style={{ backgroundColor: '#C0202A', color: '#fff', fontFamily: "'Alegreya SC', serif" }}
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
      style={{ backgroundColor: '#1D1D1D', border: '1px solid #C0202A40', color: '#C0202A', fontFamily: "'Alegreya SC', serif" }}
    >
      <LogOut size={14} /> Log Out
    </button>
  );
};

export default LogoutButton;
