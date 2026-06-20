import React, { useState } from 'react';
import { X, AlertTriangle, ChevronDown } from 'lucide-react';
import { CANCEL_REASONS } from './ordersData';

const CancelModal = ({ order, onConfirm, onClose }) => {
  const [reason, setReason] = useState('');
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);

  const handleConfirm = () => {
    if (!reason) { setError(true); return; }
    onConfirm(order.id, reason);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md flex flex-col"
        style={{ backgroundColor: '#1E1C17', border: '1px solid #2A2820' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: '1px solid #2A2820' }}
        >
          <div className="flex items-center gap-3">
            <AlertTriangle size={18} style={{ color: '#C0202A' }} />
            <span
              className="text-sm font-semibold tracking-widest uppercase"
              style={{ color: '#F5F0E8', fontFamily: "'Space Mono', monospace" }}
            >
              Cancel Order
            </span>
          </div>
          <button onClick={onClose} style={{ color: '#6B6760' }} className="hover:text-[#F5F0E8] transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-6 flex flex-col gap-5">
          {/* Order info */}
          <div className="p-4" style={{ backgroundColor: '#181713', border: '1px solid #2A2820' }}>
            <p
              className="text-[10px] tracking-[0.25em] uppercase mb-1"
              style={{ color: '#6B6760', fontFamily: "'Space Mono', monospace" }}
            >
              Order
            </p>
            <p
              className="text-sm font-semibold"
              style={{ color: '#C9A84C', fontFamily: "'Space Mono', monospace" }}
            >
              {order.id}
            </p>
            <p className="text-xs text-[#9A9690] mt-1">{order.product.name} · Size {order.product.size}</p>
          </div>

          {/* Warning */}
          <p className="text-sm text-[#9A9690] leading-relaxed">
            Are you sure you want to cancel this order? This action{' '}
            <span style={{ color: '#C0202A' }}>cannot be undone.</span>{' '}
            {order.payment.method !== 'COD' && 'A refund will be initiated within 3–5 business days.'}
          </p>

          {/* Reason dropdown */}
          <div className="flex flex-col gap-2">
            <label
              className="text-[10px] tracking-[0.25em] uppercase"
              style={{ color: '#C9A84C', fontFamily: "'Space Mono', monospace" }}
            >
              Reason for Cancellation *
            </label>
            <div className="relative">
              <button
                className="w-full flex items-center justify-between px-4 py-3 text-sm text-left transition-colors"
                style={{
                  backgroundColor: '#181713',
                  border: `1px solid ${error && !reason ? '#C0202A' : open ? '#C9A84C' : '#3A3830'}`,
                  color: reason ? '#F5F0E8' : '#6B6760',
                  fontFamily: "'Inter', sans-serif",
                }}
                onClick={() => { setOpen(o => !o); setError(false); }}
              >
                {reason || 'Select a reason'}
                <ChevronDown
                  size={15}
                  style={{ color: '#6B6760', transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
                />
              </button>
              {open && (
                <div
                  className="absolute top-full left-0 right-0 z-10 flex flex-col"
                  style={{ backgroundColor: '#1E1C17', border: '1px solid #3A3830', borderTop: 'none' }}
                >
                  {CANCEL_REASONS.map(r => (
                    <button
                      key={r}
                      className="px-4 py-3 text-sm text-left transition-colors hover:bg-[#2A2820]"
                      style={{ color: r === reason ? '#C9A84C' : '#C8C4BC' }}
                      onClick={() => { setReason(r); setOpen(false); }}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {error && !reason && (
              <p className="text-xs" style={{ color: '#C0202A', fontFamily: "'Space Mono', monospace" }}>
                Please select a reason.
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div
          className="flex gap-3 px-6 py-4"
          style={{ borderTop: '1px solid #2A2820' }}
        >
          <button
            onClick={onClose}
            className="flex-1 py-3 text-xs font-semibold tracking-widest uppercase transition-colors hover:bg-[#2A2820]"
            style={{
              border: '1px solid #3A3830',
              color: '#9A9690',
              fontFamily: "'Space Mono', monospace",
            }}
          >
            Keep Order
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 py-3 text-xs font-semibold tracking-widest uppercase transition-opacity hover:opacity-90"
            style={{
              backgroundColor: '#C0202A',
              color: '#fff',
              fontFamily: "'Space Mono', monospace",
            }}
          >
            Confirm Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default CancelModal;
