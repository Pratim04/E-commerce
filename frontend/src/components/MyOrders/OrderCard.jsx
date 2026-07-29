import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronDown, MapPin, FileText, ShoppingCart, Star,
  XCircle, Truck, RefreshCw, Download, Package,
} from 'lucide-react';
import { useCartWishlist } from '../../context/CartWishlistContext';
import { useLaunchLock } from '../../context/LaunchLockcontext';
import api from '../../services/api';

const STATUS_COLORS = {
  placed:     { bg: '#C9A84C18', border: '#C9A84C40', text: '#C9A84C' },
  confirmed:  { bg: '#4A7FA518', border: '#4A7FA540', text: '#4A7FA5' },
  processing: { bg: '#4A7FA518', border: '#4A7FA540', text: '#4A7FA5' },
  shipped:    { bg: '#4A7FA518', border: '#4A7FA540', text: '#4A7FA5' },
  delivered:  { bg: '#5B8C5A18', border: '#5B8C5A40', text: '#5B8C5A' },
  cancelled:  { bg: '#C0202A18', border: '#C0202A40', text: '#C0202A' },
};

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const Divider = () => <div className="w-full h-px" style={{ backgroundColor: '#2A2820' }} />;

const ActionBtn = ({ icon: Icon, label, onClick, color = '#C8C4BC', bg = '#2A2820', border = '#3A3830', disabled = false }) => (
  <button
    onClick={disabled ? undefined : onClick}
    disabled={disabled}
    className="flex items-center gap-1.5 px-3 py-2 text-[10px] font-semibold tracking-widest uppercase transition-all duration-200 hover:opacity-80"
    style={{
      backgroundColor: disabled ? '#1F1E16' : bg,
      border: `1px solid ${disabled ? '#2A2820' : border}`,
      color: disabled ? '#5A5548' : color,
      fontFamily: "'Space Mono', monospace",
      whiteSpace: 'nowrap',
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.7 : 1,
    }}
  >
    <Icon size={12} />
    {label}
  </button>
);

const OrderCard = ({ order, onCancel, onTrack }) => {
  const [expanded, setExpanded] = useState(false);
  const [buyingAgain, setBuyingAgain] = useState(false);
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);
  const { addToCart } = useCartWishlist();
  const { locked } = useLaunchLock();
  const navigate = useNavigate();
  const status = order.orderStatus;
  const statusStyle = STATUS_COLORS[status] || STATUS_COLORS.placed;
  const items = order.items || [];
  const firstItem = items[0] || {};
  const extraCount = items.length - 1;
  const shortId = '#' + order._id.slice(-8).toUpperCase();

  const canTrack  = status !== 'cancelled';
  const canCancel = status === 'placed' || status === 'confirmed';
  const canReturn = status === 'delivered';
  const canReview = status === 'delivered';

  const handleBuyAgain = async (e) => {
    e.stopPropagation();
    setBuyingAgain(true);
    try {
      for (const item of items) {
        const product = {
          id: item.product,
          _id: item.product,
          name: item.name,
          image: item.image,
          price: item.price,
        };
        // addToCart always adds qty 1 — loop to match the quantity originally ordered
        for (let i = 0; i < (item.quantity || 1); i++) {
          const result = await addToCart(product, item.size);
          if (!result.success) {
            alert(result.message || `Couldn't add "${item.name}" to your cart — it may no longer be available.`);
            return;
          }
        }
      }
      navigate('/checkout');
    } catch (err) {
      console.error('Buy again failed:', err);
      alert('Some items could not be added to your cart. They may no longer be available.');
    } finally {
      setBuyingAgain(false);
    }
  };

  const handleDownloadInvoice = async (e) => {
    e.stopPropagation();
    setDownloadingInvoice(true);
    try {
      const res = await api.get(`/orders/${order._id}/invoice`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${order._id.slice(-8).toUpperCase()}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download invoice:', err);
      alert('Failed to download invoice. Please try again.');
    } finally {
      setDownloadingInvoice(false);
    }
  };

  return (
    <div className="flex flex-col transition-all duration-200" style={{ backgroundColor: '#1E1C17', border: '1px solid #2A2820' }}>
      {/* Card header — always visible */}
      <div className="flex items-start gap-4 p-4 sm:p-5 cursor-pointer select-none" onClick={() => setExpanded(e => !e)}>
        {/* Thumbnail */}
        <div className="flex-shrink-0 flex items-center justify-center overflow-hidden" style={{ backgroundColor: '#181713', border: '1px solid #2A2820', width: 72, height: 72 }}>
          {firstItem.image ? (
            <img src={firstItem.image} alt={firstItem.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <Package size={24} style={{ color: '#3A3830' }} />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <p className="text-base font-semibold leading-tight text-[#F5F0E8] truncate" style={{ fontFamily: "'Playfair Display', serif" }}>
              {firstItem.name}{extraCount > 0 && <span style={{ color: '#6B6760', fontWeight: 400 }}> +{extraCount} more</span>}
            </p>
            <span
              className="text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 flex-shrink-0"
              style={{ backgroundColor: statusStyle.bg, border: `1px solid ${statusStyle.border}`, color: statusStyle.text, fontFamily: "'Space Mono', monospace" }}
            >
              {status}
            </span>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#6B6760]">
            <span>Size <span className="text-[#9A9690]">{firstItem.size}</span></span>
            <span>Qty <span className="text-[#9A9690]">{firstItem.quantity}</span></span>
            <span>Items <span className="text-[#9A9690]">{items.length}</span></span>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 items-center">
            <span className="text-base font-bold" style={{ color: '#F5F0E8', fontFamily: "'Space Mono', monospace" }}>
              ₹{order.total.toLocaleString()}
            </span>
            <span className="text-[10px] px-1.5 py-0.5" style={{ backgroundColor: '#2A2820', border: '1px solid #3A3830', color: '#9A9690', fontFamily: "'Space Mono', monospace" }}>
              {order.paymentMethod === 'razorpay' ? 'Razorpay' : 'COD'}
            </span>
          </div>

          <p className="text-[10px]" style={{ color: '#6B6760', fontFamily: "'Space Mono', monospace" }}>
            {shortId} · {formatDate(order.createdAt)}
          </p>

          {status === 'cancelled' && order.cancelReason && (
            <p className="text-[10px] text-[#6B6760]">
              Reason: <span className="text-[#9A9690]">{order.cancelReason}</span>
            </p>
          )}
          {status === 'cancelled' && order.paymentMethod === 'razorpay' && order.paymentStatus === 'paid' && (
            <p className="text-[10px] mt-0.5" style={{ color: '#5B8C5A', fontFamily: "'Space Mono', monospace" }}>
              ↩ Refund will be initiated within 3–5 business days
            </p>
          )}
        </div>

        <ChevronDown
          size={16}
          className="flex-shrink-0 mt-1 transition-transform duration-300"
          style={{ color: '#6B6760', transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
        />
      </div>

      {/* Action buttons */}
      <div className="px-4 sm:px-5 pb-4 flex flex-wrap gap-2">
        {canTrack && <ActionBtn icon={Truck} label="Track Order" onClick={e => { e.stopPropagation(); onTrack(order); }} color="#4A7FA5" border="#4A7FA540" bg="#4A7FA518" />}
        {canCancel && <ActionBtn icon={XCircle} label="Cancel" onClick={e => { e.stopPropagation(); onCancel(order); }} color="#C0202A" border="#C0202A40" bg="#C0202A18" />}
        {canReturn && <ActionBtn icon={RefreshCw} label="Return / Exchange" onClick={() => {}} color="#C9A84C" border="#C9A84C40" bg="#C9A84C18" />}
        <ActionBtn icon={Download} label={downloadingInvoice ? "Downloading..." : "Invoice"} onClick={handleDownloadInvoice} color="#9A9690" border="#3A3830" bg="#2A2820" />
        <ActionBtn icon={ShoppingCart} label={locked ? "Launching Soon" : buyingAgain ? "Adding..." : "Buy Again"} onClick={handleBuyAgain} color="#9A9690" border="#3A3830" bg="#2A2820" disabled={locked} />
        {canReview && (
          <ActionBtn
            icon={Star}
            label="Write Review"
            onClick={(e) => { e.stopPropagation(); navigate(`/product/${firstItem.product}#reviews`); }}
            color="#C9A84C" border="#C9A84C40" bg="#C9A84C18"
          />
        )}
      </div>

      {/* Expanded detail */}
      <div
        className="overflow-hidden transition-all duration-400"
        style={{ maxHeight: expanded ? '1000px' : '0px', opacity: expanded ? 1 : 0, transition: 'max-height 0.4s ease, opacity 0.3s ease' }}
      >
        <Divider />

        {/* Items list */}
        <div className="p-4 sm:p-5 flex flex-col gap-3">
          <span className="text-[10px] tracking-[0.25em] uppercase" style={{ color: '#C9A84C', fontFamily: "'Space Mono', monospace" }}>
            Items in this order
          </span>
          {items.map((item, i) => (
            <div key={i} className="flex items-center gap-3 p-3" style={{ backgroundColor: '#181713', border: '1px solid #2A2820' }}>
              <div className="flex-shrink-0 overflow-hidden" style={{ width: 48, height: 48, backgroundColor: '#0F0E0A' }}>
                {item.image ? (
                  <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"><Package size={16} style={{ color: '#3A3830' }} /></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-[#F5F0E8] truncate">{item.name}</p>
                <p className="text-xs text-[#6B6760]">Size {item.size} · Qty {item.quantity}</p>
              </div>
              <span className="text-sm font-semibold text-[#F5F0E8]" style={{ fontFamily: "'Space Mono', monospace" }}>
                ₹{(item.price * item.quantity).toLocaleString()}
              </span>
            </div>
          ))}
        </div>

        <Divider />
        <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Delivery address */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <MapPin size={13} style={{ color: '#C0202A' }} />
              <span className="text-[10px] tracking-[0.25em] uppercase" style={{ color: '#C9A84C', fontFamily: "'Space Mono', monospace" }}>
                Delivery Address
              </span>
            </div>
            <div className="p-3 flex flex-col gap-1" style={{ backgroundColor: '#181713', border: '1px solid #2A2820' }}>
              <p className="text-sm font-semibold text-[#F5F0E8]">{order.shippingAddress.fullName}</p>
              <p className="text-xs text-[#9A9690]">{order.shippingAddress.addressLine1}</p>
              {order.shippingAddress.addressLine2 && <p className="text-xs text-[#9A9690]">{order.shippingAddress.addressLine2}</p>}
              <p className="text-xs text-[#9A9690]">{order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.pincode}</p>
              <p className="text-xs text-[#9A9690] mt-1">{order.shippingAddress.phone}</p>
            </div>
          </div>

          {/* Payment breakdown */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <FileText size={13} style={{ color: '#C0202A' }} />
              <span className="text-[10px] tracking-[0.25em] uppercase" style={{ color: '#C9A84C', fontFamily: "'Space Mono', monospace" }}>
                Payment Breakdown
              </span>
            </div>
            <div className="p-3 flex flex-col gap-2" style={{ backgroundColor: '#181713', border: '1px solid #2A2820' }}>
              {[
                { label: 'Subtotal', value: `₹${order.subtotal.toLocaleString()}` },
                { label: 'Shipping', value: order.deliveryCharge === 0 ? 'FREE' : `₹${order.deliveryCharge}` },
                { label: 'Discount', value: `-₹${order.discount.toLocaleString()}`, red: true },
              ].map(({ label, value, red }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-xs text-[#6B6760]">{label}</span>
                  <span className="text-xs font-medium" style={{ color: red ? '#5B8C5A' : '#9A9690', fontFamily: "'Space Mono', monospace" }}>{value}</span>
                </div>
              ))}
              <div className="w-full h-px my-1" style={{ backgroundColor: '#2A2820' }} />
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#F5F0E8]">Total Paid</span>
                <span className="text-sm font-bold" style={{ color: '#F5F0E8', fontFamily: "'Space Mono', monospace" }}>₹{order.total.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs text-[#6B6760]">Payment Status</span>
                <span className="text-xs" style={{ color: order.paymentStatus === 'paid' ? '#5B8C5A' : '#C9A84C', fontFamily: "'Space Mono', monospace" }}>
                  {order.paymentStatus}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderCard;