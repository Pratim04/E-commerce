import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Search, ShoppingBag, X, Package } from 'lucide-react';
import api from '../../services/api';
import { useSearch } from '../../hooks/useSearch';
import OrderCard from './OrderCard';
import CancelModal from './CancelModal';
import TrackModal from './TrackModal';

const FILTERS = ['All', 'Active', 'Delivered', 'Cancelled'];
const ACTIVE_STATUSES = ['placed', 'confirmed', 'processing', 'shipped'];
const MAX_SUGGESTIONS = 5;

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
      <rect x="38" y="48" width="84" height="80" rx="4" fill="#252018" stroke="#6C6D6E" strokeWidth="1.5" />
      <line x1="52" y1="70" x2="108" y2="70" stroke="#6C6D6E" strokeWidth="1.5" />
      <line x1="52" y1="84" x2="90"  y2="84" stroke="#6C6D6E" strokeWidth="1.5" />
      <line x1="52" y1="98" x2="80"  y2="98" stroke="#6C6D6E" strokeWidth="1.5" />
      <circle cx="80" cy="40" r="14" fill="#1D1D1D" stroke="#C0202A" strokeWidth="1.5" strokeOpacity="0.5" />
      <path d="M73 40 L78 45 L87 35" stroke="#FCFFFC" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
    <h3 className="text-xl font-bold text-[#FCFFFC] mb-2" style={{ fontFamily: "'Prata', serif" }}>
      {hasFilter ? 'No orders found' : 'No orders yet'}
    </h3>
    <p className="text-sm text-[#6C6D6E] mb-6 max-w-xs leading-relaxed">
      {hasFilter ? 'Try a different filter or search term.' : "You haven't placed any orders yet. Start exploring our collection!"}
    </p>
    {!hasFilter && (
      <a href="/" className="px-6 py-3 text-xs font-semibold tracking-widest uppercase transition-opacity hover:opacity-90" style={{ backgroundColor: '#C0202A', color: '#fff', fontFamily: "'Alegreya SC', serif" }}>
        Shop Now
      </a>
    )}
  </div>
);

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [trackTarget, setTrackTarget] = useState(null);
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [highlightedId, setHighlightedId] = useState(null);
  const searchBoxRef = useRef(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get("/orders/my");
        setOrders(res.data.orders);
      } catch (err) {
        console.error("Failed to fetch orders:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const statusFiltered = useMemo(() => {
    return orders.filter(o =>
      filter === 'All'       ? true :
      filter === 'Active'    ? ACTIVE_STATUSES.includes(o.orderStatus) :
      filter === 'Delivered' ? o.orderStatus === 'delivered' :
      filter === 'Cancelled' ? o.orderStatus === 'cancelled' : true
    );
  }, [orders, filter]);

  const filtered = useSearch(statusFiltered, search, [
    '_id',
    (o) => o.items.map(item => item.name).join(' '),
  ]);

  // Live suggestions search across ALL orders, regardless of the active status
  // filter chip — so a user can find a cancelled order while "Active" is selected.
  const suggestions = useSearch(orders, search, [
    '_id',
    (o) => o.items.map(item => item.name).join(' '),
  ]).slice(0, MAX_SUGGESTIONS);
  const showSuggestions = searchFocused && search.trim().length > 0;

  useEffect(() => {
    const onClickOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const jumpToOrder = (order) => {
    setFilter('All'); // ensure the order is visible regardless of the status chip
    setSearchFocused(false);
    setActiveIndex(-1);
    setHighlightedId(order._id);
    // Wait a tick for the (possibly newly-unfiltered) list to render, then scroll
    setTimeout(() => {
      document.getElementById(`order-${order._id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
    setTimeout(() => setHighlightedId(null), 2000);
  };

  const handleSearchKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(i => (i + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(i => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = activeIndex >= 0 ? suggestions[activeIndex] : suggestions[0];
      if (target) jumpToOrder(target);
    } else if (e.key === 'Escape') {
      setSearchFocused(false);
    }
  };

  const handleConfirmCancel = async (orderId, reason) => {
    try {
      const res = await api.put(`/orders/${orderId}/cancel`, { reason });
      setOrders(prev => prev.map(o => (o._id === orderId ? res.data.order : o)));
    } catch (err) {
      console.error("Failed to cancel order:", err);
    }
  };

  if (loading) {
    return (
      <div style={{ backgroundColor: '#1D1D1D', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: '#6C6D6E', fontFamily: "'Alegreya SC', serif" }}>Loading your orders...</p>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: '#1D1D1D', minHeight: '100vh' }}>
      <div className="px-4 sm:px-6 pt-16 pb-6" style={{ borderBottom: '1px solid #6C6D6E', backgroundColor: '#141310' }}>
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-px" style={{ backgroundColor: '#C0202A' }} />
            <span className="text-[10px] tracking-[0.35em] uppercase" style={{ color: '#C0202A', fontFamily: "'Alegreya SC', serif" }}>Account</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#FCFFFC]" style={{ fontFamily: "'Prata', serif" }}>My Orders</h1>
          <p className="text-sm text-[#6C6D6E] mt-1">{orders.length} order{orders.length !== 1 ? 's' : ''} placed</p>
        </div>
      </div>

      <div className="px-4 sm:px-6 py-5 sticky top-0 z-20" style={{ backgroundColor: '#1D1D1D', borderBottom: '1px solid #6C6D6E' }}>
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1" ref={searchBoxRef}>
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#6C6D6E' }} />
            <input
              type="text"
              placeholder="Search by order ID or product name..."
              value={search}
              onChange={e => { setSearch(e.target.value); setActiveIndex(-1); }}
              onFocus={e => { setSearchFocused(true); e.target.style.borderColor = '#FCFFFC'; }}
              onBlur={e => (e.target.style.borderColor = '#6C6D6E')}
              onKeyDown={handleSearchKeyDown}
              className="w-full pl-9 pr-9 py-2.5 text-sm outline-none transition-colors"
              style={{ backgroundColor: '#1D1D1D', border: '1px solid #6C6D6E', color: '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}
            />
            {search && (
              <button onClick={() => { setSearch(''); setActiveIndex(-1); }} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: '#6C6D6E' }}><X size={14} /></button>
            )}

            {/* Live suggestions dropdown */}
            {showSuggestions && (
              <div className="absolute left-0 right-0 top-full mt-2 z-30 overflow-hidden" style={{ backgroundColor: '#1D1D1D', border: '1px solid #6C6D6E' }}>
                {suggestions.length === 0 ? (
                  <p className="px-4 py-3 text-xs" style={{ color: '#6C6D6E', fontFamily: "'Alegreya SC', serif" }}>
                    No orders match "{search.trim()}".
                  </p>
                ) : (
                  suggestions.map((order, i) => {
                    const firstItem = order.items?.[0] || {};
                    const extraCount = (order.items?.length || 0) - 1;
                    const shortId = '#' + order._id.slice(-8).toUpperCase();
                    return (
                      <button
                        key={order._id}
                        type="button"
                        onClick={() => jumpToOrder(order)}
                        onMouseEnter={() => setActiveIndex(i)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors"
                        style={{ backgroundColor: activeIndex === i ? '#6C6D6E' : 'transparent' }}
                      >
                        <div className="flex-shrink-0 flex items-center justify-center overflow-hidden" style={{ width: 40, height: 40, backgroundColor: '#1D1D1D', border: '1px solid #6C6D6E' }}>
                          {firstItem.image ? (
                            <img src={firstItem.image} alt={firstItem.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <Package size={16} style={{ color: '#6C6D6E' }} />
                          )}
                        </div>
                        <span className="flex-1 min-w-0">
                          <span className="block text-sm truncate" style={{ color: '#FCFFFC' }}>
                            {firstItem.name}{extraCount > 0 && <span style={{ color: '#6C6D6E' }}> +{extraCount} more</span>}
                          </span>
                          <span className="block text-[11px]" style={{ color: '#6C6D6E', fontFamily: "'Alegreya SC', serif" }}>
                            {shortId} · {order.orderStatus}
                          </span>
                        </span>
                        <span className="text-sm font-semibold flex-shrink-0" style={{ color: '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}>
                          ₹{order.total.toLocaleString()}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>
          <div className="flex gap-1 flex-wrap">
            {FILTERS.map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="px-3 py-2 text-[10px] font-semibold tracking-widest uppercase transition-all duration-200"
                style={{ backgroundColor: filter === f ? '#C0202A' : '#1D1D1D', border: `1px solid ${filter === f ? '#C0202A' : '#6C6D6E'}`, color: filter === f ? '#fff' : '#6C6D6E', fontFamily: "'Alegreya SC', serif" }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-6 py-6">
        <div className="max-w-4xl mx-auto flex flex-col gap-4">
          {filtered.length === 0 ? (
            <EmptyState hasFilter={filter !== 'All' || search.trim() !== ''} />
          ) : (
            filtered.map(order => (
              <div
                key={order._id}
                id={`order-${order._id}`}
                style={{
                  transition: 'box-shadow 0.3s ease',
                  boxShadow: highlightedId === order._id ? '0 0 0 2px #FCFFFC' : 'none',
                }}
              >
                <OrderCard order={order} onCancel={o => setCancelTarget(o)} onTrack={o => setTrackTarget(o)} />
              </div>
            ))
          )}
        </div>
      </div>

      <div className="px-4 sm:px-6 pb-12 flex justify-center">
        <a href="/" className="inline-flex items-center gap-2 text-xs font-medium tracking-widest uppercase transition-opacity hover:opacity-70" style={{ color: '#6C6D6E', fontFamily: "'Alegreya SC', serif" }}>
          <ShoppingBag size={13} /> Continue Shopping
        </a>
      </div>

      {cancelTarget && <CancelModal order={cancelTarget} onConfirm={handleConfirmCancel} onClose={() => setCancelTarget(null)} />}
      {trackTarget && <TrackModal order={trackTarget} onClose={() => setTrackTarget(null)} />}
    </div>
  );
};

export default MyOrders;