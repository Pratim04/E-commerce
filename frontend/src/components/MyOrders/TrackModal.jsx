import React from 'react';
import { X, Package, CheckCircle, Truck, MapPin, Home } from 'lucide-react';
import { getOptimizedImage } from '../../utils/cloudinaryImage';

const STEPS = [
  { key: 'placed',     label: 'Order Placed',  icon: Package },
  { key: 'confirmed',  label: 'Confirmed',     icon: CheckCircle },
  { key: 'processing', label: 'Processing',    icon: Package },
  { key: 'shipped',    label: 'Shipped',       icon: Truck },
  { key: 'delivered',  label: 'Delivered',     icon: Home },
];

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const TrackModal = ({ order, onClose }) => {
  const currentIndex = STEPS.findIndex(s => s.key === order.orderStatus);
  const items = order.items || [];
  const firstItem = items[0] || {};
  const shortId = '#' + order._id.slice(-8).toUpperCase();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-lg flex flex-col max-h-[90vh] overflow-hidden bg-brand-dark border border-brand-border" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 flex-shrink-0 border-b border-brand-border">
          <div>
            <p className="text-xs tracking-[0.25em] uppercase mb-0.5 text-brand-muted font-body">Tracking Order</p>
            <p className="text-sm font-semibold text-brand-gold font-body">{shortId}</p>
          </div>
          <button onClick={onClose} className="text-brand-muted hover:text-brand-gold transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 px-6 py-6 flex flex-col gap-6">
          {order.orderStatus === 'cancelled' ? (
            <div className="p-5 text-center bg-brand-dark border border-brand-btn">
              <p className="text-sm font-semibold text-brand-btn">This order was cancelled</p>
              {order.cancelReason && <p className="text-xs text-brand-muted mt-2 font-body">Reason: {order.cancelReason}</p>}
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 flex items-center justify-center flex-shrink-0 overflow-hidden bg-brand-dark border border-brand-border">
                  {firstItem.image ? (
                    <img src={getOptimizedImage(firstItem.image, 150)} alt={firstItem.name} className="w-full h-full object-cover" />
                  ) : (
                    <Package size={18} className="text-brand-gold" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-brand-gold font-display">
                    {firstItem.name}{items.length > 1 && ` +${items.length - 1} more`}
                  </p>
                  <p className="text-xs text-brand-muted font-body">Size {firstItem.size} · Qty {firstItem.quantity}</p>
                </div>
                <div className="ml-auto flex-shrink-0">
                  <span className="text-[9px] px-2.5 py-1 tracking-widest uppercase font-semibold bg-[#4A7FA5] border border-[#4A7FA5] text-[#4A7FA5] font-body">
                    {order.orderStatus}
                  </span>
                </div>
              </div>

              <div className="flex flex-col">
                <p className="text-[10px] tracking-[0.3em] uppercase mb-5 text-brand-gold font-body">Order Progress</p>
                <div className="flex flex-col gap-0">
                  {STEPS.map((step, i) => {
                    const Icon = step.icon;
                    const isDone = i <= currentIndex;
                    const isCurrent = i === currentIndex;
                    const isLast = i === STEPS.length - 1;
                    return (
                      <div key={step.key} className="flex gap-4">
                        <div className="flex flex-col items-center w-8">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300 border-[1.5px] ${
                              isDone ? 'bg-brand-muted border-brand-gold' : 'bg-brand-muted border-brand-muted'
                            } ${isCurrent ? 'bg-brand-gold' : ''}`}
                          >
                            <Icon size={14} className={isDone ? (isCurrent ? 'text-brand-dark' : 'text-brand-gold') : 'text-brand-muted'} />
                          </div>
                          {!isLast && <div className="w-px flex-1 my-1 min-h-[28px] bg-brand-muted" />}
                        </div>
                        <div className="flex flex-col pb-6">
                          <p className={`text-sm font-semibold leading-tight font-display ${isDone ? 'text-brand-gold' : 'text-brand-muted'}`}>
                            {step.label}
                            {isCurrent && (
                              <span className="ml-2 text-[9px] tracking-widest uppercase px-1.5 py-0.5 align-middle bg-brand-muted border border-brand-muted text-brand-gold font-body">
                                Current
                              </span>
                            )}
                          </p>
                          {i === 0 ? (
                            <p className="text-xs mt-0.5 text-brand-muted font-body">{formatDate(order.createdAt)}</p>
                          ) : isCurrent ? (
                            <p className="text-xs mt-0.5 text-brand-muted font-body">{formatDate(order.updatedAt)}</p>
                          ) : (
                            <p className="text-xs mt-0.5 text-brand-muted font-body">{isDone ? '' : 'Pending'}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="px-6 py-4 flex-shrink-0 border-t border-brand-border">
          <button onClick={onClose} className="w-full py-3 text-xs font-semibold tracking-widest uppercase transition-colors hover:bg-brand-muted/[15%] border border-brand-border text-brand-gold font-body">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default TrackModal;