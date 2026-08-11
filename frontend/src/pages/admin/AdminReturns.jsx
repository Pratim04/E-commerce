// pages/admin/AdminReturns.jsx
// Admin review + action pipeline for return and exchange requests.

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Search, RefreshCw, ChevronDown, ChevronUp, Package, X, Wallet, Landmark } from "lucide-react";
import { getOptimizedImage } from "../../utils/cloudinaryImage";
import api from "../../services/api";
import AdminNotificationBell from "../../components/AdminNotificationBell";

const STATUS_FILTERS = ["all", "requested", "approved", "picked_up", "received", "refunded", "exchange_shipped", "rejected", "cancelled"];

// NOTE: two colors here have no config token:
//  - #4A90D9 (blue) — same one flagged in AdminOrders.jsx (used for approved/picked_up)
//  - #E5A93D (amber) — new, used for "received" status + wallet icon, doesn't match
//    brand.warning (#b7848c, a muted rose) or anything else in the config.
// Both left as arbitrary values pending your token decision.
const STATUS_STYLES = {
  requested:        "text-brand-gold border-brand-gold/40",
  approved:         "text-[#4A90D9] border-[#4A90D9]/40",
  picked_up:        "text-[#4A90D9] border-[#4A90D9]/40",
  received:         "text-[#E5A93D] border-[#E5A93D]/40",
  refunded:         "text-brand-success border-brand-success/40",
  exchange_shipped: "text-brand-success border-brand-success/40",
  rejected:         "text-brand-btn border-brand-btn/40",
  cancelled:        "text-brand-muted border-brand-muted/40",
};

const NEXT_STATUS = {
  requested: [{ label: "Approve", value: "approved" }, { label: "Reject", value: "rejected" }],
  approved:  [{ label: "Mark Picked Up", value: "picked_up" }, { label: "Reject", value: "rejected" }],
  picked_up: [{ label: "Mark Received", value: "received" }],
};

export default function AdminReturns() {
  const navigate = useNavigate();
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expanded, setExpanded] = useState(null);
  const [updating, setUpdating] = useState(null);
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  useEffect(() => {
    fetchReturns();
  }, []);

  const fetchReturns = async () => {
    try {
      setLoading(true);
      const res = await api.get("/returns/admin/all");
      setReturns(res.data.returns);
      setError("");
    } catch (err) {
      setError("Failed to load return/exchange requests.");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, body) => {
    setUpdating(id);
    try {
      const res = await api.put(`/returns/admin/${id}/status`, body);
      setReturns((prev) => prev.map((r) => (r._id === id ? res.data.return : r)));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update status.");
    } finally {
      setUpdating(null);
    }
  };

  const handleStatusChange = (ret, newStatus) => {
    if (newStatus === "rejected") {
      setRejectReason("");
      setRejectModal(ret);
      return;
    }
    updateStatus(ret._id, { status: newStatus });
  };

  const confirmReject = () => {
    updateStatus(rejectModal._id, { status: "rejected", rejectionReason: rejectReason });
    setRejectModal(null);
  };

  const releaseRefund = async (ret) => {
    setUpdating(ret._id);
    try {
      const res = await api.post(`/returns/admin/${ret._id}/release-refund`);
      setReturns((prev) => prev.map((r) => (r._id === ret._id ? res.data.return : r)));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to release refund.");
    } finally {
      setUpdating(null);
    }
  };

  const retryExchange = (ret) => updateStatus(ret._id, { status: "received" });

  const filtered = returns.filter((r) => {
    const matchesStatus = statusFilter === "all" || r.status === statusFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      r._id.toLowerCase().includes(q) ||
      r.order?._id?.toLowerCase().includes(q) ||
      r.user?.name?.toLowerCase().includes(q) ||
      r.user?.email?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="min-h-screen pt-24 bg-brand-dark text-brand-gold font-body">

      {/* Header */}
      <div className="border-b border-brand-border px-6 pt-12 pb-7 bg-brand-dark">
        <div className="max-w-[1100px] mx-auto">
          <div className="flex items-start justify-between gap-4">
            <button
              onClick={() => navigate("/admin")}
              className="inline-flex items-center gap-1.5 text-brand-muted text-xs font-body bg-transparent border-none cursor-pointer mb-4"
            >
              <ChevronLeft size={14} /> Back to Admin
            </button>
            <AdminNotificationBell />
          </div>
          <p className="text-[11px] text-brand-btn tracking-[0.3em] uppercase font-body mb-2">
            Admin · Returns &amp; Exchanges
          </p>
          <h1 className="text-[clamp(24px,4vw,38px)] font-extrabold tracking-[-0.02em] m-0 text-brand-heading font-display">
            Requests ({returns.length})
          </h1>
        </div>
      </div>

      <div className="max-w-[1100px] mx-auto px-4 py-6">

        {/* Search + Filter */}
        <div className="flex gap-3 flex-wrap mb-6">
          <div className="relative flex-1 min-w-[220px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" />
            <input
              type="text"
              placeholder="Search by request ID, order ID, or customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-brand-dark border border-brand-border rounded pl-9 pr-3 py-2.5 text-[13px] text-brand-gold outline-none box-border font-body"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-brand-dark border border-brand-border rounded px-3 py-2.5 text-xs text-brand-gold outline-none font-body"
          >
            {STATUS_FILTERS.map((s) => <option key={s} value={s}>{s === "all" ? "All Statuses" : s.replace("_", " ")}</option>)}
          </select>
        </div>

        {error && <p className="text-brand-btn text-[13px] mb-4 font-body">{error}</p>}

        {loading ? (
          <p className="text-brand-muted text-[13px] text-center py-10 font-body">Loading requests...</p>
        ) : filtered.length === 0 ? (
          <p className="text-brand-muted text-[13px] text-center py-10 font-body">No return/exchange requests found.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map((ret) => {
              const isOpen = expanded === ret._id;
              const shortId = "#" + ret._id.slice(-8).toUpperCase();
              const orderShortId = ret.order?._id ? "#" + ret.order._id.slice(-8).toUpperCase() : "—";
              const nextActions = NEXT_STATUS[ret.status] || [];
              const statusClass = STATUS_STYLES[ret.status] || STATUS_STYLES.cancelled;

              return (
                <div key={ret._id} className="border border-brand-border rounded-md bg-brand-dark overflow-hidden">
                  {/* Row header */}
                  <div
                    onClick={() => setExpanded(isOpen ? null : ret._id)}
                    className="flex items-center justify-between px-[18px] py-4 cursor-pointer gap-3 flex-wrap"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-[220px]">
                      <RefreshCw size={16} className="text-brand-btn flex-shrink-0" stroke="currentColor" />
                      <div>
                        <p className="m-0 text-sm font-bold font-body">
                          {ret.type === "exchange" ? "Exchange" : "Return"} {shortId}
                          <span className="text-brand-muted font-normal text-xs"> · Order {orderShortId}</span>
                        </p>
                        <p className="mt-0.5 text-xs text-brand-muted font-body">
                          {ret.user?.name} · {ret.user?.email} · {ret.items?.length} item{ret.items?.length !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>
                    <span className={`text-[10px] font-bold uppercase tracking-[0.1em] px-2.5 py-[5px] rounded font-body border ${statusClass}`}>
                      {ret.status.replace("_", " ")}
                    </span>
                    {isOpen ? <ChevronUp size={16} className="text-brand-muted" stroke="currentColor" /> : <ChevronDown size={16} className="text-brand-muted" stroke="currentColor" />}
                  </div>

                  {isOpen && (
                    <div className="border-t border-brand-border p-[18px]">
                      {/* Items */}
                      <div className="flex flex-col gap-2.5 mb-[18px]">
                        {ret.items?.map((item, i) => (
                          <div key={i} className="flex items-center gap-3 px-3 py-2.5 border border-brand-border rounded">
                            <div className="w-10 h-10 flex-shrink-0 bg-brand-dark overflow-hidden border border-brand-border">
                              {item.image ? <img src={getOptimizedImage(item.image, 150)} alt={item.name} className="w-full h-full object-cover" /> : <Package size={16} className="text-brand-muted m-3" stroke="currentColor" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="m-0 text-[13px] font-body">{item.name}</p>
                              <p className="mt-0.5 text-[11px] text-brand-muted font-body">
                                Size {item.size || "—"} · Qty {item.quantity}
                                {ret.type === "exchange" && item.exchangeToSize && <> → New size {item.exchangeToSize}</>}
                              </p>
                              {item.reason && <p className="mt-0.5 text-[11px] text-brand-muted font-body">Reason: {item.reason}</p>}
                            </div>
                            <span className="text-[13px] font-bold font-body">₹{(item.price * item.quantity).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>

                      {/* Refund/exchange details */}
                      {ret.type === "return" && (
                        <div className="flex items-center gap-2.5 px-3.5 py-3 border border-brand-border rounded mb-4 flex-wrap">
                          {ret.refundPreference === "wallet"
                            ? <Wallet size={15} className="text-[#E5A93D]" stroke="currentColor" />
                            : <Landmark size={15} className="text-[#4A90D9]" stroke="currentColor" />}
                          <span className="text-[13px] font-body">
                            Customer wants <strong>{ret.refundPreference === "wallet" ? "wallet credit" : "a refund"}</strong> of ₹{ret.refundAmount?.toLocaleString()}
                            {ret.refundPreference === "refund" && ret.customerUpiId && <> to UPI: <strong>{ret.customerUpiId}</strong></>}
                          </span>
                          {ret.refundMethod && (
                            <span className="text-[11px] text-brand-success ml-auto font-body">
                              ✓ Released via {ret.refundMethod === "razorpay_auto" ? "Razorpay" : ret.refundMethod === "wallet" ? "Wallet" : "Manual UPI"}
                              {ret.razorpayRefundId && ` (${ret.razorpayRefundId})`}
                            </span>
                          )}
                        </div>
                      )}

                      {ret.rejectionReason && (
                        <p className="text-xs text-brand-btn mb-4 font-body">Rejection reason: {ret.rejectionReason}</p>
                      )}

                      {ret.exchangeOrder && (
                        <p className="text-xs text-brand-success mb-4 font-body">
                          ✓ Replacement order created: #{(ret.exchangeOrder.toString ? ret.exchangeOrder.toString() : ret.exchangeOrder).slice(-8).toUpperCase()}
                        </p>
                      )}

                      {/* Actions */}
                      <div className="flex gap-2.5 flex-wrap">
                        {nextActions.map((action) => (
                          <button
                            key={action.value}
                            onClick={() => handleStatusChange(ret, action.value)}
                            disabled={updating === ret._id}
                            className={`px-4 py-[9px] rounded text-xs font-bold cursor-pointer font-body ${
                              action.value === "rejected"
                                ? "bg-transparent border border-brand-btn text-brand-btn"
                                : "bg-brand-btn border-none text-white"
                            }`}
                          >
                            {updating === ret._id ? "Working..." : action.label}
                          </button>
                        ))}

                        {ret.type === "return" && ret.status === "received" && (
                          // NOTE: text "#0A2A0A" is a near-miss of brand.successBg (#0A1A0A) —
                          // one digit different, not an exact match. Flagged rather than silently
                          // treated as the same token.
                          <button
                            onClick={() => releaseRefund(ret)}
                            disabled={updating === ret._id}
                            className="px-4 py-[9px] rounded text-xs font-bold cursor-pointer font-body bg-brand-success border-none"
                            style={{ color: "#0A2A0A" }}
                          >
                            {updating === ret._id ? "Processing..." : ret.refundPreference === "wallet" ? "Credit Wallet" : "Release Refund"}
                          </button>
                        )}

                        {ret.type === "exchange" && ret.status === "received" && (
                          <button
                            onClick={() => retryExchange(ret)}
                            disabled={updating === ret._id}
                            className="px-4 py-[9px] rounded text-xs font-bold cursor-pointer font-body bg-brand-success border-none"
                            style={{ color: "#0A2A0A" }}
                          >
                            {updating === ret._id ? "Retrying..." : "Retry Create Exchange Order"}
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Reject modal */}
      {rejectModal && (
        <div
          onClick={() => setRejectModal(null)}
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-[100] p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-brand-dark border border-brand-border rounded-lg p-7 w-full max-w-[420px]"
          >
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-[11px] text-brand-btn tracking-[0.2em] uppercase font-body m-0">
                Reject Request
              </p>
              <button onClick={() => setRejectModal(null)} className="bg-transparent border-none cursor-pointer text-brand-muted">
                <X size={18} />
              </button>
            </div>
            <p className="text-[13px] text-brand-muted mb-5 font-body">
              #{rejectModal._id.slice(-8).toUpperCase()}
            </p>

            <label className="text-[11px] text-brand-muted font-body block mb-1.5">Reason (shown to the customer)</label>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
              placeholder="e.g. Item shows signs of use beyond normal trial."
              className="w-full bg-brand-dark border border-brand-border rounded px-3 py-2.5 text-[13px] text-brand-gold outline-none mb-5 box-border resize-y font-body"
            />

            <div className="flex gap-2.5">
              <button
                onClick={() => setRejectModal(null)}
                className="flex-1 bg-transparent border border-brand-border rounded py-2.5 text-[13px] text-brand-muted cursor-pointer font-body"
              >
                Cancel
              </button>
              <button
                onClick={confirmReject}
                disabled={updating === rejectModal._id}
                className="flex-1 bg-brand-btn border-none rounded py-2.5 text-[13px] text-white font-bold cursor-pointer font-body"
              >
                {updating === rejectModal._id ? "Rejecting..." : "Confirm Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}