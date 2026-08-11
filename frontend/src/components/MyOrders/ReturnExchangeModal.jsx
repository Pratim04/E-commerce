import React, { useState } from 'react';
import { X, RefreshCw, PackageX, Wallet, Landmark, ChevronDown } from 'lucide-react';
import api from '../../services/api';
import { getOptimizedImage } from '../../utils/cloudinaryImage';

const RETURN_REASONS = [
  'Size doesn\u2019t fit',
  'Not as described',
  'Damaged / defective',
  'Changed my mind',
  'Wrong item received',
  'Other',
];

const fieldClass = (error) =>
  `w-full bg-brand-dark border text-brand-gold text-[13px] px-3 py-2.5 outline-none font-body box-border ${
    error ? 'border-brand-btn' : 'border-brand-muted'
  }`;

const labelClass = 'text-[10px] tracking-[0.25em] uppercase text-brand-gold font-body block mb-2';

// One row per order item — checkbox to include it, reason, and (for exchange)
// a size dropdown pulled from the product's available sizes.
// NOTE: #1E0A0A (selected-state background) has no matching brand token — kept as arbitrary value.
const ItemRow = ({ item, index, selected, onToggle, reason, onReason, mode, exchangeToSize, onExchangeSize, availableSizes }) => (
  <div
    className={`p-3 flex flex-col gap-2.5 transition-all duration-150 border ${
      selected ? 'border-brand-btn bg-[#1E0A0A]' : 'border-brand-muted bg-brand-dark'
    }`}
  >
    <label className="flex items-center gap-2.5 cursor-pointer">
      <input type="checkbox" checked={selected} onChange={() => onToggle(index)} className="w-4 h-4 accent-brand-btn flex-shrink-0" />
      <div className="w-10 h-10 flex-shrink-0 overflow-hidden bg-brand-dark border border-brand-muted">
        {item.image && <img src={getOptimizedImage(item.image, 200)} alt={item.name} className="w-full h-full object-cover" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="m-0 text-[13px] text-brand-gold whitespace-nowrap overflow-hidden text-ellipsis">{item.name}</p>
        <p className="mt-0.5 mb-0 text-[11px] text-brand-muted">Size {item.size || '—'} · Qty {item.quantity}</p>
      </div>
    </label>

    {selected && (
      <div className="flex flex-col gap-2 pl-[26px]">
        <select
          value={reason}
          onChange={(e) => onReason(index, e.target.value)}
          className={`${fieldClass(false)} py-2 px-2.5 text-xs`}
        >
          <option value="">Select a reason</option>
          {RETURN_REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>

        {mode === 'exchange' && (
          <select
            value={exchangeToSize}
            onChange={(e) => onExchangeSize(index, e.target.value)}
            className={`${fieldClass(false)} py-2 px-2.5 text-xs`}
          >
            <option value="">Exchange for size...</option>
            {(availableSizes || []).filter((s) => s !== item.size).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        )}
      </div>
    )}
  </div>
);

const ReturnExchangeModal = ({ order, exchangeableProductIds, productSizes, onSubmitted, onClose }) => {
  const [mode, setMode] = useState('return'); // 'return' | 'exchange'
  const [selected, setSelected] = useState({}); // index -> bool
  const [reasons, setReasons] = useState({});   // index -> string
  const [exchangeSizes, setExchangeSizes] = useState({}); // index -> string
  const [refundPreference, setRefundPreference] = useState(''); // 'refund' | 'wallet'
  const [upiId, setUpiId] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const items = order.items || [];
  const isCOD = order.paymentMethod === 'cod';

  // Only items on exchangeable products can be shown in exchange mode.
  const exchangeEligibleIndexes = items
    .map((it, i) => (exchangeableProductIds?.has(it.product?.toString?.() || it.product) ? i : null))
    .filter((i) => i !== null);

  const visibleIndexes = mode === 'exchange' ? exchangeEligibleIndexes : items.map((_, i) => i);

  const toggleItem = (index) => {
    setSelected((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const setReason = (index, value) => setReasons((prev) => ({ ...prev, [index]: value }));
  const setExchangeSize = (index, value) => setExchangeSizes((prev) => ({ ...prev, [index]: value }));

  const selectedIndexes = Object.keys(selected).filter((k) => selected[k]).map(Number);

  const handleSubmit = async () => {
    setError('');

    if (selectedIndexes.length === 0) {
      return setError('Select at least one item.');
    }
    for (const i of selectedIndexes) {
      if (!reasons[i]) return setError('Please select a reason for every selected item.');
      if (mode === 'exchange' && !exchangeSizes[i]) return setError('Please select an exchange size for every selected item.');
    }
    if (mode === 'return') {
      if (!refundPreference) return setError('Choose refund or wallet credit.');
      if (refundPreference === 'refund' && isCOD && !upiId.trim()) {
        return setError('Enter a UPI ID to receive your refund — this order was paid Cash on Delivery.');
      }
    }

    const payload = {
      orderId: order._id,
      type: mode,
      items: selectedIndexes.map((i) => ({
        product: items[i].product,
        size: items[i].size || '',
        quantity: items[i].quantity,
        reason: reasons[i],
        ...(mode === 'exchange' ? { exchangeToSize: exchangeSizes[i] } : {}),
      })),
      ...(mode === 'return' ? {
        refundPreference,
        ...(refundPreference === 'refund' && isCOD ? { customerUpiId: upiId.trim() } : {}),
      } : {}),
    };

    setSubmitting(true);
    try {
      const res = await api.post('/returns', payload);
      onSubmitted(res.data.return);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-lg flex flex-col bg-brand-dark border border-brand-muted max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 flex-shrink-0 border-b border-brand-muted">
          <div className="flex items-center gap-3">
            <RefreshCw size={18} className="text-brand-btn" />
            <span className="text-sm font-semibold tracking-widest uppercase text-brand-gold font-body">
              Return / Exchange
            </span>
          </div>
          <button onClick={onClose} className="text-brand-muted hover:text-brand-gold transition-colors"><X size={18} /></button>
        </div>

        <div className="overflow-y-auto px-6 py-5 flex flex-col gap-5">
          {/* Mode toggle */}
          <div className="flex gap-2">
            <button
              onClick={() => setMode('return')}
              className={`flex-1 py-2.5 text-xs font-semibold tracking-widest uppercase transition-all border font-body ${
                mode === 'return' ? 'bg-brand-btn border-brand-btn text-white' : 'bg-brand-dark border-brand-muted text-brand-muted'
              }`}
            >
              Return
            </button>
            <button
              onClick={() => setMode('exchange')}
              disabled={exchangeEligibleIndexes.length === 0}
              className={`flex-1 py-2.5 text-xs font-semibold tracking-widest uppercase transition-all border font-body ${
                exchangeEligibleIndexes.length === 0
                  ? 'bg-brand-dark border-brand-muted text-[#5A5548] cursor-not-allowed opacity-60'
                  : mode === 'exchange'
                  ? 'bg-brand-btn border-brand-btn text-white cursor-pointer'
                  : 'bg-brand-dark border-brand-muted text-brand-muted cursor-pointer'
              }`}
            >
              Exchange
            </button>
          </div>
          {mode === 'exchange' && exchangeEligibleIndexes.length === 0 && (
            <p className="text-xs text-brand-muted">None of the items in this order are eligible for exchange.</p>
          )}

          {/* Item selection */}
          <div className="flex flex-col gap-2">
            <label className={labelClass}>Select item(s)</label>
            <div className="flex flex-col gap-2">
              {visibleIndexes.map((i) => (
                <ItemRow
                  key={i}
                  index={i}
                  item={items[i]}
                  selected={!!selected[i]}
                  onToggle={toggleItem}
                  reason={reasons[i] || ''}
                  onReason={setReason}
                  mode={mode}
                  exchangeToSize={exchangeSizes[i] || ''}
                  onExchangeSize={setExchangeSize}
                  availableSizes={productSizes?.[items[i].product?.toString?.() || items[i].product] || []}
                />
              ))}
            </div>
          </div>

          {/* Refund preference — return mode only */}
          {mode === 'return' && selectedIndexes.length > 0 && (
            <div className="flex flex-col gap-2">
              <label className={labelClass}>How would you like to be paid back?</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setRefundPreference('refund')}
                  className={`flex-1 flex items-center gap-2 px-3 py-3 text-xs transition-all border font-body ${
                    refundPreference === 'refund' ? 'border-brand-btn bg-[#1E0A0A] text-brand-gold' : 'border-brand-muted bg-brand-dark text-brand-muted'
                  }`}
                >
                  <Landmark size={14} /> Refund {isCOD ? '(via UPI)' : '(original payment)'}
                </button>
                <button
                  onClick={() => setRefundPreference('wallet')}
                  className={`flex-1 flex items-center gap-2 px-3 py-3 text-xs transition-all border font-body ${
                    refundPreference === 'wallet' ? 'border-brand-btn bg-[#1E0A0A] text-brand-gold' : 'border-brand-muted bg-brand-dark text-brand-muted'
                  }`}
                >
                  <Wallet size={14} /> Store Wallet
                </button>
              </div>

              {refundPreference === 'refund' && isCOD && (
                <div className="mt-1">
                  <label className={labelClass}>Your UPI ID</label>
                  <input
                    type="text"
                    placeholder="yourname@upi"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className={fieldClass(false)}
                  />
                  <p className="text-[11px] mt-1.5 text-brand-muted">
                    This order was paid on delivery, so we'll send your refund directly to this UPI ID once the item is back with us.
                  </p>
                </div>
              )}
              {refundPreference === 'refund' && !isCOD && (
                <p className="text-[11px] text-brand-muted">
                  You'll be refunded to the same payment method used at checkout, once we receive the item.
                </p>
              )}
              {refundPreference === 'wallet' && (
                <p className="text-[11px] text-brand-muted">
                  Wallet balance will be credited once we receive the item, and can be used on any future order.
                </p>
              )}
            </div>
          )}

          {mode === 'exchange' && selectedIndexes.length > 0 && (
            <p className="text-xs flex items-start gap-2 text-brand-muted">
              <PackageX size={14} className="flex-shrink-0 mt-0.5" />
              We'll ship your new size once the original item is received back at our warehouse. No extra charge.
            </p>
          )}

          {error && <p className="text-xs text-brand-btn">{error}</p>}
        </div>

        <div className="flex gap-3 px-6 py-4 flex-shrink-0 border-t border-brand-muted">
          <button onClick={onClose} className="flex-1 py-3 text-xs font-semibold tracking-widest uppercase transition-colors hover:bg-brand-muted/[15%] border border-brand-muted text-brand-gold font-body">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className={`flex-1 py-3 text-xs font-semibold tracking-widest uppercase transition-opacity hover:opacity-90 text-white font-body ${
              submitting ? 'bg-brand-muted cursor-not-allowed' : 'bg-brand-btn cursor-pointer'
            }`}
          >
            {submitting ? 'Submitting...' : 'Submit Request'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReturnExchangeModal;