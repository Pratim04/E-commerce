import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Search, ShoppingBag, X, Package } from 'lucide-react';
import api from '../../services/api';
import { useSearch } from '../../hooks/useSearch';
import OrderCard from './OrderCard';
import CancelModal from './CancelModal';
import { getOptimizedImage } from '../../utils/cloudinaryImage';
import TrackModal from './TrackModal';
import ReturnExchangeModal from './ReturnExchangeModal';

const FILTERS = ['All', 'Active', 'Delivered', 'Cancelled'];
const ACTIVE_STATUSES = ['placed', 'confirmed', 'processing', 'shipped'];
const MAX_SUGGESTIONS = 5;

const EmptyState = ({ hasFilter }) => (
  <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
    <svg viewBox="0 0 160 160" width="120" height="120" xmlns="http://www.w3.org/2000/svg" className="mb-6 opacity-60">
      <defs>
        {/* NOTE: gradient stopColor kept as raw hex — currentColor doesn't resolve reliably inside <defs>/<stop> */}
        <radialGradient id="eg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C0202A" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#C0202A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="80" cy="80" r="70" fill="url(#eg)" />
      {/* NOTE: #252018 has no matching brand token — kept as raw hex */}
      <g className="text-brand-muted" stroke="currentColor" strokeWidth="1.5" fill="none">
        <rect x="38" y="48" width="84" height="80" rx="4" fill="#252018" />
        <line x1="52" y1="70" x2="108" y2="70" />
        <line x1="52" y1="84" x2="90" y2="84" />
        <line x1="52" y1="98" x2="80" y2="98" />
      </g>
      <circle cx="80" cy="40" r="14" fill="#1D1D1D" className="text-brand-btn" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.5" />
      <path d="M73 40 L78 45 L87 35" className="text-brand-gold" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
    <h3 className="text-xl font-bold text-brand-heading mb-2 font-display">
      {hasFilter ? 'No orders found' : 'No orders yet'}
    </h3>
    <p className="text-sm text-brand-muted mb-6 max-w-xs leading-relaxed">
      {hasFilter ? 'Try a different filter or search term.' : "You haven't placed any orders yet. Start exploring our collection!"}
    </p>
    {!hasFilter && (
      <a href="/" className="px-6 py-3 text-xs font-semibold tracking-widest uppercase transition-opacity hover:opacity-90 bg-brand-btn text-white font-body">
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
  const [returnTarget, setReturnTarget] = useState(null);
  const [returnsByOrder, setReturnsByOrder] = useState({}); // orderId -> [returns], newest first
  const [exchangeableProductIds, setExchangeableProductIds] = useState(new Set());
  const [productSizes, setProductSizes] = useState({});
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [highlightedId, setHighlightedId] = useState(null);
  const searchBoxRef = useRef(null);

  useEffect(() => {
    const fetchOrders = async ({ silent = false } = {}) => {
      try {
        const res = await api.get("/orders/my");
        setOrders(res.data.orders);
      } catch (err) {
        console.error("Failed to fetch orders:", err);
      } finally {
        if (!silent) setLoading(false);
      }
    };
    fetchOrders();
    // Poll so a status change made by the admin (e.g. cancelling an order)
    // shows up here without the customer needing to reload the page.
    const interval = setInterval(() => fetchOrders({ silent: true }), 15000);

    // Pull every return/exchange request the customer has ever filed, grouped
    // by order (newest first) — this powers two things: (1) showing "Refund
    // Processed" / "Exchange Shipped" / "Rejected" once a request resolves,
    // instead of the button just silently reappearing, and (2) knowing when
    // every item on an order has already been returned/exchanged so the
    // "Return / Exchange" button can be hidden instead of letting the
    // customer file a request that's just going to be rejected again.
    const fetchReturns = async () => {
      try {
        const res = await api.get("/returns/my");
        const map = {};
        (res.data.returns || []).forEach((ret) => {
          const orderId = typeof ret.order === "string" ? ret.order : ret.order?._id;
          if (!orderId) return;
          if (!map[orderId]) map[orderId] = [];
          map[orderId].push(ret);
        });
        Object.values(map).forEach((list) => list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
        setReturnsByOrder(map);
      } catch (err) {
        console.error("Failed to fetch return/exchange history:", err);
      }
    };
    fetchReturns();

    // Pulled once, only to know which products the admin has marked
    // exchangeable and what sizes each one comes in — used by the
    // Return/Exchange modal, not shown anywhere else on this page.
    const fetchProductMeta = async () => {
      try {
        const res = await api.get("/admin/public/products");
        const ids = new Set();
        const sizes = {};
        (res.data.products || []).forEach((p) => {
          if (p.exchangeable) ids.add(p._id);
          sizes[p._id] = p.sizes || [];
        });
        setExchangeableProductIds(ids);
        setProductSizes(sizes);
      } catch (err) {
        console.error("Failed to fetch product exchange info:", err);
      }
    };
    fetchProductMeta();

    return () => clearInterval(interval);
  }, []);

  const statusFiltered = useMemo(() => {
    return orders.filter(o =>
      filter === 'All'       ? true :
      filter === 'Active'    ? ACTIVE_STATUSES.includes(o.orderStatus) :
      filter === 'Delivered' ? o.orderStatus === 'delivered' :
      filter === 'Cancelled' ? o.orderStatus === 'cancelled' : true
    );
  }, [orders, filter]);

  // Most recent return/exchange request per order — drives the "Refund
  // Processed" / "Exchange Shipped" / "Rejected" banner on each card.
  const latestReturnByOrder = useMemo(() => {
    const out = {};
    Object.entries(returnsByOrder).forEach(([orderId, list]) => {
      out[orderId] = list[0];
    });
    return out;
  }, [returnsByOrder]);

  // Whether every item on an order has already been fully consumed by past
  // return/exchange requests (rejected/cancelled ones don't count — they
  // free that quantity back up). Once true, hide the "Return / Exchange"
  // button entirely instead of letting the customer file a request the
  // backend is just going to reject.
  const fullyReturnedByOrder = useMemo(() => {
    const out = {};
    orders.forEach((order) => {
      const list = returnsByOrder[order._id] || [];
      const consumed = {};
      list.forEach((ret) => {
        if (ret.status === "rejected" || ret.status === "cancelled") return;
        (ret.items || []).forEach((it) => {
          const productId = typeof it.product === "string" ? it.product : it.product?._id;
          const key = `${productId}_${it.size || ""}`;
          consumed[key] = (consumed[key] || 0) + it.quantity;
        });
      });
      const items = order.items || [];
      out[order._id] = items.length > 0 && items.every((item) => {
        const productId = typeof item.product === "string" ? item.product : item.product?._id;
        const key = `${productId}_${item.size || ""}`;
        return (consumed[key] || 0) >= item.quantity;
      });
    });
    return out;
  }, [orders, returnsByOrder]);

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

  const handleReturnSubmitted = (ret) => {
    // The order this return belongs to now has an activeReturn set server-side —
    // reflect that immediately so the button/status updates without a refetch.
    setOrders((prev) => prev.map((o) => (o._id === ret.order ? { ...o, activeReturn: ret._id } : o)));
    setReturnsByOrder((prev) => ({
      ...prev,
      [ret.order]: prev[ret.order] ? [ret, ...prev[ret.order]] : [ret],
    }));
  };

  if (loading) {
    return (
      <div className="bg-brand-dark min-h-screen flex items-center justify-center">
        <p className="text-brand-muted font-body">Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="bg-brand-dark min-h-screen pt-24">
      {/* NOTE: #141310 has no matching brand token (close to but not brand.dark) — kept as arbitrary value */}
      <div className="px-4 sm:px-6 pt-16 pb-6 border-b border-brand-muted bg-[#141310]">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-px bg-brand-btn" />
            <span className="text-[10px] tracking-[0.35em] uppercase text-brand-btn font-body">Account</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-brand-heading font-display">My Orders</h1>
          <p className="text-sm text-brand-muted mt-1">{orders.length} order{orders.length !== 1 ? 's' : ''} placed</p>
        </div>
      </div>

      <div className="px-4 sm:px-6 py-5 sticky top-0 z-20 bg-brand-dark border-b border-brand-muted">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1" ref={searchBoxRef}>
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" />
            <input
              type="text"
              placeholder="Search by order ID or product name..."
              value={search}
              onChange={e => { setSearch(e.target.value); setActiveIndex(-1); }}
              onFocus={() => setSearchFocused(true)}
              onKeyDown={handleSearchKeyDown}
              className="w-full pl-9 pr-9 py-2.5 text-sm outline-none transition-colors bg-brand-dark border border-brand-muted text-brand-gold font-body focus:border-brand-gold"
            />
            {search && (
              <button onClick={() => { setSearch(''); setActiveIndex(-1); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted"><X size={14} /></button>
            )}

            {/* Live suggestions dropdown */}
            {showSuggestions && (
              <div className="absolute left-0 right-0 top-full mt-2 z-30 overflow-hidden bg-brand-dark border border-brand-muted">
                {suggestions.length === 0 ? (
                  <p className="px-4 py-3 text-xs text-brand-muted font-body">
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
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors ${
                          activeIndex === i ? 'bg-brand-muted' : 'bg-transparent'
                        }`}
                      >
                        <div className="flex-shrink-0 flex items-center justify-center overflow-hidden w-10 h-10 bg-brand-dark border border-brand-muted">
                          {firstItem.image ? (
                            <img src={getOptimizedImage(firstItem.image, 80)} alt={firstItem.name} className="w-full h-full object-cover" />
                          ) : (
                            <Package size={16} className="text-brand-muted" />
                          )}
                        </div>
                        <span className="flex-1 min-w-0">
                          <span className="block text-sm truncate text-brand-gold">
                            {firstItem.name}{extraCount > 0 && <span className="text-brand-muted"> +{extraCount} more</span>}
                          </span>
                          <span className="block text-[11px] text-brand-muted font-body">
                            {shortId} · {order.orderStatus}
                          </span>
                        </span>
                        <span className="text-sm font-semibold flex-shrink-0 text-brand-gold font-body">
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
                className={`px-3 py-2 text-[10px] font-semibold tracking-widest uppercase transition-all duration-200 border font-body ${
                  filter === f
                    ? 'bg-brand-btn border-brand-btn text-white'
                    : 'bg-brand-dark border-brand-muted text-brand-muted'
                }`}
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
                className={`transition-shadow duration-300 ${
                  highlightedId === order._id ? 'ring-2 ring-brand-gold' : ''
                }`}
              >
                <OrderCard
                  order={order}
                  onCancel={o => setCancelTarget(o)}
                  onTrack={o => setTrackTarget(o)}
                  onReturn={o => setReturnTarget(o)}
                  latestReturn={latestReturnByOrder[order._id]}
                  fullyReturned={!!fullyReturnedByOrder[order._id]}
                />
              </div>
            ))
          )}
        </div>
      </div>

      <div className="px-4 sm:px-6 pb-12 flex justify-center">
        <a href="/" className="inline-flex items-center gap-2 text-xs font-medium tracking-widest uppercase transition-opacity hover:opacity-70 text-brand-muted font-body">
          <ShoppingBag size={13} /> Continue Shopping
        </a>
      </div>

      {cancelTarget && <CancelModal order={cancelTarget} onConfirm={handleConfirmCancel} onClose={() => setCancelTarget(null)} />}
      {trackTarget && <TrackModal order={trackTarget} onClose={() => setTrackTarget(null)} />}
      {returnTarget && (
        <ReturnExchangeModal
          order={returnTarget}
          exchangeableProductIds={exchangeableProductIds}
          productSizes={productSizes}
          onSubmitted={handleReturnSubmitted}
          onClose={() => setReturnTarget(null)}
        />
      )}
    </div>
  );
};

export default MyOrders;