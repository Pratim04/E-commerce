import React from 'react';
import { X, ExternalLink, Package, CheckCircle, Circle, Truck, MapPin, Home } from 'lucide-react';

const STEP_ICONS = [Package, CheckCircle, Truck, MapPin, Home];

const TrackModal = ({ order, onClose }) => {
  const current = order.timeline.filter(t => t.done).length - 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg flex flex-col max-h-[90vh] overflow-hidden"
        style={{ backgroundColor: '#1E1C17', border: '1px solid #2A2820' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 flex-shrink-0"
          style={{ borderBottom: '1px solid #2A2820' }}
        >
          <div>
            <p
              className="text-xs tracking-[0.25em] uppercase mb-0.5"
              style={{ color: '#6B6760', fontFamily: "'Space Mono', monospace" }}
            >
              Tracking Order
            </p>
            <p
              className="text-sm font-semibold"
              style={{ color: '#C9A84C', fontFamily: "'Space Mono', monospace" }}
            >
              {order.id}
            </p>
          </div>
          <button onClick={onClose} style={{ color: '#6B6760' }} className="hover:text-[#F5F0E8] transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 px-6 py-6 flex flex-col gap-6">
          {/* Shiprocket ID */}
          {order.shiprocketId && (
            <div
              className="flex items-center justify-between p-4"
              style={{ backgroundColor: '#181713', border: '1px solid #2A2820' }}
            >
              <div>
                <p
                  className="text-[10px] tracking-[0.2em] uppercase mb-1"
                  style={{ color: '#6B6760', fontFamily: "'Space Mono', monospace" }}
                >
                  Shiprocket Tracking ID
                </p>
                <p
                  className="text-sm font-semibold"
                  style={{ color: '#F5F0E8', fontFamily: "'Space Mono', monospace" }}
                >
                  {order.shiprocketId}
                </p>
              </div>
              <a
                href={`https://shiprocket.co/tracking/${order.shiprocketId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs font-medium transition-opacity hover:opacity-80 px-3 py-2"
                style={{
                  color: '#C9A84C',
                  border: '1px solid #C9A84C40',
                  fontFamily: "'Space Mono', monospace",
                }}
              >
                Track Live <ExternalLink size={11} />
              </a>
            </div>
          )}

          {/* Product brief */}
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: '#181713', border: '1px solid #2A2820' }}
            >
              <Package size={18} style={{ color: '#C9A84C' }} />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#F5F0E8]" style={{ fontFamily: "'Playfair Display', serif" }}>
                {order.product.name}
              </p>
              <p className="text-xs text-[#6B6760]">
                Size {order.product.size} · {order.product.color} · Qty {order.product.qty}
              </p>
            </div>
            <div className="ml-auto flex-shrink-0">
              <span
                className="text-[9px] px-2.5 py-1 tracking-widest uppercase font-semibold"
                style={{
                  backgroundColor: '#4A7FA518',
                  border: '1px solid #4A7FA540',
                  color: '#4A7FA5',
                  fontFamily: "'Space Mono', monospace",
                }}
              >
                {order.status}
              </span>
            </div>
          </div>

          {/* Estimated delivery */}
          <div
            className="flex items-center justify-between px-4 py-3"
            style={{ backgroundColor: '#181713', border: '1px solid #2A2820' }}
          >
            <span className="text-xs text-[#6B6760]">Estimated Delivery</span>
            <span
              className="text-sm font-semibold"
              style={{ color: '#C9A84C', fontFamily: "'Space Mono', monospace" }}
            >
              {order.estimatedDelivery}
            </span>
          </div>

          {/* Timeline */}
          <div className="flex flex-col">
            <p
              className="text-[10px] tracking-[0.3em] uppercase mb-5"
              style={{ color: '#C9A84C', fontFamily: "'Space Mono', monospace" }}
            >
              Delivery Timeline
            </p>
            <div className="flex flex-col gap-0">
              {order.timeline.map((step, i) => {
                const Icon = STEP_ICONS[i] || Circle;
                const isCurrent = i === current;
                const isDone = step.done;
                const isLast = i === order.timeline.length - 1;

                return (
                  <div key={step.step} className="flex gap-4">
                    {/* Left — icon + line */}
                    <div className="flex flex-col items-center" style={{ width: 32 }}>
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300"
                        style={{
                          backgroundColor: isDone
                            ? isCurrent
                              ? '#C9A84C'
                              : '#C9A84C22'
                            : '#2A2820',
                          border: `1.5px solid ${isDone ? '#C9A84C' : '#3A3830'}`,
                        }}
                      >
                        <Icon
                          size={14}
                          style={{ color: isDone ? (isCurrent ? '#181713' : '#C9A84C') : '#3A3830' }}
                        />
                      </div>
                      {!isLast && (
                        <div
                          className="w-px flex-1 my-1"
                          style={{
                            backgroundColor: isDone && order.timeline[i + 1]?.done ? '#C9A84C60' : '#2A2820',
                            minHeight: 28,
                          }}
                        />
                      )}
                    </div>

                    {/* Right — label + date */}
                    <div className="flex flex-col pb-6">
                      <p
                        className="text-sm font-semibold leading-tight"
                        style={{
                          color: isDone ? '#F5F0E8' : '#3A3830',
                          fontFamily: "'Playfair Display', serif",
                        }}
                      >
                        {step.step}
                        {isCurrent && (
                          <span
                            className="ml-2 text-[9px] tracking-widest uppercase px-1.5 py-0.5 align-middle"
                            style={{
                              backgroundColor: '#C9A84C20',
                              border: '1px solid #C9A84C50',
                              color: '#C9A84C',
                              fontFamily: "'Space Mono', monospace",
                            }}
                          >
                            Current
                          </span>
                        )}
                      </p>
                      {step.date ? (
                        <p
                          className="text-xs mt-0.5"
                          style={{ color: '#6B6760', fontFamily: "'Space Mono', monospace" }}
                        >
                          {step.date}
                        </p>
                      ) : (
                        <p className="text-xs mt-0.5 text-[#3A3830]">Pending</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer close */}
        <div className="px-6 py-4 flex-shrink-0" style={{ borderTop: '1px solid #2A2820' }}>
          <button
            onClick={onClose}
            className="w-full py-3 text-xs font-semibold tracking-widest uppercase transition-colors hover:bg-[#2A2820]"
            style={{
              border: '1px solid #3A3830',
              color: '#9A9690',
              fontFamily: "'Space Mono', monospace",
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default TrackModal;
