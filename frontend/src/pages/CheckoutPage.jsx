// pages/CheckoutPage.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, MapPin, FileText, CreditCard, Truck, ShieldCheck, Save } from "lucide-react";
import { useCartWishlist } from "../context/CartWishlistContext";
import { useLaunchLock } from "../context/LaunchLockcontext";
import api from "../services/api";

const EMPTY_ADDRESS = {
    fullName: "", phone: "", email: "",
    addressLine1: "", addressLine2: "",
    city: "", state: "", pincode: "", country: "", notes: "",
};

export default function CheckoutPage() {
    const navigate = useNavigate();
    const { cartItems, subtotal, deliveryCharge, discount, total, clearCart, appliedCoupon, removeCoupon } = useCartWishlist();
    const { locked } = useLaunchLock();

    const [address, setAddress] = useState(EMPTY_ADDRESS);
    const [paymentMethod, setPaymentMethod] = useState("razorpay");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [addressLoading, setAddressLoading] = useState(true);
    const [saveAddress, setSaveAddress] = useState(true);
    const [addressSaved, setAddressSaved] = useState(false); // shows confirmation

    const updateAddress = (key, value) =>
        setAddress(prev => ({ ...prev, [key]: value }));

    // ── Auto-fill saved address on mount ──────────────────────────────
    useEffect(() => {
        const fetchAddress = async () => {
            try {
                const res = await api.get("/auth/address");
                const saved = res.data.address;
                if (saved && Object.values(saved).some(v => v)) {
                    setAddress(prev => ({ ...prev, ...saved }));
                }
            } catch (err) {
                // Not logged in or no address saved — leave form empty
            } finally {
                setAddressLoading(false);
            }
        };
        fetchAddress();
    }, []);

    // ── Save address to profile (single source of truth) ──────────────
    // FIX #2: persistAddress and handleSaveNow used to duplicate the same
    // api.put(...) + confirmation logic. Consolidated into one function.
    // Pass { force: true } to bypass the "save this address" checkbox
    // (used by the manual "Save Now" button).
    const persistAddress = async ({ force = false } = {}) => {
        if (!force && !saveAddress) return;
        try {
            await api.put("/auth/address", address);
            setAddressSaved(true);
            setTimeout(() => setAddressSaved(false), 3000);
        } catch (err) {
            console.error("Failed to save address:", err);
        }
    };

    const handleSaveNow = () => persistAddress({ force: true });

    // ── Razorpay ──────────────────────────────────────────────────────
    const loadRazorpayScript = () =>
        new Promise(resolve => {
            if (document.getElementById("razorpay-script")) return resolve(true);
            const script = document.createElement("script");
            script.id = "razorpay-script";
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });

    const handleRazorpayPayment = async (orderId, amount) => {
        const loaded = await loadRazorpayScript();
        if (!loaded) {
            setError("Failed to load payment gateway. Please try again.");
            setLoading(false);
            return;
        }

        const options = {
            key: process.env.REACT_APP_RAZORPAY_KEY_ID,
            amount: Math.round(amount * 100),
            currency: "INR",
            name: "RetroRiwaaz",
            description: "Heritage Clothing Order",
            order_id: orderId,
            handler: async (response) => {
                try {
                    await api.post("/orders/verify-payment", {
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_signature: response.razorpay_signature,
                    });
                    await persistAddress();
                    clearCart();
                    removeCoupon();
                    navigate("/orders");
                } catch {
                    setError("Payment verification failed. Contact support.");
                } finally {
                    setLoading(false);
                }
            },
            prefill: {
                name: address.fullName,
                email: address.email,
                contact: address.phone,
            },
            method: {
                upi: true,
                card: true,
                netbanking: true,
                wallet: true,
            },
            theme: { color: "#C0202A" },
            modal: { ondismiss: () => setLoading(false) },
        };

        const rzp = new window.Razorpay(options);
        rzp.on("payment.failed", function (response) {
            setError("Payment failed: " + response.error.description);
            setLoading(false);
        });
        try {
            rzp.open();
        } catch (err) {
            setError("Failed to open payment gateway.");
            setLoading(false);
        }
    };

    // ── Submit ─────────────────────────────────────────────────────────
    const handlePlaceOrder = async () => {
        setError("");

        if (!address.fullName.trim()) return setError("Full name is required.");
        if (!address.phone.trim()) return setError("Phone number is required.");
        if (!/^\d{10}$/.test(address.phone)) return setError("Enter a valid 10-digit phone number.");
        if (!address.email.trim()) return setError("Email is required.");
        if (!address.addressLine1.trim()) return setError("Address is required.");
        if (!address.city.trim()) return setError("City is required.");
        if (!address.state.trim()) return setError("State is required.");
        if (!/^\d{6}$/.test(address.pincode)) return setError("Enter a valid 6-digit pincode.");
        if (!address.country.trim()) return setError("Country is required.");
        if (cartItems.length === 0) return setError("Your cart is empty.");

        const orderPayload = {
            items: cartItems.map(item => ({
                // FIX #1: cart items store the Mongo ObjectId as `_id`
                // (that's what your Product/Cart documents use), not
                // `productId` or `id`. The old fallback chain
                // (item.productId || item.id) evaluated to undefined for
                // most items, which is exactly what was causing the
                // POST /api/orders 400 — the backend's required `product`
                // field failed validation. Added `_id` to the chain.
                product: item.productId || item._id || item.id,
                name: item.name,
                image: item.image || item.images?.[0] || "",
                price: item.price,
                quantity: item.quantity,
                // FIX #3: size/color are optional variants — some
                // products (accessories, home decor) won't have them.
                // Left as-is here since that's correct behavior, but
                // flagging: make sure these are NOT `required: true`
                // on the backend Order schema, or this will silently
                // reproduce the same 400 for those product types.
                size: item.selectedSize || item.size,
                color: item.color,
            })),
            shippingAddress: address,
            paymentMethod,
            subtotal,
            deliveryCharge,
            discount,
            couponCode: appliedCoupon?.code || "",
            total,
        };

        setLoading(true);
        try {
            const res = await api.post("/orders", orderPayload);

            if (paymentMethod === "razorpay") {
                // FIX #4: if order creation succeeds (200) but the
                // backend's Razorpay order-creation call silently failed,
                // razorpayOrderId can come back undefined. Opening the
                // Razorpay modal with a bad order_id fails confusingly.
                // Guard against it explicitly.
                if (!res.data.razorpayOrderId) {
                    setError("Could not initiate payment. Please try again.");
                    setLoading(false);
                    return;
                }
                await handleRazorpayPayment(res.data.razorpayOrderId, total);
            } else {
                await persistAddress();
                clearCart();
                removeCoupon();
                navigate("/orders");
            }
        } catch (err) {
            setError(err.response?.data?.message || "Failed to place order. Please try again.");
            setLoading(false);
        }
    };

    if (cartItems.length === 0) {
        return (
            <div style={{ minHeight: "100vh", paddingTop: "96px", background: "#1D1D1D", color: "#6C6D6E", fontFamily: "'Alegreya SC', serif", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
                <p style={{ fontSize: 14 }}>Your cart is empty.</p>
                <button onClick={() => navigate("/ShopAll")} style={{ background: "#C0202A", color: "#fff", border: "none", borderRadius: 4, padding: "10px 24px", fontFamily: "'Alegreya SC', serif", fontSize: 12, cursor: "pointer" }}>
                    Shop Now
                </button>
            </div>
        );
    }

    return (
        <div style={{ minHeight: "100vh", paddingTop: "96px", background: "#1D1D1D", color: "#FCFFFC", fontFamily: "'Alegreya SC', serif" }}>

            {/* Header */}
            <div style={{ borderBottom: "1px solid #6C6D6E", padding: "48px 24px 28px", background: "#1D1D1D" }}>
                <div style={{ maxWidth: 1100, margin: "0 auto" }}>
                    <button onClick={() => navigate(-1)} style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#6C6D6E", fontSize: 12, fontFamily: "'Alegreya SC', serif", background: "none", border: "none", cursor: "pointer", marginBottom: 16 }}>
                        <ChevronLeft size={14} /> Back
                    </button>
                    <p style={{ fontSize: 11, color: "#C0202A", letterSpacing: "0.3em", textTransform: "uppercase", fontFamily: "'Alegreya SC', serif", margin: "0 0 8px" }}>
                        Secure Checkout
                    </p>
                    <h1 style={{ fontSize: "clamp(24px, 4vw, 36px)", fontWeight: 800, margin: 0, letterSpacing: "-0.02em" }}>
                        Complete Your Order
                    </h1>
                </div>
            </div>

            {/* Body */}
            <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 16px" }}>

                {error && (
                    <div style={{ background: "#2A0A0A", border: "1px solid #C0202A", borderRadius: 4, padding: "10px 14px", marginBottom: 24, fontSize: 13, color: "#C0202A", fontFamily: "'Alegreya SC', serif" }}>
                        {error}
                    </div>
                )}

                {/* Address saved confirmation */}
                {addressSaved && (
                    <div style={{ background: "#0A1A0A", border: "1px solid #2ECC71", borderRadius: 4, padding: "10px 14px", marginBottom: 24, fontSize: 13, color: "#2ECC71", fontFamily: "'Alegreya SC', serif" }}>
                        ✓ Address saved to your profile
                    </div>
                )}

                <div className="checkout-layout" style={{ display: "grid", gridTemplateColumns: "1fr", gap: 24, alignItems: "start" }}>

                    {/* ── LEFT COLUMN ─────────────────────────────────────── */}
                    <div className="checkout-left" style={{ display: "flex", flexDirection: "column", gap: 20 }}>

                        {/* Delivery Address */}
                        <CheckSection icon={<MapPin size={14} />} title="Delivery Address">
                            {addressLoading ? (
                                <p style={{ fontSize: 12, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif", margin: 0 }}>
                                    Loading saved address...
                                </p>
                            ) : (
                                <>
                                    <div className="checkout-address-grid" style={{ display: "grid", gridTemplateColumns: "1fr", gap: 14 }}>
                                        <Field label="Full Name" span={2}>
                                            <input type="text" value={address.fullName} onChange={e => updateAddress("fullName", e.target.value)} placeholder="Arjun Mehta" style={inputStyle} />
                                        </Field>
                                        <Field label="Phone Number">
                                            <input type="tel" value={address.phone} onChange={e => updateAddress("phone", e.target.value)} placeholder="10-digit number" maxLength={10} style={inputStyle} />
                                        </Field>
                                        <Field label="Email">
                                            <input type="email" value={address.email} onChange={e => updateAddress("email", e.target.value)} placeholder="you@email.com" style={inputStyle} />
                                        </Field>
                                        <Field label="Address Line 1" span={2}>
                                            <input type="text" value={address.addressLine1} onChange={e => updateAddress("addressLine1", e.target.value)} placeholder="House / Flat No., Street" style={inputStyle} />
                                        </Field>
                                        <Field label="Address Line 2 (optional)" span={2}>
                                            <input type="text" value={address.addressLine2} onChange={e => updateAddress("addressLine2", e.target.value)} placeholder="Landmark, Area" style={inputStyle} />
                                        </Field>
                                        <Field label="City">
                                            <input type="text" value={address.city} onChange={e => updateAddress("city", e.target.value)} placeholder="Mumbai" style={inputStyle} />
                                        </Field>
                                        <Field label="State">
                                            <input type="text" value={address.state} onChange={e => updateAddress("state", e.target.value)} placeholder="Maharashtra" style={inputStyle} />
                                        </Field>
                                        <Field label="Pincode">
                                            <input type="text" value={address.pincode} onChange={e => updateAddress("pincode", e.target.value)} placeholder="400001" maxLength={6} style={inputStyle} />
                                        </Field>
                                        <Field label="Country">
                                            <input type="text" value={address.country} onChange={e => updateAddress("country", e.target.value)} placeholder="India" style={inputStyle} />
                                        </Field>
                                    </div>

                                    {/* Save address controls */}
                                    <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid #6C6D6E", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
                                        {/* Checkbox */}
                                        <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                                            <div
                                                onClick={() => setSaveAddress(s => !s)}
                                                style={{
                                                    width: 16, height: 16, borderRadius: 3, border: `1.5px solid ${saveAddress ? "#FCFFFC" : "#6C6D6E"}`,
                                                    background: saveAddress ? "#6C6D6E22" : "transparent",
                                                    display: "flex", alignItems: "center", justifyContent: "center",
                                                    cursor: "pointer", flexShrink: 0,
                                                }}
                                            >
                                                {saveAddress && <span style={{ fontSize: 10, color: "#FCFFFC", lineHeight: 1 }}>✓</span>}
                                            </div>
                                            <span
                                                onClick={() => setSaveAddress(s => !s)}
                                                style={{ fontSize: 12, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif", cursor: "pointer" }}
                                            >
                                                Save this address for future orders
                                            </span>
                                        </label>

                                        {/* Manual save button */}
                                        <button
                                            onClick={handleSaveNow}
                                            style={{
                                                display: "inline-flex", alignItems: "center", gap: 6,
                                                background: "transparent", border: "1px solid #6C6D6E",
                                                borderRadius: 4, padding: "6px 12px",
                                                fontSize: 11, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif",
                                                cursor: "pointer", letterSpacing: "0.05em",
                                            }}
                                        >
                                            <Save size={11} /> Save Now
                                        </button>
                                    </div>
                                </>
                            )}
                        </CheckSection>

                        {/* Order Notes */}
                        <CheckSection icon={<FileText size={14} />} title="Order Notes (Optional)">
                            <textarea value={address.notes} onChange={e => updateAddress("notes", e.target.value)} placeholder="Any special instructions for delivery..." rows={3} style={{ ...inputStyle, resize: "vertical" }} />
                        </CheckSection>

                        {/* Payment Method */}
                        <CheckSection icon={<CreditCard size={14} />} title="Payment Method">
                            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                                <label onClick={() => setPaymentMethod("razorpay")} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderRadius: 6, cursor: "pointer", border: `1px solid ${paymentMethod === "razorpay" ? "#C0202A" : "#6C6D6E"}`, background: paymentMethod === "razorpay" ? "#1E0A0A" : "#1D1D1D", transition: "all 0.15s" }}>
                                    <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${paymentMethod === "razorpay" ? "#6C6D6E" : "#6C6D6E"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                        {paymentMethod === "razorpay" && <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#C0202A" }} />}
                                    </div>
                                    <CreditCard size={16} stroke={paymentMethod === "razorpay" ? "#C0202A" : "#6C6D6E"} />
                                    <div>
                                        <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: paymentMethod === "razorpay" ? "#FCFFFC" : "#6C6D6E" }}>Pay Online</p>
                                        <p style={{ margin: "2px 0 0", fontSize: 11, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif" }}>UPI, Cards, Net Banking via Razorpay</p>
                                    </div>
                                </label>

                                <label onClick={() => setPaymentMethod("cod")} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderRadius: 6, cursor: "pointer", border: `1px solid ${paymentMethod === "cod" ? "#FCFFFC" : "#6C6D6E"}`, background: paymentMethod === "cod" ? "#1D1D1D" : "#1D1D1D", transition: "all 0.15s" }}>
                                    <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${paymentMethod === "cod" ? "#FCFFFC" : "#6C6D6E"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                        {paymentMethod === "cod" && <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#500006" }} />}
                                    </div>
                                    <Truck size={16} stroke={paymentMethod === "cod" ? "#FCFFFC" : "#6C6D6E"} />
                                    <div>
                                        <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: paymentMethod === "cod" ? "#FCFFFC" : "#6C6D6E" }}>Cash on Delivery</p>
                                        <p style={{ margin: "2px 0 0", fontSize: 11, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif" }}>Pay when your order arrives</p>
                                    </div>
                                </label>
                            </div>
                        </CheckSection>

                    </div>

                    {/* ── RIGHT COLUMN — Order Summary ─────────────────────── */}
                    <div className="checkout-summary" style={{ display: "flex", flexDirection: "column", gap: 16, position: "static" }}>
                        <div style={{ background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 8, overflow: "hidden" }}>
                            <div style={{ padding: "14px 20px", borderBottom: "1px solid #6C6D6E", background: "#141210" }}>
                                <p style={{ fontSize: 11, color: "#FCFFFC", fontFamily: "'Alegreya SC', serif", letterSpacing: "0.15em", textTransform: "uppercase", margin: 0 }}>Order Summary</p>
                            </div>

                            <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 12, borderBottom: "1px solid #6C6D6E", maxHeight: 280, overflowY: "auto" }}>
                                {cartItems.map((item, i) => (
                                    <div key={i} style={{ display: "flex", gap: 12, alignItems: "center" }}>
                                        <div style={{ width: 52, height: 52, borderRadius: 4, overflow: "hidden", background: "#1D1D1D", border: "1px solid #6C6D6E", flexShrink: 0 }}>
                                            {(item.image || item.images?.[0]) && (
                                                <img src={item.image || item.images[0]} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                                            )}
                                        </div>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#FCFFFC", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.name}</p>
                                            <p style={{ margin: "3px 0 0", fontSize: 11, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif" }}>
                                                {(item.selectedSize || item.size) && `Size: ${item.selectedSize || item.size}`}
                                            </p>
                                            <p style={{ margin: "2px 0 0", fontSize: 11, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif" }}>Qty: {item.quantity}</p>
                                        </div>
                                        <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#FCFFFC", fontFamily: "'Alegreya SC', serif", flexShrink: 0 }}>
                                            ₹{(item.price * item.quantity).toLocaleString()}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 10, borderBottom: "1px solid #6C6D6E" }}>
                                <PriceLine label="Subtotal" value={`₹${subtotal.toLocaleString()}`} />
                                <PriceLine label="Delivery" value={deliveryCharge === 0 ? "Free" : `₹${deliveryCharge}`} valueColor={deliveryCharge === 0 ? "#2ECC71" : "#FCFFFC"} />
                                {discount > 0 && <PriceLine label="Discount" value={`-₹${discount.toLocaleString()}`} valueColor="#2ECC71" />}
                                <div style={{ borderTop: "1px solid #6C6D6E", paddingTop: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                    <span style={{ fontSize: 13, fontWeight: 700, color: "#FCFFFC" }}>Total</span>
                                    <span style={{ fontSize: 18, fontWeight: 800, color: "#FCFFFC", fontFamily: "'Alegreya SC', serif" }}>₹{total.toLocaleString()}</span>
                                </div>
                            </div>

                            <div style={{ padding: "16px 20px" }}>
                                {locked && (
                                    <p style={{ fontSize: 11, color: "#FCFFFC", fontFamily: "'Alegreya SC', serif", textAlign: "center", margin: "0 0 10px" }}>
                                        We're launching soon — orders aren't open yet.
                                    </p>
                                )}
                                <button
                                    onClick={handlePlaceOrder}
                                    disabled={loading || locked}
                                    style={{ width: "100%", padding: "14px 0", borderRadius: 4, border: "none", background: (loading || locked) ? "#6C6D6E" : "#C0202A", color: "#fff", fontSize: 13, fontWeight: 800, cursor: (loading || locked) ? "not-allowed" : "pointer", fontFamily: "'Alegreya SC', serif", letterSpacing: "0.05em", textTransform: "uppercase", transition: "background 0.15s" }}
                                >
                                    {locked ? "Launching Soon" : loading ? "Processing..." : paymentMethod === "razorpay" ? `Pay ₹${total.toLocaleString()}` : "Place Order"}
                                </button>
                            </div>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "10px 0" }}>
                            <ShieldCheck size={14} stroke="#6C6D6E" />
                            <p style={{ margin: 0, fontSize: 11, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif" }}>Secure & encrypted checkout</p>
                        </div>
                    </div>

                </div>
            </div>

            <style>{`
                /* Address form: 1 column on small phones, 2 columns from 480px up */
                @media (min-width: 480px) {
                    .checkout-address-grid { grid-template-columns: 1fr 1fr !important; }
                }

                /* Main layout: stacked on mobile/tablet, side-by-side with
                   sticky order summary from 900px up (roughly tablet-landscape+) */
                @media (min-width: 900px) {
                    .checkout-layout { grid-template-columns: 1fr 380px !important; }
                    .checkout-summary { position: sticky !important; top: 110px !important; }
                }
            `}</style>
        </div>
    );
}

function CheckSection({ icon, title, children }) {
    return (
        <div style={{ background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 8, overflow: "hidden" }}>
            <div style={{ padding: "14px 20px", borderBottom: "1px solid #6C6D6E", background: "#141210", display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ color: "#FCFFFC" }}>{icon}</span>
                <p style={{ fontSize: 11, color: "#FCFFFC", fontFamily: "'Alegreya SC', serif", letterSpacing: "0.15em", textTransform: "uppercase", margin: 0 }}>{title}</p>
            </div>
            <div style={{ padding: "20px" }}>{children}</div>
        </div>
    );
}

function Field({ label, children, span }) {
    return (
        <div style={{ gridColumn: span === 2 ? "1 / -1" : undefined }}>
            <label style={{ fontSize: 11, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif", letterSpacing: "0.1em", textTransform: "uppercase", display: "block", marginBottom: 8 }}>{label}</label>
            {children}
        </div>
    );
}

function PriceLine({ label, value, valueColor = "#FCFFFC" }) {
    return (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 12, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif" }}>{label}</span>
            <span style={{ fontSize: 12, color: valueColor, fontFamily: "'Alegreya SC', serif" }}>{value}</span>
        </div>
    );
}

const inputStyle = {
    width: "100%", background: "#1D1D1D", border: "1px solid #6C6D6E",
    borderRadius: 4, padding: "10px 12px", fontSize: 13, color: "#FCFFFC",
    outline: "none", boxSizing: "border-box", fontFamily: "'Alegreya SC', serif",
};