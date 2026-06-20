import React, { useState, useMemo } from 'react';
import { Search, ShoppingBag, X } from 'lucide-react';
import { MOCK_ORDERS } from './ordersData';
import OrderCard from './OrderCard';
import CancelModal from './CancelModal';
import TrackModal from './TrackModal';

const FILTERS = ['All', 'Active', 'Delivered', 'Cancelled'];

const ACTIVE_STATUSES = ['Placed', 'Confirmed', 'Shipped', 'Out for Delivery'];

const EmptyState = ({ hasFilter }) => (
  <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
    <svg viewBox="0 0 160 160" width="120" height="120" xmlns="http://www.w3.org/2000/svg" className="mb-6 opacity-60">
      <defs>
        <radialGradient id="eg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C0202A" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#C0202A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="80" cy="80" r="70" fill="url(#eg)" />
      <rect x="38" y="48" width="84" height="80" rx="4" fill="#252018" stroke="#3A3830" strokeWidth="1.5" />
      <line x1="52" y1="70" x2="108" y2="70" stroke="#3A3830" strokeWidth="1.5" />
      <line x1="52" y1="84" x2="90"  y2="84" stroke="#3A3830" strokeWidth="1.5" />
      <line x1="52" y1="98" x2="80"  y2="98" stroke="#3A3830" strokeWidth="1.5" />
      <circle cx="80" cy="40" r="14" fill="#1E1C17" stroke="#C0202A" strokeWidth="1.5" strokeOpacity="0.5" />
      <path d="M73 40 L78 45 L87 35" stroke="#C9A84C" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
    <h3
      className="text-xl font-bold text-[#F5F0E8] mb-2"
      style={{ fontFamily: "'Playfair Display', serif" }}
    >
      {hasFilter ? 'No orders found' : 'No orders yet'}
    </h3>
    <p className="text-sm text-[#6B6760] mb-6 max-w-xs leading-relaxed">
      {hasFilter
        ? 'Try a different filter or search term.'
        : "You haven't placed any orders yet. Start exploring our collection!"}
    </p>
    {!hasFilter && (
      <a
        href="/"
        className="px-6 py-3 text-xs font-semibold tracking-widest uppercase transition-opacity hover:opacity-90"
        style={{ backgroundColor: '#C0202A', color: '#fff', fontFamily: "'Space Mono', monospace" }}
      >
        Shop Now
      </a>
    )}
  </div>
);

const MyOrders = () => {
  const [orders, setOrders]           = useState(MOCK_ORDERS);
  const [filter, setFilter]           = useState('All');
  const [search, setSearch]           = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [trackTarget, setTrackTarget]   = useState(null);

  const filtered = useMemo(() => {
    return orders.filter(o => {
      const matchesFilter =
        filter === 'All'       ? true :
        filter === 'Active'    ? ACTIVE_STATUSES.includes(o.status) :
        filter === 'Delivered' ? o.status === 'Delivered' :
        filter === 'Cancelled' ? o.status === 'Cancelled' : true;

      const q = search.trim().toLowerCase();
      const matchesSearch = !q ||
        o.id.toLowerCase().includes(q) ||
        o.product.name.toLowerCase().includes(q);

      return matchesFilter && matchesSearch;
    });
  }, [orders, filter, search]);

  const handleConfirmCancel = (orderId, reason) => {
    setOrders(prev =>
      prev.map(o =>
        o.id === orderId
          ? { ...o, status: 'Cancelled', cancelReason: reason, estimatedDelivery: '—',
              refundStatus: o.payment.method !== 'COD' ? 'Refund Initiated — 3–5 business days' : null }
          : o
      )
    );
  };

  return (
    <div style={{ backgroundColor: '#181713', minHeight: '100vh' }}>
      {/* Page header */}
      <div
        className="px-4 sm:px-6 pt-16 pb-6"
        style={{ borderBottom: '1px solid #2A2820', backgroundColor: '#141310' }}
      >
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-px" style={{ backgroundColor: '#C0202A' }} />
            <span
              className="text-[10px] tracking-[0.35em] uppercase"
              style={{ color: '#C0202A', fontFamily: "'Space Mono', monospace" }}
            >
              Account
            </span>
          </div>
          <h1
            className="text-3xl sm:text-4xl font-bold text-[#F5F0E8]"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            My Orders
          </h1>
          <p className="text-sm text-[#6B6760] mt-1">
            {orders.length} order{orders.length !== 1 ? 's' : ''} placed
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="px-4 sm:px-6 py-5 sticky top-0 z-20" style={{ backgroundColor: '#181713', borderBottom: '1px solid #2A2820' }}>
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#6B6760' }} />
            <input
              type="text"
              placeholder="Search by order ID or product name..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-9 py-2.5 text-sm outline-none transition-colors"
              style={{
                backgroundColor: '#1E1C17',
                border: '1px solid #3A3830',
                color: '#F5F0E8',
                fontFamily: "'Inter', sans-serif",
              }}
              onFocus={e => (e.target.style.borderColor = '#C9A84C')}
              onBlur={e => (e.target.style.borderColor = '#3A3830')}
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: '#6B6760' }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Filter tabs */}
          <div className="flex gap-1 flex-wrap">
            {FILTERS.map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="px-3 py-2 text-[10px] font-semibold tracking-widest uppercase transition-all duration-200"
                style={{
                  backgroundColor: filter === f ? '#C0202A' : '#1E1C17',
                  border: `1px solid ${filter === f ? '#C0202A' : '#3A3830'}`,
                  color: filter === f ? '#fff' : '#9A9690',
                  fontFamily: "'Space Mono', monospace",
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Orders list */}
      <div className="px-4 sm:px-6 py-6">
        <div className="max-w-4xl mx-auto flex flex-col gap-4">
          {filtered.length === 0 ? (
            <EmptyState hasFilter={filter !== 'All' || search.trim() !== ''} />
          ) : (
            filtered.map(order => (
              <OrderCard
                key={order.id}
                order={order}
                onCancel={o => setCancelTarget(o)}
                onTrack={o => setTrackTarget(o)}
              />
            ))
          )}
        </div>
      </div>

      {/* Back to shop link */}
      <div className="px-4 sm:px-6 pb-12 flex justify-center">
        <a
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium tracking-widest uppercase transition-opacity hover:opacity-70"
          style={{ color: '#6B6760', fontFamily: "'Space Mono', monospace" }}
        >
          <ShoppingBag size={13} />
          Continue Shopping
        </a>
      </div>

      {/* Modals */}
      {cancelTarget && (
        <CancelModal
          order={cancelTarget}
          onConfirm={handleConfirmCancel}
          onClose={() => setCancelTarget(null)}
        />
      )}
      {trackTarget && (
        <TrackModal
          order={trackTarget}
          onClose={() => setTrackTarget(null)}
        />
      )}
    </div>
  );
};

export default MyOrders;
