import React, { useState } from 'react';
import { X, AlertTriangle, ChevronDown } from 'lucide-react';
import { CANCEL_REASONS } from './ordersData';

const CancelModal = ({ order, onConfirm, onClose }) => {
  const [reason, setReason] = useState('');
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);
  const shortId = '#' + order._id.slice(-8).toUpperCase();
  const firstItem = order.items?.[0] || {};

  const handleConfirm = () => {
    if (!reason) { setError(true); return; }
    onConfirm(order._id, reason);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md flex flex-col bg-brand-dark border border-brand-muted" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-brand-muted">
          <div className="flex items-center gap-3">
            <AlertTriangle size={18} className="text-brand-btn" />
            <span className="text-sm font-semibold tracking-widest uppercase text-brand-gold font-body">Cancel Order</span>
          </div>
          <button onClick={onClose} className="text-brand-muted hover:text-brand-gold transition-colors"><X size={18} /></button>
        </div>

        <div className="px-6 py-6 flex flex-col gap-5">
          <div className="p-4 bg-brand-dark border border-brand-muted">
            <p className="text-[10px] tracking-[0.25em] uppercase mb-1 text-brand-muted font-body">Order</p>
            <p className="text-sm font-semibold text-brand-gold font-body">{shortId}</p>
            <p className="text-xs text-brand-muted mt-1">{firstItem.name} · Size {firstItem.size}{order.items.length > 1 && ` +${order.items.length - 1} more`}</p>
          </div>

          <p className="text-sm text-brand-muted leading-relaxed">
            Are you sure you want to cancel this order? This action <span className="text-brand-btn">cannot be undone.</span>{' '}
            {order.paymentMethod === 'razorpay' && order.paymentStatus === 'paid' && 'A refund will be initiated within 3–5 business days.'}
          </p>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] tracking-[0.25em] uppercase text-brand-gold font-body">Reason for Cancellation *</label>
            <div className="relative">
              <button
                className={`w-full flex items-center justify-between px-4 py-3 text-sm text-left transition-colors bg-brand-dark font-body border ${
                  error && !reason
                    ? 'border-brand-btn'
                    : open
                    ? 'border-brand-gold'
                    : 'border-brand-muted'
                } ${reason ? 'text-brand-gold' : 'text-brand-muted'}`}
                onClick={() => { setOpen(o => !o); setError(false); }}
              >
                {reason || 'Select a reason'}
                <ChevronDown size={15} className={`text-brand-muted transition-transform duration-200 ${open ? 'rotate-180' : 'rotate-0'}`} />
              </button>
              {open && (
                <div className="absolute top-full left-0 right-0 z-10 flex flex-col bg-brand-dark border border-t-0 border-brand-muted">
                  {CANCEL_REASONS.map(r => (
                    <button key={r} className={`px-4 py-3 text-sm text-left transition-colors hover:bg-brand-muted/[15%] ${r === reason ? 'text-brand-gold' : 'text-brand-muted hover:text-brand-gold'}`} onClick={() => { setReason(r); setOpen(false); }}>
                      {r}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {error && !reason && <p className="text-xs text-brand-btn font-body">Please select a reason.</p>}
          </div>
        </div>

        <div className="flex gap-3 px-6 py-4 border-t border-brand-muted">
          <button onClick={onClose} className="flex-1 py-3 text-xs font-semibold tracking-widest uppercase transition-colors hover:bg-brand-muted/[15%] border border-brand-muted text-brand-gold font-body">Keep Order</button>
          <button onClick={handleConfirm} className="flex-1 py-3 text-xs font-semibold tracking-widest uppercase transition-opacity hover:opacity-90 bg-brand-btn text-white font-body">Confirm Cancel</button>
        </div>
      </div>
    </div>
  );
};

export default CancelModal;