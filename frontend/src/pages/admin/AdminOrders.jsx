// pages/admin/AdminOrders.jsx
// Lists all customer orders — admin can view details and update order status (delivered, shipped, etc.)

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Search, Package, ChevronDown, ChevronUp, MapPin, CreditCard, Truck, X, Download } from "lucide-react";
import api from "../../services/api";

const STATUS_OPTIONS = ["placed", "confirmed", "processing", "shipped", "delivered", "cancelled"];

const STATUS_COLORS = {
    placed: "#FCFFFC",
    confirmed: "#4A90D9",
    processing: "#FCFFFC",
    shipped: "#4A90D9",
    delivered: "#2ECC71",
    cancelled: "#C0202A",
};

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

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const res = await api.get("/orders/admin/all");
            setOrders(res.data.orders);
            setError("");
        } catch (err) {
            setError("Failed to load orders.");
        } finally {
            setLoading(false);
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
            // Ask for courier/tracking details first — email goes out once confirmed.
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
            link.download = `invoice-${order._id.slice(-8).toUpperCase()}.pdf`;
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

    const filtered = orders.filter(o => {
        const matchesStatus = statusFilter === "all" || o.orderStatus === statusFilter;
        const q = search.toLowerCase();
        const matchesSearch =
            o._id.toLowerCase().includes(q) ||
            o.shippingAddress?.fullName?.toLowerCase().includes(q) ||
            o.user?.email?.toLowerCase().includes(q);
        return matchesStatus && matchesSearch;
    });

    return (
        <div style={{ minHeight: "100vh", paddingTop: "96px", background: "#1D1D1D", color: "#FCFFFC", fontFamily: "'Alegreya SC', serif" }}>

            {/* Header */}
            <div style={{ borderBottom: "1px solid #6C6D6E", padding: "48px 24px 28px", background: "#1D1D1D" }}>
                <div style={{ maxWidth: 1100, margin: "0 auto" }}>
                    <button
                        onClick={() => navigate("/admin")}
                        style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#6C6D6E", fontSize: 12, fontFamily: "'Alegreya SC', serif", background: "none", border: "none", cursor: "pointer", marginBottom: 16 }}
                    >
                        <ChevronLeft size={14} /> Back to Admin
                    </button>
                    <p style={{ fontSize: 11, color: "#C0202A", letterSpacing: "0.3em", textTransform: "uppercase", fontFamily: "'Alegreya SC', serif", margin: "0 0 8px" }}>
                        Admin · Order Management
                    </p>
                    <h1 style={{ fontSize: "clamp(24px, 4vw, 38px)", fontWeight: 800, margin: 0, letterSpacing: "-0.02em" }}>
                        Orders ({orders.length})
                    </h1>
                </div>
            </div>

            <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 16px" }}>

                {/* Search + Filter */}
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 24 }}>
                    <div style={{ position: "relative", flex: 1, minWidth: 220 }}>
                        <Search size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#6C6D6E" }} />
                        <input
                            type="text"
                            placeholder="Search by order ID, name, or email..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            style={{ width: "100%", background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 4, padding: "10px 12px 10px 38px", fontSize: 13, color: "#FCFFFC", outline: "none", boxSizing: "border-box" }}
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                        style={{ background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 4, padding: "10px 14px", fontSize: 13, color: "#FCFFFC", outline: "none", fontFamily: "'Alegreya SC', serif" }}
                    >
                        <option value="all">All statuses</option>
                        {STATUS_OPTIONS.map(s => (
                            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                    </select>
                </div>

                {/* Error */}
                {error && (
                    <div style={{ background: "#2A0A0A", border: "1px solid #C0202A", borderRadius: 4, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "#C0202A" }}>
                        {error}
                    </div>
                )}

                {/* Loading */}
                {loading ? (
                    <div style={{ textAlign: "center", padding: "60px 0", color: "#6C6D6E", fontFamily: "'Alegreya SC', serif" }}>
                        Loading orders...
                    </div>
                ) : filtered.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "60px 0" }}>
                        <Package size={32} stroke="#6C6D6E" style={{ marginBottom: 12 }} />
                        <p style={{ color: "#6C6D6E", fontSize: 15, margin: 0 }}>
                            {search || statusFilter !== "all" ? "No orders match your filters." : "No orders yet."}
                        </p>
                    </div>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        {filtered.map(order => {
                            const isOpen = expanded === order._id;
                            return (
                                <div
                                    key={order._id}
                                    style={{ background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 8, overflow: "hidden" }}
                                >
                                    {/* Row header */}
                                    <div
                                        onClick={() => setExpanded(isOpen ? null : order._id)}
                                        style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", cursor: "pointer" }}
                                    >
                                        <div style={{ flex: 1, minWidth: 180 }}>
                                            <p style={{ fontSize: 13, fontWeight: 600, color: "#FCFFFC", margin: "0 0 3px", fontFamily: "'Alegreya SC', serif" }}>
                                                #{order._id.slice(-8).toUpperCase()}
                                            </p>
                                            <p style={{ fontSize: 11, color: "#6C6D6E", margin: 0 }}>
                                                {order.shippingAddress?.fullName} · {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                            </p>
                                        </div>

                                        <p style={{ fontSize: 13, fontWeight: 700, color: "#FCFFFC", margin: 0, minWidth: 90 }}>
                                            ₹{order.total?.toLocaleString()}
                                        </p>

                                        <span style={{
                                            fontSize: 10, padding: "4px 10px", borderRadius: 20, fontFamily: "'Alegreya SC', serif",
                                            textTransform: "uppercase", letterSpacing: "0.05em",
                                            background: `${STATUS_COLORS[order.orderStatus]}22`,
                                            color: STATUS_COLORS[order.orderStatus],
                                            border: `1px solid ${STATUS_COLORS[order.orderStatus]}44`,
                                        }}>
                                            {order.orderStatus}
                                        </span>

                                        {/* Status selector */}
                                        <select
                                            value={order.orderStatus}
                                            onClick={e => e.stopPropagation()}
                                            onChange={e => handleStatusChange(order, e.target.value)}
                                            disabled={updating === order._id}
                                            style={{ background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 4, padding: "6px 10px", fontSize: 12, color: "#FCFFFC", outline: "none", fontFamily: "'Alegreya SC', serif" }}
                                        >
                                            {STATUS_OPTIONS.map(s => (
                                                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                                            ))}
                                        </select>

                                        {isOpen ? <ChevronUp size={16} stroke="#6C6D6E" /> : <ChevronDown size={16} stroke="#6C6D6E" />}
                                    </div>

                                    {/* Expanded detail */}
                                    {isOpen && (
                                        <div className="admin-order-detail-grid" style={{ borderTop: "1px solid #6C6D6E", padding: "20px", display: "grid", gridTemplateColumns: "1fr", gap: 24 }}>

                                            {/* Items */}
                                            <div>
                                                <p style={{ fontSize: 11, color: "#6C6D6E", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'Alegreya SC', serif", margin: "0 0 10px" }}>
                                                    Items ({order.items?.length})
                                                </p>
                                                {order.items?.map((item, i) => (
                                                    <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "center" }}>
                                                        <div style={{ width: 40, height: 40, borderRadius: 4, overflow: "hidden", background: "#1D1D1D", flexShrink: 0 }}>
                                                            {item.image && <img src={item.image} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                                                        </div>
                                                        <div style={{ flex: 1 }}>
                                                            <p style={{ fontSize: 12, color: "#FCFFFC", margin: "0 0 2px" }}>{item.name}</p>
                                                            <p style={{ fontSize: 11, color: "#6C6D6E", margin: 0, fontFamily: "'Alegreya SC', serif" }}>
                                                                {item.size && `${item.size} · `}Qty {item.quantity} · ₹{item.price}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))}
                                                <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #6C6D6E", fontSize: 12, color: "#6C6D6E", display: "flex", flexDirection: "column", gap: 4 }}>
                                                    <div style={{ display: "flex", justifyContent: "space-between" }}><span>Subtotal</span><span>₹{order.subtotal?.toLocaleString()}</span></div>
                                                    <div style={{ display: "flex", justifyContent: "space-between" }}><span>Delivery</span><span>₹{order.deliveryCharge?.toLocaleString() || 0}</span></div>
                                                    {order.discount > 0 && <div style={{ display: "flex", justifyContent: "space-between" }}><span>Discount</span><span>-₹{order.discount?.toLocaleString()}</span></div>}
                                                    <div style={{ display: "flex", justifyContent: "space-between", color: "#FCFFFC", fontWeight: 700, fontSize: 13 }}><span>Total</span><span>₹{order.total?.toLocaleString()}</span></div>
                                                </div>
                                            </div>

                                            {/* Address + Payment */}
                                            <div>
                                                <p style={{ fontSize: 11, color: "#6C6D6E", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'Alegreya SC', serif", margin: "0 0 10px", display: "flex", alignItems: "center", gap: 6 }}>
                                                    <MapPin size={12} /> Shipping Address
                                                </p>
                                                <p style={{ fontSize: 12, color: "#FCFFFC", lineHeight: 1.6, margin: "0 0 16px" }}>
                                                    {order.shippingAddress?.fullName}<br />
                                                    {order.shippingAddress?.addressLine1}{order.shippingAddress?.addressLine2 && `, ${order.shippingAddress.addressLine2}`}<br />
                                                    {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}<br />
                                                    {order.shippingAddress?.phone} · {order.shippingAddress?.email}
                                                </p>

                                                <p style={{ fontSize: 11, color: "#6C6D6E", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'Alegreya SC', serif", margin: "0 0 10px", display: "flex", alignItems: "center", gap: 6 }}>
                                                    <CreditCard size={12} /> Payment
                                                </p>
                                                <p style={{ fontSize: 12, color: "#FCFFFC", margin: 0 }}>
                                                    {order.paymentMethod === "cod" ? "Cash on Delivery" : "Razorpay"} · {" "}
                                                    <span style={{ color: order.paymentStatus === "paid" ? "#2ECC71" : order.paymentStatus === "failed" ? "#C0202A" : "#FCFFFC" }}>
                                                        {order.paymentStatus}
                                                    </span>
                                                </p>

                                                <button
                                                    onClick={() => handleDownloadInvoice(order)}
                                                    disabled={downloadingInvoice === order._id}
                                                    style={{ display: "flex", alignItems: "center", gap: 6, background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 4, padding: "7px 14px", fontSize: 12, color: "#FCFFFC", cursor: "pointer", fontFamily: "'Alegreya SC', serif", marginTop: 14 }}
                                                >
                                                    <Download size={13} /> {downloadingInvoice === order._id ? "Downloading..." : "Download Invoice"}
                                                </button>
                                                {order.cancelReason && (
                                                    <p style={{ fontSize: 12, color: "#C0202A", marginTop: 10 }}>
                                                        Cancel reason: {order.cancelReason}
                                                    </p>
                                                )}

                                                {(order.courierPartner || order.awbNumber || order.trackingLink) && (
                                                    <>
                                                        <p style={{ fontSize: 11, color: "#6C6D6E", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'Alegreya SC', serif", margin: "16px 0 10px", display: "flex", alignItems: "center", gap: 6 }}>
                                                            <Truck size={12} /> Shipping
                                                        </p>
                                                        <p style={{ fontSize: 12, color: "#FCFFFC", lineHeight: 1.6, margin: 0 }}>
                                                            {order.courierPartner && <>{order.courierPartner}<br /></>}
                                                            {order.awbNumber && <>AWB: {order.awbNumber}<br /></>}
                                                            {order.trackingLink && (
                                                                <a href={order.trackingLink} target="_blank" rel="noreferrer" style={{ color: "#FCFFFC" }}>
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
                    style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 16 }}
                >
                    <div
                        onClick={e => e.stopPropagation()}
                        style={{ background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 8, padding: 28, width: "100%", maxWidth: 420 }}
                    >
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                            <p style={{ fontSize: 11, color: "#C0202A", letterSpacing: "0.2em", textTransform: "uppercase", fontFamily: "'Alegreya SC', serif", margin: 0 }}>
                                Mark as Shipped
                            </p>
                            <button onClick={() => setShipModal(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#6C6D6E" }}>
                                <X size={18} />
                            </button>
                        </div>
                        <p style={{ fontSize: 13, color: "#6C6D6E", margin: "0 0 20px" }}>
                            #{shipModal._id.slice(-8).toUpperCase()} · {shipModal.shippingAddress?.fullName}
                        </p>

                        <label style={{ fontSize: 11, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif", display: "block", marginBottom: 6 }}>Courier Partner</label>
                        <input
                            type="text"
                            placeholder="e.g. Shiprocket, Delhivery"
                            value={shipForm.courierPartner}
                            onChange={e => setShipForm(f => ({ ...f, courierPartner: e.target.value }))}
                            style={{ width: "100%", background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 4, padding: "10px 12px", fontSize: 13, color: "#FCFFFC", outline: "none", marginBottom: 14, boxSizing: "border-box" }}
                        />

                        <label style={{ fontSize: 11, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif", display: "block", marginBottom: 6 }}>AWB / Tracking Number</label>
                        <input
                            type="text"
                            placeholder="e.g. SR1234567890"
                            value={shipForm.awbNumber}
                            onChange={e => setShipForm(f => ({ ...f, awbNumber: e.target.value }))}
                            style={{ width: "100%", background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 4, padding: "10px 12px", fontSize: 13, color: "#FCFFFC", outline: "none", marginBottom: 14, boxSizing: "border-box" }}
                        />

                        <label style={{ fontSize: 11, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif", display: "block", marginBottom: 6 }}>Tracking Link</label>
                        <input
                            type="text"
                            placeholder="https://shiprocket.co/tracking/..."
                            value={shipForm.trackingLink}
                            onChange={e => setShipForm(f => ({ ...f, trackingLink: e.target.value }))}
                            style={{ width: "100%", background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 4, padding: "10px 12px", fontSize: 13, color: "#FCFFFC", outline: "none", marginBottom: 20, boxSizing: "border-box" }}
                        />

                        <p style={{ fontSize: 11, color: "#6C6D6E", margin: "0 0 16px" }}>
                            This will email the customer with these tracking details.
                        </p>

                        <div style={{ display: "flex", gap: 10 }}>
                            <button
                                onClick={() => setShipModal(null)}
                                style={{ flex: 1, background: "none", border: "1px solid #6C6D6E", borderRadius: 4, padding: "10px", fontSize: 13, color: "#6C6D6E", cursor: "pointer", fontFamily: "'Alegreya SC', serif" }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmShip}
                                disabled={updating === shipModal._id}
                                style={{ flex: 1, background: "#C0202A", border: "none", borderRadius: 4, padding: "10px", fontSize: 13, color: "#fff", fontWeight: 700, cursor: "pointer", fontFamily: "'Alegreya SC', serif" }}
                            >
                                {updating === shipModal._id ? "Sending..." : "Confirm & Notify Customer"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                @media (min-width: 700px) {
                    .admin-order-detail-grid { grid-template-columns: 1fr 1fr !important; }
                }
            `}</style>
        </div>
    );
}