import React, { useState } from 'react';
import {
  ChevronDown,
  MapPin,
  FileText,
  ShoppingCart,
  Star,
  XCircle,
  Truck,
  RefreshCw,
  Download,
} from 'lucide-react';
import { STATUS_COLORS } from './ordersData';
import GarmentSVG from './GarmentSVG';

const Divider = () => (
  <div className="w-full h-px" style={{ backgroundColor: '#2A2820' }} />
);

const ActionBtn = ({ icon: Icon, label, onClick, color = '#C8C4BC', bg = '#2A2820', border = '#3A3830' }) => (
  <button
    onClick={onClick}
    className="flex items-center gap-1.5 px-3 py-2 text-[10px] font-semibold tracking-widest uppercase transition-all duration-200 hover:opacity-80"
    style={{
      backgroundColor: bg,
      border: `1px solid ${border}`,
      color,
      fontFamily: "'Space Mono', monospace",
      whiteSpace: 'nowrap',
    }}
  >
    <Icon size={12} />
    {label}
  </button>
);

const OrderCard = ({ order, onCancel, onTrack }) => {
  const [expanded, setExpanded] = useState(false);
  const statusStyle = STATUS_COLORS[order.status] || STATUS_COLORS['Placed'];
  const { status, product, payment, address, id, date, estimatedDelivery, refundStatus, cancelReason } = order;

  const canTrack   = status !== 'Cancelled';
  const canCancel  = status === 'Placed' || status === 'Confirmed';
  const canReturn  = status === 'Delivered';
  const canReview  = status === 'Delivered';

  return (
    <div
      className="flex flex-col transition-all duration-200"
      style={{ backgroundColor: '#1E1C17', border: '1px solid #2A2820' }}
    >
      {/* Card header — always visible */}
      <div
        className="flex items-start gap-4 p-4 sm:p-5 cursor-pointer select-none"
        onClick={() => setExpanded(e => !e)}
      >
        {/* Thumbnail */}
        <div
          className="flex-shrink-0 flex items-center justify-center"
          style={{ backgroundColor: '#181713', border: '1px solid #2A2820', width: 72, height: 72 }}
        >
          <GarmentSVG type={product.svgType} size={56} />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <p
              className="text-base font-semibold leading-tight text-[#F5F0E8] truncate"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {product.name}
            </p>
            {/* Status badge */}
            <span
              className="text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 flex-shrink-0"
              style={{
                backgroundColor: statusStyle.bg,
                border: `1px solid ${statusStyle.border}`,
                color: statusStyle.text,
                fontFamily: "'Space Mono', monospace",
              }}
            >
              {status}
            </span>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#6B6760]">
            <span>Size <span className="text-[#9A9690]">{product.size}</span></span>
            <span>Qty <span className="text-[#9A9690]">{product.qty}</span></span>
            <span>Color <span className="text-[#9A9690]">{product.color}</span></span>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 items-center">
            <span
              className="text-base font-bold"
              style={{ color: '#F5F0E8', fontFamily: "'Space Mono', monospace" }}
            >
              ₹{payment.total.toLocaleString()}
            </span>
            <span
              className="text-[10px] px-1.5 py-0.5"
              style={{
                backgroundColor: '#2A2820',
                border: '1px solid #3A3830',
                color: '#9A9690',
                fontFamily: "'Space Mono', monospace",
              }}
            >
              {payment.method}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <p
              className="text-[10px]"
              style={{ color: '#6B6760', fontFamily: "'Space Mono', monospace" }}
            >
              {id} · {date}
            </p>
          </div>

          {/* Refund notice */}
          {refundStatus && (
            <p
              className="text-[10px] mt-0.5"
              style={{ color: '#5B8C5A', fontFamily: "'Space Mono', monospace" }}
            >
              ↩ {refundStatus}
            </p>
          )}

          {/* Cancel reason */}
          {cancelReason && (
            <p className="text-[10px] text-[#6B6760]">
              Reason: <span className="text-[#9A9690]">{cancelReason}</span>
            </p>
          )}
        </div>

        {/* Expand chevron */}
        <ChevronDown
          size={16}
          className="flex-shrink-0 mt-1 transition-transform duration-300"
          style={{
            color: '#6B6760',
            transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
        />
      </div>

      {/* Action buttons */}
      <div className="px-4 sm:px-5 pb-4 flex flex-wrap gap-2">
        {canTrack && (
          <ActionBtn
            icon={Truck}
            label="Track Order"
            onClick={e => { e.stopPropagation(); onTrack(order); }}
            color="#4A7FA5"
            border="#4A7FA540"
            bg="#4A7FA518"
          />
        )}
        {canCancel && (
          <ActionBtn
            icon={XCircle}
            label="Cancel"
            onClick={e => { e.stopPropagation(); onCancel(order); }}
            color="#C0202A"
            border="#C0202A40"
            bg="#C0202A18"
          />
        )}
        {canReturn && (
          <ActionBtn
            icon={RefreshCw}
            label="Return / Exchange"
            onClick={() => {}}
            color="#C9A84C"
            border="#C9A84C40"
            bg="#C9A84C18"
          />
        )}
        <ActionBtn
          icon={Download}
          label="Invoice"
          onClick={() => {}}
          color="#9A9690"
          border="#3A3830"
          bg="#2A2820"
        />
        <ActionBtn
          icon={ShoppingCart}
          label="Buy Again"
          onClick={() => {}}
          color="#9A9690"
          border="#3A3830"
          bg="#2A2820"
        />
        {canReview && (
          <ActionBtn
            icon={Star}
            label="Write Review"
            onClick={() => {}}
            color="#C9A84C"
            border="#C9A84C40"
            bg="#C9A84C18"
          />
        )}
      </div>

      {/* Expanded detail */}
      <div
        className="overflow-hidden transition-all duration-400"
        style={{ maxHeight: expanded ? '600px' : '0px', opacity: expanded ? 1 : 0, transition: 'max-height 0.4s ease, opacity 0.3s ease' }}
      >
        <Divider />
        <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Delivery address */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <MapPin size={13} style={{ color: '#C0202A' }} />
              <span
                className="text-[10px] tracking-[0.25em] uppercase"
                style={{ color: '#C9A84C', fontFamily: "'Space Mono', monospace" }}
              >
                Delivery Address
              </span>
            </div>
            <div
              className="p-3 flex flex-col gap-1"
              style={{ backgroundColor: '#181713', border: '1px solid #2A2820' }}
            >
              <p className="text-sm font-semibold text-[#F5F0E8]">{address.name}</p>
              <p className="text-xs text-[#9A9690]">{address.line1}</p>
              {address.line2 && <p className="text-xs text-[#9A9690]">{address.line2}</p>}
              <p className="text-xs text-[#9A9690]">{address.city}, {address.state} — {address.pin}</p>
              <p className="text-xs text-[#9A9690] mt-1">{address.phone}</p>
            </div>
            {estimatedDelivery !== '—' && (
              <div className="flex items-center justify-between px-3 py-2"
                style={{ backgroundColor: '#181713', border: '1px solid #2A2820' }}>
                <span className="text-xs text-[#6B6760]">Est. Delivery</span>
                <span
                  className="text-xs font-semibold"
                  style={{ color: '#C9A84C', fontFamily: "'Space Mono', monospace" }}
                >
                  {estimatedDelivery}
                </span>
              </div>
            )}
          </div>

          {/* Payment breakdown */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <FileText size={13} style={{ color: '#C0202A' }} />
              <span
                className="text-[10px] tracking-[0.25em] uppercase"
                style={{ color: '#C9A84C', fontFamily: "'Space Mono', monospace" }}
              >
                Payment Breakdown
              </span>
            </div>
            <div
              className="p-3 flex flex-col gap-2"
              style={{ backgroundColor: '#181713', border: '1px solid #2A2820' }}
            >
              {[
                { label: 'Subtotal', value: `₹${payment.subtotal.toLocaleString()}` },
                { label: 'Shipping', value: payment.shipping === 0 ? 'FREE' : `₹${payment.shipping}` },
                { label: 'Discount', value: `-₹${payment.discount.toLocaleString()}`, red: true },
              ].map(({ label, value, red }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-xs text-[#6B6760]">{label}</span>
                  <span
                    className="text-xs font-medium"
                    style={{
                      color: red ? '#5B8C5A' : '#9A9690',
                      fontFamily: "'Space Mono', monospace",
                    }}
                  >
                    {value}
                  </span>
                </div>
              ))}
              <div className="w-full h-px my-1" style={{ backgroundColor: '#2A2820' }} />
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#F5F0E8]">Total Paid</span>
                <span
                  className="text-sm font-bold"
                  style={{ color: '#F5F0E8', fontFamily: "'Space Mono', monospace" }}
                >
                  ₹{payment.total.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs text-[#6B6760]">Payment Method</span>
                <span
                  className="text-xs"
                  style={{ color: '#C9A84C', fontFamily: "'Space Mono', monospace" }}
                >
                  {payment.method}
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
