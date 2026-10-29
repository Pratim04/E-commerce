import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronDown, MapPin, FileText, ShoppingCart, Star,
  XCircle, Truck, RefreshCw, Download, Package,
} from 'lucide-react';
import { getOptimizedImage } from '../../utils/cloudinaryImage';
import { useCartWishlist } from '../../context/CartWishlistContext';
import { useLaunchLock } from '../../context/LaunchLockcontext';
import api from '../../services/api';

// Use the filename the server sent (the invoice ID); fall back to the given name
const getFileName = (res, fallback) => {
  const m = /filename="?([^";]+)"?/i.exec(res.headers?.['content-disposition'] || '');
  return m ? m[1] : fallback;
};

// NOTE: #4A7FA5 (blue, used for confirmed/processing/shipped) has no matching
// brand token — same unmapped blue seen in SecuritySection's Google-user banner.
// Recommend adding e.g. brand.info to tailwind.config.js.
const STATUS_COLORS = {
  placed:     'bg-brand-muted/[9%] border-brand-muted/[25%] text-brand-gold',
  confirmed:  'bg-[#4A7FA5]/[9%] border-[#4A7FA5]/[25%] text-[#4A7FA5]',
  processing: 'bg-[#4A7FA5]/[9%] border-[#4A7FA5]/[25%] text-[#4A7FA5]',
  shipped:    'bg-[#4A7FA5]/[9%] border-[#4A7FA5]/[25%] text-[#4A7FA5]',
  delivered:  'bg-brand-success/[9%] border-brand-success/[25%] text-brand-success',
  cancelled:  'bg-brand-btn/[9%] border-brand-btn/[25%] text-brand-btn',
};

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const Divider = () => <div className="w-full h-px bg-brand-muted" />;

// Terminal return/exchange statuses worth surfacing to the customer once
// order.activeReturn has been cleared server-side — otherwise a refund or
// exchange resolution happens silently and the "Return / Exchange" button
// just reappears with no explanation.
const RESOLVED_RETURN_STATUS = {
  refunded:          { label: 'Refund Processed',        colorClass: 'text-brand-success bg-brand-success/[9%] border-brand-success/[25%]' },
  exchange_shipped:  { label: 'Exchange Shipped',         colorClass: 'text-brand-success bg-brand-success/[9%] border-brand-success/[25%]' },
  completed:         { label: 'Exchange Completed',       colorClass: 'text-brand-success bg-brand-success/[9%] border-brand-success/[25%]' },
  rejected:          { label: 'Return Request Rejected',  colorClass: 'text-brand-btn bg-brand-btn/[9%] border-brand-btn/[25%]' },
};

// NOTE: disabled bg (#1F1E16) and disabled text (#5A5548) have no matching
// brand tokens — kept as arbitrary values.
const ActionBtn = ({ icon: Icon, label, onClick, colorClass = 'text-brand-muted bg-brand-muted/[9%] border-brand-muted/[25%]', disabled = false }) => (
  <button
    onClick={disabled ? undefined : onClick}
    disabled={disabled}
    className={`flex items-center gap-1.5 px-3 py-2 text-[10px] font-semibold tracking-widest uppercase transition-all duration-200 hover:opacity-80 whitespace-nowrap border font-body ${
      disabled
        ? 'bg-[#1F1E16] border-brand-muted text-[#5A5548] cursor-not-allowed opacity-70'
        : `cursor-pointer opacity-100 ${colorClass}`
    }`}
  >
    <Icon size={12} />
    {label}
  </button>
);

const OrderCard = ({ order, onCancel, onTrack, onReturn, latestReturn = null, fullyReturned = false }) => {
  const [expanded, setExpanded] = useState(false);
  const [buyingAgain, setBuyingAgain] = useState(false);
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);
  const { addToCart } = useCartWishlist();
  const { locked } = useLaunchLock();
  const navigate = useNavigate();
  const status = order.orderStatus;
  const statusClass = STATUS_COLORS[status] || STATUS_COLORS.placed;
  const items = order.items || [];
  const firstItem = items[0] || {};
  const extraCount = items.length - 1;
  const shortId = '#' + order._id.slice(-8).toUpperCase();

  const canTrack  = status !== 'cancelled';
  // Cancellation is only allowed while the order is still "placed" — once the
  // brand starts acting on it (confirmed/processing/shipped), it can't be
  // self-cancelled anymore. Matches the backend rule in cancelOrder.
  const canCancel = status === 'placed';

  // Return/exchange window: 2 days from delivery (matches backend rule in
  // createReturnRequest). Orders delivered before this feature shipped have
  // no deliveredAt — treat those as still within window rather than hiding
  // the button for existing customers.
  const RETURN_WINDOW_MS = 2 * 24 * 60 * 60 * 1000;
  const withinReturnWindow =
    !order.deliveredAt || (Date.now() - new Date(order.deliveredAt).getTime() <= RETURN_WINDOW_MS);
  const returnWindowExpired = status === 'delivered' && !withinReturnWindow;
  const returnDeadline = order.deliveredAt
    ? new Date(new Date(order.deliveredAt).getTime() + RETURN_WINDOW_MS)
    : null;

  const canReturn = status === 'delivered' && !order.activeReturn && !fullyReturned && withinReturnWindow;
  const hasActiveReturn = status === 'delivered' && !!order.activeReturn;
  const canReview = status === 'delivered';
  // Invoice is only available once the order is confirmed (not while just placed, or if cancelled)
  const canDownloadInvoice = ['confirmed', 'processing', 'shipped', 'delivered'].includes(status);

  // Only show a resolved-return banner once there's no active request left
  // (activeReturn cleared) and the most recent request actually ended in a
  // terminal state worth telling the customer about.
  const resolvedReturnInfo = (!order.activeReturn && latestReturn && RESOLVED_RETURN_STATUS[latestReturn.status])
    ? RESOLVED_RETURN_STATUS[latestReturn.status]
    : null;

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
      link.download = getFileName(res, `${order.invoiceId || 'invoice-' + order._id.slice(-8).toUpperCase()}.pdf`);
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
    <div className="flex flex-col transition-all duration-200 bg-brand-dark border border-brand-muted">
      {/* Card header — always visible */}
      <div className="flex items-start gap-4 p-4 sm:p-5 cursor-pointer select-none" onClick={() => setExpanded(e => !e)}>
        {/* Thumbnail */}
        <div className="flex-shrink-0 flex items-center justify-center overflow-hidden bg-brand-dark border border-brand-muted w-[72px] h-[72px]">
          {firstItem.image ? (
            <img src={getOptimizedImage(firstItem.image, 200)} alt={firstItem.name} className="w-full h-full object-cover" />
          ) : (
            <Package size={24} className="text-brand-muted" />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <p className="text-base font-semibold leading-tight text-brand-heading truncate font-display">
              {firstItem.name}{extraCount > 0 && <span className="text-brand-muted font-normal"> +{extraCount} more</span>}
            </p>
            <span className={`text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 flex-shrink-0 border font-body ${statusClass}`}>
              {status}
            </span>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-brand-muted">
            <span>Size <span className="text-brand-muted">{firstItem.size}</span></span>
            <span>Qty <span className="text-brand-muted">{firstItem.quantity}</span></span>
            <span>Items <span className="text-brand-muted">{items.length}</span></span>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 items-center">
            <span className="text-base font-bold text-brand-gold font-body">
              ₹{order.total.toLocaleString()}
            </span>
            <span className="text-[10px] px-1.5 py-0.5 bg-brand-muted/[9%] border border-brand-muted/[25%] text-brand-gold font-body">
              {order.paymentMethod === 'razorpay' ? 'Razorpay' : 'COD'}
            </span>
          </div>

          <p className="text-[10px] text-brand-muted font-body">
            {shortId} · {formatDate(order.createdAt)}
          </p>

          {status === 'cancelled' && order.cancelReason && (
            <p className="text-[10px] text-brand-muted">
              Reason: <span className="text-brand-muted">{order.cancelReason}</span>
            </p>
          )}
          {status === 'cancelled' && order.paymentMethod === 'razorpay' && order.paymentStatus === 'paid' && (
            <p className="text-[10px] mt-0.5 text-brand-success font-body">
              ↩ Refund will be initiated within 3–5 business days
            </p>
          )}
        </div>

        <ChevronDown
          size={16}
          className={`flex-shrink-0 mt-1 transition-transform duration-300 text-brand-muted ${expanded ? 'rotate-180' : 'rotate-0'}`}
        />
      </div>

      {/* Action buttons */}
      <div className="px-4 sm:px-5 pb-4 flex flex-wrap gap-2">
        {canTrack && <ActionBtn icon={Truck} label="Track Order" onClick={e => { e.stopPropagation(); onTrack(order); }} colorClass="text-[#4A7FA5] bg-[#4A7FA5]/[9%] border-[#4A7FA5]/[25%]" />}
        {canCancel && <ActionBtn icon={XCircle} label="Cancel" onClick={e => { e.stopPropagation(); onCancel(order); }} colorClass="text-brand-btn bg-brand-btn/[9%] border-brand-btn/[25%]" />}
        {canReturn && <ActionBtn icon={RefreshCw} label="Return / Exchange" onClick={(e) => { e.stopPropagation(); onReturn(order); }} colorClass="text-brand-gold bg-brand-muted/[9%] border-brand-muted/[25%]" />}
        {hasActiveReturn && (
          <span className="flex items-center gap-1.5 px-3 py-2 text-[10px] font-semibold tracking-widest uppercase bg-brand-btn/[9%] border border-brand-btn/[25%] text-brand-btn font-body">
            <RefreshCw size={12} /> Return/Exchange In Progress
          </span>
        )}
        {returnWindowExpired && !order.activeReturn && !fullyReturned && (
          <span className="flex items-center gap-1.5 px-3 py-2 text-[10px] font-semibold tracking-widest uppercase bg-brand-muted/[9%] border border-brand-muted/[25%] text-brand-muted font-body">
            <RefreshCw size={12} /> Return Window Ended
          </span>
        )}
        {canDownloadInvoice && <ActionBtn icon={Download} label={downloadingInvoice ? "Downloading..." : "Invoice"} onClick={handleDownloadInvoice} colorClass="text-brand-gold bg-brand-muted/[9%] border-brand-muted/[25%]" />}
        <ActionBtn icon={ShoppingCart} label={locked ? "Launching Soon" : buyingAgain ? "Adding..." : "Buy Again"} onClick={handleBuyAgain} colorClass="text-brand-gold bg-brand-muted/[9%] border-brand-muted/[25%]" disabled={locked} />
        {canReview && (
          <ActionBtn
            icon={Star}
            label="Write Review"
            onClick={(e) => { e.stopPropagation(); navigate(`/product/${firstItem.product}#reviews`); }}
            colorClass="text-brand-gold bg-brand-muted/[9%] border-brand-muted/[25%]"
          />
        )}
      </div>

      {/* Return/exchange deadline hint — only worth showing while the window
          is actually open and there's no active/finished request muddying it. */}
      {canReturn && returnDeadline && (
        <p className="px-4 sm:px-5 -mt-2.5 mb-4 text-[11px] text-brand-muted font-body">
          Return / exchange available until {formatDate(returnDeadline)}
        </p>
      )}

      {/* Resolved return/exchange status — shown once, until the customer
          files a new request on this order (which replaces latestReturn). */}
      {resolvedReturnInfo && (
        <div className={`mx-4 sm:mx-5 mb-4 px-3 py-2.5 text-xs border font-body ${resolvedReturnInfo.colorClass}`}>
          <p className="font-semibold tracking-wide uppercase text-[10px]">{resolvedReturnInfo.label}</p>
          {latestReturn.status === 'refunded' && (
            <p className="mt-0.5 normal-case opacity-90">
              {latestReturn.refundMethod === 'wallet'
                ? `₹${Number(latestReturn.refundAmount || 0).toLocaleString()} has been added to your RetroRiwaaz wallet.`
                : latestReturn.refundMethod === 'manual_upi'
                  ? `₹${Number(latestReturn.refundAmount || 0).toLocaleString()} has been sent to the UPI ID you provided.`
                  : `RetroRiwaaz has processed your refund of ₹${Number(latestReturn.refundAmount || 0).toLocaleString()} via Razorpay. As per Razorpay's policy, it will reflect in your bank account within 5–10 business days.`}
              {latestReturn.resolvedAt && ` (Processed on ${formatDate(latestReturn.resolvedAt)}.)`}
            </p>
          )}
          {(latestReturn.status === 'exchange_shipped' || latestReturn.status === 'completed') && (
            <p className="mt-0.5 normal-case opacity-90">
              Your replacement item has shipped{latestReturn.resolvedAt && ` on ${formatDate(latestReturn.resolvedAt)}`} as a new order.
            </p>
          )}
          {latestReturn.status === 'rejected' && (
            <p className="mt-0.5 normal-case opacity-90">
              {latestReturn.rejectionReason || 'Your return/exchange request was not approved.'}
            </p>
          )}
        </div>
      )}

      {/* Expanded detail */}
      <div
        className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${
          expanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <Divider />

        {/* Items list */}
        <div className="p-4 sm:p-5 flex flex-col gap-3">
          <span className="text-[10px] tracking-[0.25em] uppercase text-brand-gold font-body">
            Items in this order
          </span>
          {items.map((item, i) => (
            <div key={i} className="flex items-center gap-3 p-3 bg-brand-dark border border-brand-muted">
              <div className="flex-shrink-0 overflow-hidden w-12 h-12 bg-brand-dark">
                {item.image ? (
                  <img src={getOptimizedImage(item.image, 200)} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"><Package size={16} className="text-brand-muted" /></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-brand-gold truncate">{item.name}</p>
                <p className="text-xs text-brand-muted">Size {item.size} · Qty {item.quantity}</p>
              </div>
              <span className="text-sm font-semibold text-brand-gold font-body">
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
              <MapPin size={13} className="text-brand-btn" />
              <span className="text-[10px] tracking-[0.25em] uppercase text-brand-gold font-body">
                Delivery Address
              </span>
            </div>
            <div className="p-3 flex flex-col gap-1 bg-brand-dark border border-brand-muted">
              <p className="text-sm font-semibold text-brand-gold">{order.shippingAddress.fullName}</p>
              <p className="text-xs text-brand-muted">{order.shippingAddress.addressLine1}</p>
              {order.shippingAddress.addressLine2 && <p className="text-xs text-brand-muted">{order.shippingAddress.addressLine2}</p>}
              <p className="text-xs text-brand-muted">{order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.pincode}</p>
              <p className="text-xs text-brand-muted mt-1">{order.shippingAddress.phone}</p>
            </div>
          </div>

          {/* Payment breakdown */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <FileText size={13} className="text-brand-btn" />
              <span className="text-[10px] tracking-[0.25em] uppercase text-brand-gold font-body">
                Payment Breakdown
              </span>
            </div>
            <div className="p-3 flex flex-col gap-2 bg-brand-dark border border-brand-muted">
              {[
                { label: 'Subtotal', value: `₹${order.subtotal.toLocaleString()}` },
                { label: 'Discount', value: `-₹${order.discount.toLocaleString()}`, red: true },
                ...(order.walletAmountUsed > 0 ? [{ label: 'Wallet Used', value: `-₹${order.walletAmountUsed.toLocaleString()}`, red: true }] : []),
              ].map(({ label, value, red }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-xs text-brand-muted">{label}</span>
                  <span className={`text-xs font-medium font-body ${red ? 'text-brand-success' : 'text-brand-muted'}`}>{value}</span>
                </div>
              ))}
              <div className="w-full h-px my-1 bg-brand-muted" />
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-brand-gold">Total Paid</span>
                <span className="text-sm font-bold text-brand-gold font-body">₹{order.total.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs text-brand-muted">Payment Status</span>
                <span className={`text-xs font-body ${order.paymentStatus === 'paid' ? 'text-brand-success' : 'text-brand-gold'}`}>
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