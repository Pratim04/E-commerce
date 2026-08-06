import React from 'react';
import { X, Package, CheckCircle, Truck, MapPin, Home } from 'lucide-react';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }} onClick={onClose}>
      <div className="w-full max-w-lg flex flex-col max-h-[90vh] overflow-hidden" style={{ backgroundColor: '#1D1D1D', border: '1px solid #6C6D6E' }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 flex-shrink-0" style={{ borderBottom: '1px solid #6C6D6E' }}>
          <div>
            <p className="text-xs tracking-[0.25em] uppercase mb-0.5" style={{ color: '#6C6D6E', fontFamily: "'Alegreya SC', serif" }}>Tracking Order</p>
            <p className="text-sm font-semibold" style={{ color: '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}>{shortId}</p>
          </div>
          <button onClick={onClose} style={{ color: '#6C6D6E' }} className="hover:text-[#FCFFFC] transition-colors"><X size={18} /></button>
        </div>

        <div className="overflow-y-auto flex-1 px-6 py-6 flex flex-col gap-6">
          {order.orderStatus === 'cancelled' ? (
            <div className="p-5 text-center" style={{ backgroundColor: '#1D1D1D', border: '1px solid #C0202A40' }}>
              <p className="text-sm font-semibold" style={{ color: '#C0202A' }}>This order was cancelled</p>
              {order.cancelReason && <p className="text-xs text-[#6C6D6E] mt-2">Reason: {order.cancelReason}</p>}
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 flex items-center justify-center flex-shrink-0 overflow-hidden" style={{ backgroundColor: '#1D1D1D', border: '1px solid #6C6D6E' }}>
                  {firstItem.image ? <img src={firstItem.image} alt={firstItem.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Package size={18} style={{ color: '#FCFFFC' }} />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#FCFFFC]" style={{ fontFamily: "'Prata', serif" }}>
                    {firstItem.name}{items.length > 1 && ` +${items.length - 1} more`}
                  </p>
                  <p className="text-xs text-[#6C6D6E]">Size {firstItem.size} · Qty {firstItem.quantity}</p>
                </div>
                <div className="ml-auto flex-shrink-0">
                  <span className="text-[9px] px-2.5 py-1 tracking-widest uppercase font-semibold" style={{ backgroundColor: '#4A7FA518', border: '1px solid #4A7FA540', color: '#4A7FA5', fontFamily: "'Alegreya SC', serif" }}>
                    {order.orderStatus}
                  </span>
                </div>
              </div>

              <div className="flex flex-col">
                <p className="text-[10px] tracking-[0.3em] uppercase mb-5" style={{ color: '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}>Order Progress</p>
                <div className="flex flex-col gap-0">
                  {STEPS.map((step, i) => {
                    const Icon = step.icon;
                    const isDone = i <= currentIndex;
                    const isCurrent = i === currentIndex;
                    const isLast = i === STEPS.length - 1;
                    return (
                      <div key={step.key} className="flex gap-4">
                        <div className="flex flex-col items-center" style={{ width: 32 }}>
                          <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300"
                            style={{ backgroundColor: isDone ? (isCurrent ? '#FCFFFC' : '#6C6D6E22') : '#6C6D6E', border: `1.5px solid ${isDone ? '#FCFFFC' : '#6C6D6E'}` }}>
                            <Icon size={14} style={{ color: isDone ? (isCurrent ? '#1D1D1D' : '#FCFFFC') : '#6C6D6E' }} />
                          </div>
                          {!isLast && <div className="w-px flex-1 my-1" style={{ backgroundColor: i < currentIndex ? '#6C6D6E60' : '#6C6D6E', minHeight: 28 }} />}
                        </div>
                        <div className="flex flex-col pb-6">
                          <p className="text-sm font-semibold leading-tight" style={{ color: isDone ? '#FCFFFC' : '#6C6D6E', fontFamily: "'Prata', serif" }}>
                            {step.label}
                            {isCurrent && (
                              <span className="ml-2 text-[9px] tracking-widest uppercase px-1.5 py-0.5 align-middle" style={{ backgroundColor: '#6C6D6E20', border: '1px solid #6C6D6E50', color: '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}>Current</span>
                            )}
                          </p>
                          {i === 0 ? (
                            <p className="text-xs mt-0.5" style={{ color: '#6C6D6E', fontFamily: "'Alegreya SC', serif" }}>{formatDate(order.createdAt)}</p>
                          ) : isCurrent ? (
                            <p className="text-xs mt-0.5" style={{ color: '#6C6D6E', fontFamily: "'Alegreya SC', serif" }}>{formatDate(order.updatedAt)}</p>
                          ) : (
                            <p className="text-xs mt-0.5 text-[#6C6D6E]">{isDone ? '' : 'Pending'}</p>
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

        <div className="px-6 py-4 flex-shrink-0" style={{ borderTop: '1px solid #6C6D6E' }}>
          <button onClick={onClose} className="w-full py-3 text-xs font-semibold tracking-widest uppercase transition-colors hover:bg-[#6C6D6E]" style={{ border: '1px solid #6C6D6E', color: '#6C6D6E', fontFamily: "'Alegreya SC', serif" }}>Close</button>
        </div>
      </div>
    </div>
  );
};

export default TrackModal;