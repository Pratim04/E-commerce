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
  placed:     { bg: '#6C6D6E18', border: '#6C6D6E40', text: '#FCFFFC' },
  confirmed:  { bg: '#4A7FA518', border: '#4A7FA540', text: '#4A7FA5' },
  processing: { bg: '#4A7FA518', border: '#4A7FA540', text: '#4A7FA5' },
  shipped:    { bg: '#4A7FA518', border: '#4A7FA540', text: '#4A7FA5' },
  delivered:  { bg: '#5B8C5A18', border: '#5B8C5A40', text: '#5B8C5A' },
  cancelled:  { bg: '#C0202A18', border: '#C0202A40', text: '#C0202A' },
};

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const Divider = () => <div className="w-full h-px" style={{ backgroundColor: '#6C6D6E' }} />;

const ActionBtn = ({ icon: Icon, label, onClick, color = '#6C6D6E', bg = '#6C6D6E', border = '#6C6D6E', disabled = false }) => (
  <button
    onClick={disabled ? undefined : onClick}
    disabled={disabled}
    className="flex items-center gap-1.5 px-3 py-2 text-[10px] font-semibold tracking-widest uppercase transition-all duration-200 hover:opacity-80"
    style={{
      backgroundColor: disabled ? '#1F1E16' : bg,
      border: `1px solid ${disabled ? '#6C6D6E' : border}`,
      color: disabled ? '#5A5548' : color,
      fontFamily: "'Alegreya SC', serif",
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
    <div className="flex flex-col transition-all duration-200" style={{ backgroundColor: '#1D1D1D', border: '1px solid #6C6D6E' }}>
      {/* Card header — always visible */}
      <div className="flex items-start gap-4 p-4 sm:p-5 cursor-pointer select-none" onClick={() => setExpanded(e => !e)}>
        {/* Thumbnail */}
        <div className="flex-shrink-0 flex items-center justify-center overflow-hidden" style={{ backgroundColor: '#1D1D1D', border: '1px solid #6C6D6E', width: 72, height: 72 }}>
          {firstItem.image ? (
            <img src={firstItem.image} alt={firstItem.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <Package size={24} style={{ color: '#6C6D6E' }} />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <p className="text-base font-semibold leading-tight text-[#FCFFFC] truncate" style={{ fontFamily: "'Prata', serif" }}>
              {firstItem.name}{extraCount > 0 && <span style={{ color: '#6C6D6E', fontWeight: 400 }}> +{extraCount} more</span>}
            </p>
            <span
              className="text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 flex-shrink-0"
              style={{ backgroundColor: statusStyle.bg, border: `1px solid ${statusStyle.border}`, color: statusStyle.text, fontFamily: "'Alegreya SC', serif" }}
            >
              {status}
            </span>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#6C6D6E]">
            <span>Size <span className="text-[#6C6D6E]">{firstItem.size}</span></span>
            <span>Qty <span className="text-[#6C6D6E]">{firstItem.quantity}</span></span>
            <span>Items <span className="text-[#6C6D6E]">{items.length}</span></span>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 items-center">
            <span className="text-base font-bold" style={{ color: '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}>
              ₹{order.total.toLocaleString()}
            </span>
            <span className="text-[10px] px-1.5 py-0.5" style={{ backgroundColor: '#6C6D6E', border: '1px solid #6C6D6E', color: '#6C6D6E', fontFamily: "'Alegreya SC', serif" }}>
              {order.paymentMethod === 'razorpay' ? 'Razorpay' : 'COD'}
            </span>
          </div>

          <p className="text-[10px]" style={{ color: '#6C6D6E', fontFamily: "'Alegreya SC', serif" }}>
            {shortId} · {formatDate(order.createdAt)}
          </p>

          {status === 'cancelled' && order.cancelReason && (
            <p className="text-[10px] text-[#6C6D6E]">
              Reason: <span className="text-[#6C6D6E]">{order.cancelReason}</span>
            </p>
          )}
          {status === 'cancelled' && order.paymentMethod === 'razorpay' && order.paymentStatus === 'paid' && (
            <p className="text-[10px] mt-0.5" style={{ color: '#5B8C5A', fontFamily: "'Alegreya SC', serif" }}>
              ↩ Refund will be initiated within 3–5 business days
            </p>
          )}
        </div>

        <ChevronDown
          size={16}
          className="flex-shrink-0 mt-1 transition-transform duration-300"
          style={{ color: '#6C6D6E', transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
        />
      </div>

      {/* Action buttons */}
      <div className="px-4 sm:px-5 pb-4 flex flex-wrap gap-2">
        {canTrack && <ActionBtn icon={Truck} label="Track Order" onClick={e => { e.stopPropagation(); onTrack(order); }} color="#4A7FA5" border="#4A7FA540" bg="#4A7FA518" />}
        {canCancel && <ActionBtn icon={XCircle} label="Cancel" onClick={e => { e.stopPropagation(); onCancel(order); }} color="#C0202A" border="#C0202A40" bg="#C0202A18" />}
        {canReturn && <ActionBtn icon={RefreshCw} label="Return / Exchange" onClick={() => {}} color="#FCFFFC" border="#6C6D6E40" bg="#6C6D6E18" />}
        <ActionBtn icon={Download} label={downloadingInvoice ? "Downloading..." : "Invoice"} onClick={handleDownloadInvoice} color="#6C6D6E" border="#6C6D6E" bg="#6C6D6E" />
        <ActionBtn icon={ShoppingCart} label={locked ? "Launching Soon" : buyingAgain ? "Adding..." : "Buy Again"} onClick={handleBuyAgain} color="#6C6D6E" border="#6C6D6E" bg="#6C6D6E" disabled={locked} />
        {canReview && (
          <ActionBtn
            icon={Star}
            label="Write Review"
            onClick={(e) => { e.stopPropagation(); navigate(`/product/${firstItem.product}#reviews`); }}
            color="#FCFFFC" border="#6C6D6E40" bg="#6C6D6E18"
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
          <span className="text-[10px] tracking-[0.25em] uppercase" style={{ color: '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}>
            Items in this order
          </span>
          {items.map((item, i) => (
            <div key={i} className="flex items-center gap-3 p-3" style={{ backgroundColor: '#1D1D1D', border: '1px solid #6C6D6E' }}>
              <div className="flex-shrink-0 overflow-hidden" style={{ width: 48, height: 48, backgroundColor: '#1D1D1D' }}>
                {item.image ? (
                  <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"><Package size={16} style={{ color: '#6C6D6E' }} /></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-[#FCFFFC] truncate">{item.name}</p>
                <p className="text-xs text-[#6C6D6E]">Size {item.size} · Qty {item.quantity}</p>
              </div>
              <span className="text-sm font-semibold text-[#FCFFFC]" style={{ fontFamily: "'Alegreya SC', serif" }}>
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
              <span className="text-[10px] tracking-[0.25em] uppercase" style={{ color: '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}>
                Delivery Address
              </span>
            </div>
            <div className="p-3 flex flex-col gap-1" style={{ backgroundColor: '#1D1D1D', border: '1px solid #6C6D6E' }}>
              <p className="text-sm font-semibold text-[#FCFFFC]">{order.shippingAddress.fullName}</p>
              <p className="text-xs text-[#6C6D6E]">{order.shippingAddress.addressLine1}</p>
              {order.shippingAddress.addressLine2 && <p className="text-xs text-[#6C6D6E]">{order.shippingAddress.addressLine2}</p>}
              <p className="text-xs text-[#6C6D6E]">{order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.pincode}</p>
              <p className="text-xs text-[#6C6D6E] mt-1">{order.shippingAddress.phone}</p>
            </div>
          </div>

          {/* Payment breakdown */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <FileText size={13} style={{ color: '#C0202A' }} />
              <span className="text-[10px] tracking-[0.25em] uppercase" style={{ color: '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}>
                Payment Breakdown
              </span>
            </div>
            <div className="p-3 flex flex-col gap-2" style={{ backgroundColor: '#1D1D1D', border: '1px solid #6C6D6E' }}>
              {[
                { label: 'Subtotal', value: `₹${order.subtotal.toLocaleString()}` },
                { label: 'Shipping', value: order.deliveryCharge === 0 ? 'FREE' : `₹${order.deliveryCharge}` },
                { label: 'Discount', value: `-₹${order.discount.toLocaleString()}`, red: true },
              ].map(({ label, value, red }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-xs text-[#6C6D6E]">{label}</span>
                  <span className="text-xs font-medium" style={{ color: red ? '#5B8C5A' : '#6C6D6E', fontFamily: "'Alegreya SC', serif" }}>{value}</span>
                </div>
              ))}
              <div className="w-full h-px my-1" style={{ backgroundColor: '#6C6D6E' }} />
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#FCFFFC]">Total Paid</span>
                <span className="text-sm font-bold" style={{ color: '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}>₹{order.total.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs text-[#6C6D6E]">Payment Status</span>
                <span className="text-xs" style={{ color: order.paymentStatus === 'paid' ? '#5B8C5A' : '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}>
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