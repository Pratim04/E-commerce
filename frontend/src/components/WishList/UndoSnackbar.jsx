import React from "react";

export default function UndoSnackbar({ removed, onUndo }) {
  return (
    <div
      className="fixed bottom-6 left-1/2 rounded-md px-5 py-3 flex items-center gap-4 z-[99] whitespace-nowrap bg-brand-muted border border-brand-muted transition-transform duration-300 ease-in-out shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
      style={{ transform: `translateX(-50%) translateY(${removed ? 0 : 80}px)` }}
    >
      <span className="text-[13px] text-brand-muted font-body">
        Removed{" "}
        <strong className="text-brand-gold">{removed?.name}</strong>
      </span>
      <button
        onClick={onUndo}
        className="text-xs font-bold text-brand-gold bg-transparent border-none cursor-pointer tracking-wide font-body"
      >
        UNDO
      </button>
    </div>
  );
}