// pages/admin/AdminOrders.jsx
// Lists all customer orders — admin can view details and update order status (delivered, shipped, etc.)

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Search, Package, ChevronDown, ChevronUp, MapPin, CreditCard, Truck, X, Download, Plus, Trash2 } from "lucide-react";
import { getOptimizedImage } from "../../utils/cloudinaryImage";
import api from "../../services/api";
import AdminNotificationBell from "../../components/AdminNotificationBell";

// Use the filename the server sent (the invoice ID); fall back to the given name
const getFileName = (res, fallback) => {
  const m = /filename="?([^";]+)"?/i.exec(res.headers?.["content-disposition"] || "");
  return m ? m[1] : fallback;
};

// Order label shown in the admin panel: the new invoice ID, or the old 8-char code for
// orders that don't have an invoice ID yet (placed before the invoice update)
const orderLabel = (order) => order.invoiceId || order._id.slice(-8).toUpperCase();

const STATUS_OPTIONS = ["placed", "confirmed", "processing", "shipped", "delivered", "cancelled"];

// NOTE: "confirmed" / "shipped" use #4A90D9 (blue) — this hex has no matching token
// anywhere in tailwind.config.js. Left as an arbitrary value and flagged; add a
// brand.info token (or point me to an existing one) to remove the arbitrary value.
const STATUS_STYLES = {
    placed:     { bg: "bg-brand-gold/[13%]",    text: "text-brand-gold",    border: "border-brand-gold/[27%]" },
    confirmed:  { bg: "bg-[#4A90D9]/20",        text: "text-[#4A90D9]",     border: "border-[#4A90D9]/40" },
    processing: { bg: "bg-brand-gold/[13%]",    text: "text-brand-gold",    border: "border-brand-gold/[27%]" },
    shipped:    { bg: "bg-[#4A90D9]/20",        text: "text-[#4A90D9]",     border: "border-[#4A90D9]/40" },
    delivered:  { bg: "bg-brand-success/[13%]", text: "text-brand-success", border: "border-brand-success/[27%]" },
    cancelled:  { bg: "bg-brand-btn/[13%]",     text: "text-brand-btn",     border: "border-brand-btn/[27%]" },
};

const EMPTY_ADMIN_ORDER = {
    userEmail: "",
    items: [{ product: "", quantity: 1, size: "" }],
    shippingAddress: { fullName: "", phone: "", email: "", addressLine1: "", addressLine2: "", city: "", state: "", pincode: "" },
    couponCode: "",
};

const fieldClass = "w-full bg-brand-dark border border-brand-border rounded px-3 py-2.5 text-[13px] text-brand-gold outline-none box-border font-body";
const fieldClassSm = "bg-brand-dark border border-brand-border rounded px-2.5 py-2 text-xs text-brand-gold outline-none box-border font-body";
const modalLabelClass = "text-[11px] text-brand-muted font-body block mb-1.5";

export default function AdminOrders() {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [expanded, setExpanded] = useState(null);
    const [updating, setUpdating] = useState(null);
    const [shipModal, setShipModal] = useState(null); // order object being shipped, or null
    const [shipForm, setShipForm] = useState({ courierPartner: "", awbNumber: "", trackingLink: "" });
    const [downloadingInvoice, setDownloadingInvoice] = useState(null);
    const [newOrderModal, setNewOrderModal] = useState(false);
    const [newOrder, setNewOrder] = useState(EMPTY_ADMIN_ORDER);
    const [creatingOrder, setCreatingOrder] = useState(false);
    const [createError, setCreateError] = useState("");

    useEffect(() => {
        fetchOrders();
        // Poll for changes made from the customer side (cancellations, etc.)
        // so this list stays live without needing a manual refresh.
        const interval = setInterval(() => fetchOrders({ silent: true }), 15000);
        return () => clearInterval(interval);
    }, []);

    const fetchOrders = async ({ silent = false } = {}) => {
        try {
            if (!silent) setLoading(true);
            const res = await api.get("/orders/admin/all");
            setOrders(res.data.orders);
            setError("");
        } catch (err) {
            if (!silent) setError("Failed to load orders.");
        } finally {
            if (!silent) setLoading(false);
        }
    };

    const updateStatus = async (orderId, body) => {
        setUpdating(orderId);
        try {
            const res = await api.put(`/orders/admin/${orderId}/status`, body);
            setOrders(prev => prev.map(o => o._id === orderId ? res.data.order : o));
        } catch {
            alert("Failed to update order status.");
        } finally {
            setUpdating(null);
        }
    };

    const handleStatusChange = (order, newStatus) => {
        if (newStatus === "shipped") {
            setShipForm({
                courierPartner: order.courierPartner || "",
                awbNumber: order.awbNumber || "",
                trackingLink: order.trackingLink || "",
            });
            setShipModal(order);
            return;
        }
        updateStatus(order._id, { orderStatus: newStatus });
    };

    const confirmShip = () => {
        updateStatus(shipModal._id, { orderStatus: "shipped", ...shipForm });
        setShipModal(null);
    };

    const handleDownloadInvoice = async (order) => {
        setDownloadingInvoice(order._id);
        try {
            const res = await api.get(`/orders/${order._id}/invoice`, { responseType: "blob" });
            const url = window.URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
            const link = document.createElement("a");
            link.href = url;
            link.download = getFileName(res, `${order.invoiceId || "invoice-" + order._id.slice(-8).toUpperCase()}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch {
            alert("Failed to download invoice.");
        } finally {
            setDownloadingInvoice(null);
        }
    };

    const updateNewOrderItem = (index, key, value) => {
        setNewOrder((prev) => {
            const items = [...prev.items];
            items[index] = { ...items[index], [key]: value };
            return { ...prev, items };
        });
    };
    const addNewOrderItem = () => setNewOrder((prev) => ({ ...prev, items: [...prev.items, { product: "", quantity: 1, size: "" }] }));
    const removeNewOrderItem = (index) => setNewOrder((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== index) }));
    const updateNewOrderAddress = (key, value) => setNewOrder((prev) => ({ ...prev, shippingAddress: { ...prev.shippingAddress, [key]: value } }));

    const submitNewOrder = async () => {
        setCreateError("");
        setCreatingOrder(true);
        try {
            const res = await api.post("/orders/admin/create", newOrder);
            setOrders((prev) => [res.data.order, ...prev]);
            setNewOrderModal(false);
            setNewOrder(EMPTY_ADMIN_ORDER);
        } catch (err) {
            setCreateError(err.response?.data?.message || "Failed to create order.");
        } finally {
            setCreatingOrder(false);
        }
    };

    const filtered = orders.filter(o => {
        const matchesStatus = statusFilter === "all" || o.orderStatus === statusFilter;
        const q = search.toLowerCase();
        const matchesSearch =
            o._id.toLowerCase().includes(q) ||
            o.invoiceId?.toLowerCase().includes(q) ||
            o.shippingAddress?.fullName?.toLowerCase().includes(q) ||
            o.user?.email?.toLowerCase().includes(q);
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
                        Admin · Order Management
                    </p>
                    <h1 className="text-[clamp(24px,4vw,38px)] font-extrabold tracking-[-0.02em] m-0 text-brand-heading font-display">
                        Orders ({orders.length})
                    </h1>
                    <button
                        onClick={() => { setCreateError(""); setNewOrder(EMPTY_ADMIN_ORDER); setNewOrderModal(true); }}
                        className="inline-flex items-center gap-1.5 mt-4 bg-brand-btn border-none rounded px-4 py-[9px] text-xs font-bold text-white cursor-pointer font-body"
                    >
                        <Plus size={14} /> New Order (Phone / In-Person)
                    </button>
                </div>
            </div>

            <div className="max-w-[1100px] mx-auto px-4 py-6">

                {/* Search + Filter */}
                <div className="flex gap-3 flex-wrap mb-6">
                    <div className="relative flex-1 min-w-[220px]">
                        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" />
                        <input
                            type="text"
                            placeholder="Search by invoice ID, name, or email..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full bg-brand-dark border border-brand-border rounded pl-[38px] pr-3 py-2.5 text-[13px] text-brand-gold outline-none box-border font-body"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                        className="bg-brand-dark border border-brand-border rounded px-3.5 py-2.5 text-[13px] text-brand-gold outline-none font-body"
                    >
                        <option value="all">All statuses</option>
                        {STATUS_OPTIONS.map(s => (
                            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                    </select>
                </div>

                {/* Error */}
                {error && (
                    <div className="bg-brand-errorBg border border-brand-btn rounded px-3.5 py-2.5 mb-4 text-[13px] text-brand-btn font-body">
                        {error}
                    </div>
                )}

                {/* Loading */}
                {loading ? (
                    <div className="text-center py-16 text-brand-muted font-body">
                        Loading orders...
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-16">
                        <Package size={32} className="mb-3 text-brand-muted mx-auto" stroke="currentColor" />
                        <p className="text-brand-muted text-[15px] m-0 font-body">
                            {search || statusFilter !== "all" ? "No orders match your filters." : "No orders yet."}
                        </p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        {filtered.map(order => {
                            const isOpen = expanded === order._id;
                            const statusStyle = STATUS_STYLES[order.orderStatus] || STATUS_STYLES.placed;
                            return (
                                <div
                                    key={order._id}
                                    className="bg-brand-dark border border-brand-border rounded-lg overflow-hidden"
                                >
                                    {/* Row header */}
                                    <div
                                        onClick={() => setExpanded(isOpen ? null : order._id)}
                                        className="px-5 py-4 flex items-center gap-4 flex-wrap cursor-pointer"
                                    >
                                        <div className="flex-1 min-w-[180px]">
                                            <p className="text-[13px] font-semibold text-brand-gold mb-[3px] font-body">
                                                #{orderLabel(order)}
                                            </p>
                                            <p className="text-[11px] text-brand-muted m-0 font-body">
                                                {order.shippingAddress?.fullName} · {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                            </p>
                                        </div>

                                        <p className="text-[13px] font-bold text-brand-gold m-0 min-w-[90px] font-body">
                                            ₹{order.total?.toLocaleString()}
                                        </p>

                                        <span className={`text-[10px] px-2.5 py-1 rounded-full uppercase tracking-[0.05em] font-body border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}>
                                            {order.orderStatus}
                                            {order.orderStatus === "cancelled" && order.cancelledBy && (
                                                ` · by ${order.cancelledBy}`
                                            )}
                                        </span>

                                        {/* Status selector */}
                                        <select
                                            value={order.orderStatus}
                                            onClick={e => e.stopPropagation()}
                                            onChange={e => handleStatusChange(order, e.target.value)}
                                            disabled={updating === order._id}
                                            className="bg-brand-dark border border-brand-border rounded px-2.5 py-1.5 text-xs text-brand-gold outline-none font-body"
                                        >
                                            {STATUS_OPTIONS.map(s => (
                                                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                                            ))}
                                        </select>

                                        {isOpen ? <ChevronUp size={16} className="text-brand-muted" stroke="currentColor" /> : <ChevronDown size={16} className="text-brand-muted" stroke="currentColor" />}
                                    </div>

                                    {/* Expanded detail */}
                                    {isOpen && (
                                        <div className="border-t border-brand-border p-5 grid grid-cols-1 gap-6 md:grid-cols-2">

                                            {/* Items */}
                                            <div>
                                                <p className="text-[11px] text-brand-muted uppercase tracking-[0.1em] font-body mb-2.5">
                                                    Items ({order.items?.length})
                                                </p>
                                                {order.items?.map((item, i) => (
                                                    <div key={i} className="flex gap-2.5 mb-2.5 items-center">
                                                        <div className="w-10 h-10 rounded overflow-hidden bg-brand-dark flex-shrink-0">
                                                            {item.image && <img src={getOptimizedImage(item.image, 150)} alt={item.name} className="w-full h-full object-cover" />}
                                                        </div>
                                                        <div className="flex-1">
                                                            <p className="text-xs text-brand-gold mb-0.5 font-body">{item.name}</p>
                                                            <p className="text-[11px] text-brand-muted m-0 font-body">
                                                                {item.size && `${item.size} · `}Qty {item.quantity} · ₹{item.price}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))}
                                                <div className="mt-3 pt-3 border-t border-brand-border text-xs text-brand-muted flex flex-col gap-1 font-body">
                                                    <div className="flex justify-between"><span>Subtotal</span><span>₹{order.subtotal?.toLocaleString()}</span></div>
                                                    {order.discount > 0 && <div className="flex justify-between"><span>Discount</span><span>-₹{order.discount?.toLocaleString()}</span></div>}
                                                    <div className="flex justify-between text-brand-gold font-bold text-[13px]"><span>Total</span><span>₹{order.total?.toLocaleString()}</span></div>
                                                </div>
                                            </div>

                                            {/* Address + Payment */}
                                            <div>
                                                <p className="text-[11px] text-brand-muted uppercase tracking-[0.1em] font-body mb-2.5 flex items-center gap-1.5">
                                                    <MapPin size={12} /> Shipping Address
                                                </p>
                                                <p className="text-xs text-brand-gold leading-relaxed mb-4 font-body">
                                                    {order.shippingAddress?.fullName}<br />
                                                    {order.shippingAddress?.addressLine1}{order.shippingAddress?.addressLine2 && `, ${order.shippingAddress.addressLine2}`}<br />
                                                    {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}<br />
                                                    {order.shippingAddress?.phone} · {order.shippingAddress?.email}
                                                </p>

                                                <p className="text-[11px] text-brand-muted uppercase tracking-[0.1em] font-body mb-2.5 flex items-center gap-1.5">
                                                    <CreditCard size={12} /> Payment
                                                </p>
                                                <p className="text-xs text-brand-gold m-0 font-body">
                                                    {order.paymentMethod === "cod" ? "Cash on Delivery" : "Razorpay"} · {" "}
                                                    <span className={
                                                        order.paymentStatus === "paid" ? "text-brand-success" :
                                                        order.paymentStatus === "failed" ? "text-brand-btn" :
                                                        "text-brand-gold"
                                                    }>
                                                        {order.paymentStatus}
                                                    </span>
                                                </p>

                                                {["confirmed", "processing", "shipped", "delivered"].includes(order.orderStatus) && (
                                                    <button
                                                        onClick={() => handleDownloadInvoice(order)}
                                                        disabled={downloadingInvoice === order._id}
                                                        className="flex items-center gap-1.5 bg-brand-dark border border-brand-border rounded px-3.5 py-[7px] text-xs text-brand-gold cursor-pointer font-body mt-3.5"
                                                    >
                                                        <Download size={13} /> {downloadingInvoice === order._id ? "Downloading..." : "Download Invoice"}
                                                    </button>
                                                )}
                                                {order.cancelReason && (
                                                    <p className="text-xs text-brand-btn mt-2.5 font-body">
                                                        Cancel reason: {order.cancelReason}
                                                    </p>
                                                )}
                                                {order.orderStatus === "cancelled" && order.cancelledBy && (
                                                    <p className="text-xs text-brand-muted mt-1.5 font-body">
                                                        Cancelled by: {order.cancelledBy === "customer" ? "Customer" : order.cancelledBy === "admin" ? "Admin" : "System (unpaid order)"}
                                                    </p>
                                                )}

                                                {(order.courierPartner || order.awbNumber || order.trackingLink) && (
                                                    <>
                                                        <p className="text-[11px] text-brand-muted uppercase tracking-[0.1em] font-body mt-4 mb-2.5 flex items-center gap-1.5">
                                                            <Truck size={12} /> Shipping
                                                        </p>
                                                        <p className="text-xs text-brand-gold leading-relaxed m-0 font-body">
                                                            {order.courierPartner && <>{order.courierPartner}<br /></>}
                                                            {order.awbNumber && <>AWB: {order.awbNumber}<br /></>}
                                                            {order.trackingLink && (
                                                                <a href={order.trackingLink} target="_blank" rel="noreferrer" className="text-brand-gold">
                                                                    {order.trackingLink}
                                                                </a>
                                                            )}
                                                        </p>
                                                    </>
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

            {/* Ship order modal — collects courier/tracking info before the "shipped" email goes out */}
            {shipModal && (
                <div
                    onClick={() => setShipModal(null)}
                    className="fixed inset-0 bg-black/70 flex items-center justify-center z-[100] p-4"
                >
                    <div
                        onClick={e => e.stopPropagation()}
                        className="bg-brand-dark border border-brand-border rounded-lg p-7 w-full max-w-[420px]"
                    >
                        <div className="flex items-center justify-between mb-1.5">
                            <p className="text-[11px] text-brand-btn tracking-[0.2em] uppercase font-body m-0">
                                Mark as Shipped
                            </p>
                            <button onClick={() => setShipModal(null)} className="bg-transparent border-none cursor-pointer text-brand-muted">
                                <X size={18} />
                            </button>
                        </div>
                        <p className="text-[13px] text-brand-muted mb-5 font-body">
                            #{orderLabel(shipModal)} · {shipModal.shippingAddress?.fullName}
                        </p>

                        <label className={modalLabelClass}>Courier Partner</label>
                        <input
                            type="text"
                            placeholder="Ekart, Delhivery"
                            value={shipForm.courierPartner}
                            onChange={e => setShipForm(f => ({ ...f, courierPartner: e.target.value }))}
                            className={`${fieldClass} mb-3.5`}
                        />

                        <label className={modalLabelClass}>AWB / Tracking Number</label>
                        <input
                            type="text"
                            placeholder="EK1234567890"
                            value={shipForm.awbNumber}
                            onChange={e => setShipForm(f => ({ ...f, awbNumber: e.target.value }))}
                            className={`${fieldClass} mb-3.5`}
                        />

                        <label className={modalLabelClass}>Tracking Link</label>
                        <input
                            type="text"
                            placeholder="https://Ekart.co/tracking/..."
                            value={shipForm.trackingLink}
                            onChange={e => setShipForm(f => ({ ...f, trackingLink: e.target.value }))}
                            className={`${fieldClass} mb-5`}
                        />

                        <p className="text-[11px] text-brand-muted mb-4 font-body">
                            This will email the customer with these tracking details.
                        </p>

                        <div className="flex gap-2.5">
                            <button
                                onClick={() => setShipModal(null)}
                                className="flex-1 bg-transparent border border-brand-border rounded py-2.5 text-[13px] text-brand-muted cursor-pointer font-body"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmShip}
                                disabled={updating === shipModal._id}
                                className="flex-1 bg-brand-btn border-none rounded py-2.5 text-[13px] text-white font-bold cursor-pointer font-body"
                            >
                                {updating === shipModal._id ? "Sending..." : "Confirm & Notify Customer"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* New order modal — for phone/in-person orders admin enters manually */}
            {newOrderModal && (
                <div
                    onClick={() => setNewOrderModal(false)}
                    className="fixed inset-0 bg-black/70 flex items-center justify-center z-[100] p-4"
                >
                    <div
                        onClick={e => e.stopPropagation()}
                        className="bg-brand-dark border border-brand-border rounded-lg p-7 w-full max-w-[520px] max-h-[88vh] overflow-y-auto"
                    >
                        <div className="flex items-center justify-between mb-1.5">
                            <p className="text-[11px] text-brand-btn tracking-[0.2em] uppercase font-body m-0">
                                New Manual Order
                            </p>
                            <button onClick={() => setNewOrderModal(false)} className="bg-transparent border-none cursor-pointer text-brand-muted">
                                <X size={18} />
                            </button>
                        </div>
                        <p className="text-xs text-brand-muted mb-5 font-body">
                            For orders taken over the phone or in person. Customer must already have an account. Always Cash on Delivery.
                        </p>

                        <label className={modalLabelClass}>Customer Email</label>
                        <input
                            type="email"
                            placeholder="customer@example.com"
                            value={newOrder.userEmail}
                            onChange={e => setNewOrder(prev => ({ ...prev, userEmail: e.target.value }))}
                            className={`${fieldClass} mb-4`}
                        />

                        <label className={modalLabelClass}>Items</label>
                        {newOrder.items.map((item, i) => (
                            <div key={i} className="flex gap-2 mb-2">
                                <input
                                    type="text" placeholder="Product ID"
                                    value={item.product}
                                    onChange={e => updateNewOrderItem(i, "product", e.target.value)}
                                    className={`${fieldClassSm} flex-[2]`}
                                />
                                <input
                                    type="text" placeholder="Size"
                                    value={item.size}
                                    onChange={e => updateNewOrderItem(i, "size", e.target.value)}
                                    className={`${fieldClassSm} flex-1`}
                                />
                                <input
                                    type="number" min="1" placeholder="Qty"
                                    value={item.quantity}
                                    onChange={e => updateNewOrderItem(i, "quantity", Number(e.target.value))}
                                    className={`${fieldClassSm} w-[60px]`}
                                />
                                {newOrder.items.length > 1 && (
                                    <button onClick={() => removeNewOrderItem(i)} className="bg-transparent border-none text-brand-btn cursor-pointer p-1">
                                        <Trash2 size={15} />
                                    </button>
                                )}
                            </div>
                        ))}
                        <button
                            onClick={addNewOrderItem}
                            className="inline-flex items-center gap-1 bg-transparent border border-dashed border-brand-border rounded px-3 py-1.5 text-xs text-brand-muted cursor-pointer mb-4 font-body"
                        >
                            <Plus size={12} /> Add Item
                        </button>

                        <label className={modalLabelClass}>Shipping Address</label>
                        <div className="grid grid-cols-2 gap-2 mb-4">
                            <input placeholder="Full Name" value={newOrder.shippingAddress.fullName} onChange={e => updateNewOrderAddress("fullName", e.target.value)} className={fieldClassSm} />
                            <input placeholder="Phone" value={newOrder.shippingAddress.phone} onChange={e => updateNewOrderAddress("phone", e.target.value)} className={fieldClassSm} />
                            <input placeholder="Email" value={newOrder.shippingAddress.email} onChange={e => updateNewOrderAddress("email", e.target.value)} className={`${fieldClassSm} col-span-2`} />
                            <input placeholder="Address Line 1" value={newOrder.shippingAddress.addressLine1} onChange={e => updateNewOrderAddress("addressLine1", e.target.value)} className={`${fieldClassSm} col-span-2`} />
                            <input placeholder="Address Line 2 (optional)" value={newOrder.shippingAddress.addressLine2} onChange={e => updateNewOrderAddress("addressLine2", e.target.value)} className={`${fieldClassSm} col-span-2`} />
                            <input placeholder="City" value={newOrder.shippingAddress.city} onChange={e => updateNewOrderAddress("city", e.target.value)} className={fieldClassSm} />
                            <input placeholder="State" value={newOrder.shippingAddress.state} onChange={e => updateNewOrderAddress("state", e.target.value)} className={fieldClassSm} />
                            <input placeholder="Pincode" value={newOrder.shippingAddress.pincode} onChange={e => updateNewOrderAddress("pincode", e.target.value)} className={`${fieldClassSm} col-span-2`} />
                        </div>

                        <label className={modalLabelClass}>Coupon Code (optional)</label>
                        <input
                            type="text" placeholder="e.g. WELCOME15"
                            value={newOrder.couponCode}
                            onChange={e => setNewOrder(prev => ({ ...prev, couponCode: e.target.value }))}
                            className={`${fieldClass} mb-4`}
                        />

                        {createError && <p className="text-xs text-brand-btn mb-4 font-body">{createError}</p>}

                        <div className="flex gap-2.5">
                            <button
                                onClick={() => setNewOrderModal(false)}
                                className="flex-1 bg-transparent border border-brand-border rounded py-2.5 text-[13px] text-brand-muted cursor-pointer font-body"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={submitNewOrder}
                                disabled={creatingOrder}
                                className="flex-1 bg-brand-btn border-none rounded py-2.5 text-[13px] text-white font-bold cursor-pointer font-body"
                            >
                                {creatingOrder ? "Creating..." : "Create Order"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}