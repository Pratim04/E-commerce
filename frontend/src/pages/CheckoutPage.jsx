// pages/CheckoutPage.jsx
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, MapPin, FileText, CreditCard, Truck, ShieldCheck, Save, X, CheckCircle, ChevronRight, RefreshCw } from "lucide-react";
import { useCartWishlist } from "../context/CartWishlistContext";
import { useLaunchLock } from "../context/LaunchLockcontext";
import { getOptimizedImage } from "../utils/cloudinaryImage";
import api from "../services/api";
import AvailableOffers from "../components/Coupons/AvailableOffers";
import OffersModal from "../components/Coupons/OffersModal";
import PriceDetails from "../components/Cart/PriceDetails";
import SubName from "../components/Common/SubName";

// Flat payment-method incentives — kept in sync with the server-side
// constants in orderController.js. Purely a display mirror here; the
// backend recomputes and enforces these amounts itself.
const ONLINE_PAYMENT_DISCOUNT = 30;
const COD_HANDLING_FEE = 50;

const EMPTY_ADDRESS = {
    fullName: "", phone: "", email: "",
    addressLine1: "", addressLine2: "",
    city: "", state: "", pincode: "", country: "", notes: "",
};

export default function CheckoutPage() {
    const navigate = useNavigate();
    const { cartItems, subtotal, deliveryCharge = 0, discount, total, mrpTotal, mrpDiscount, clearCart, appliedCoupon, applyCoupon, removeCoupon } = useCartWishlist();
    const { locked } = useLaunchLock();

    const [address, setAddress] = useState(EMPTY_ADDRESS);
    const [paymentMethod, setPaymentMethod] = useState("razorpay");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [addressLoading, setAddressLoading] = useState(true);
    const [saveAddress, setSaveAddress] = useState(true);
    const [addressSaved, setAddressSaved] = useState(false); // shows confirmation
    const [walletBalance, setWalletBalance] = useState(0);
    const [useWallet, setUseWallet] = useState(false);
    const [couponMsg, setCouponMsg] = useState(null);
    const [offersOpen, setOffersOpen] = useState(false);
    // One ID per checkout attempt. Retrying a slow request returns the same
    // backend order instead of creating/reserving a second one.
    const checkoutRequestIdRef = useRef(null);

    const getCheckoutRequestId = () => {
        if (!checkoutRequestIdRef.current) {
            const bytes = new Uint32Array(2);
            window.crypto?.getRandomValues?.(bytes);
            checkoutRequestIdRef.current = `checkout_${Date.now()}_${bytes[0].toString(36)}${bytes[1].toString(36)}`;
        }
        return checkoutRequestIdRef.current;
    };
    const resetCheckoutAttempt = () => { checkoutRequestIdRef.current = null; };

    // Applying a coupon from the "Available Offers" list at checkout —
    // works the same as applying it back on the cart page.
    const handleApplyCoupon = async (code) => {
        const result = await applyCoupon(code);
        setCouponMsg(result);
        setTimeout(() => setCouponMsg(null), 3000);
        return result;
    };

    useEffect(() => {
        api.get("/wallet")
            .then(res => setWalletBalance(res.data.balance || 0))
            .catch(err => console.error("Failed to load wallet balance:", err));
    }, []);

    // ── Payment method adjustment ────────────────────────────────────────
    // Only applied once a method is actually selected — signed rupee value:
    // negative = discount (Pay Online), positive = surcharge (COD fee).
    const paymentAdjustment = paymentMethod === "razorpay"
        ? -Math.min(ONLINE_PAYMENT_DISCOUNT, total)
        : paymentMethod === "cod"
            ? COD_HANDLING_FEE
            : 0;
    const totalAfterPaymentAdjustment = Math.max(0, total + paymentAdjustment);

    // Clamped the same way the backend clamps it — never let the UI promise
    // more than what will actually be applied server-side.
    const walletAmountUsed = useWallet ? Math.min(walletBalance, totalAfterPaymentAdjustment) : 0;
    const payableTotal = Math.max(0, totalAfterPaymentAdjustment - walletAmountUsed);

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

    const handleRazorpayPayment = async (razorpayOrderId, internalOrderId, amount) => {
        const safelyCancelPendingPayment = async () => {
            try {
                const { data } = await api.put(`/orders/${internalOrderId}/cancel-pending`);
                if (data?.confirmed) {
                    await persistAddress();
                    clearCart();
                    removeCoupon();
                    resetCheckoutAttempt();
                    navigate("/orders");
                    return true;
                }
                if (data?.pending) {
                    setError("Your payment is still being confirmed. Check My Orders before trying again.");
                    return true;
                }
                resetCheckoutAttempt();
                return false;
            } catch {
                // Server-side cleanup remains the safety net if offline.
                return false;
            }
        };
        const loaded = await loadRazorpayScript();
        if (!loaded) {
            setError("Failed to load payment gateway. Please try again.");
            await safelyCancelPendingPayment();
            setLoading(false);
            return;
        }

        const options = {
            key: process.env.REACT_APP_RAZORPAY_KEY_ID,
            amount: Math.round(amount * 100),
            currency: "INR",
            name: "RetroRiwaaz",
            description: "Heritage Clothing Order",
            order_id: razorpayOrderId,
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
                    resetCheckoutAttempt();
                    navigate("/orders");
                } catch {
                    setError("We could not confirm your payment yet. If money was deducted, your order will appear in My Orders shortly. Please do not pay again.");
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
            // Customer closed the Razorpay modal without paying — the order
            // record created just before this modal opened (so Razorpay had
            // an order_id to bind to) never got paid, so remove it instead of
            // leaving a phantom "placed" order sitting in the admin panel.
            modal: {
                ondismiss: async () => {
                    setLoading(false);
                    await safelyCancelPendingPayment();
                },
            },
        };

        const rzp = new window.Razorpay(options);
        rzp.on("payment.failed", async function (response) {
            setError("Payment failed: " + response.error.description);
            // Do the same safe server-side reconciliation as a dismiss. This
            // releases stock/wallet promptly only after Razorpay confirms no
            // payment is still in flight.
            await safelyCancelPendingPayment();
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
            onlinePaymentDiscount: paymentMethod === "razorpay" ? Math.abs(paymentAdjustment) : 0,
            codHandlingFee: paymentMethod === "cod" ? paymentAdjustment : 0,
            useWalletAmount: walletAmountUsed,
            checkoutRequestId: getCheckoutRequestId(),
        };

        setLoading(true);
        try {
            const res = await api.post("/orders", orderPayload);

            // Wallet balance covered the entire order — nothing left to pay
            // online or on delivery, backend already confirmed it. No
            // Razorpay step needed even if paymentMethod was "razorpay".
            if (payableTotal === 0) {
                await persistAddress();
                clearCart();
                removeCoupon();
                resetCheckoutAttempt();
                navigate("/orders");
                return;
            }

            if (paymentMethod === "razorpay") {
                // FIX #4: if order creation succeeds (200) but the
                // backend's Razorpay order-creation call silently failed,
                // razorpayOrderId can come back undefined. Opening the
                // Razorpay modal with a bad order_id fails confusingly.
                // Guard against it explicitly.
                if (!res.data.razorpayOrderId) {
                    setError("Could not initiate payment. Please try again.");
                    resetCheckoutAttempt();
                    setLoading(false);
                    return;
                }
                await handleRazorpayPayment(res.data.razorpayOrderId, res.data.orderId, payableTotal);
            } else {
                await persistAddress();
                clearCart();
                removeCoupon();
                resetCheckoutAttempt();
                navigate("/orders");
            }
        } catch (err) {
            setError(err.response?.data?.message || "Failed to place order. Please try again.");
            if (err.response?.status && err.response.status < 500) resetCheckoutAttempt();
            setLoading(false);
        }
    };

    if (cartItems.length === 0) {
        return (
            <div className="min-h-screen pt-24 bg-brand-dark text-brand-muted font-body flex flex-col items-center justify-center gap-4">
                <p className="text-sm">Your cart is empty.</p>
                <button
                    onClick={() => navigate("/ShopAll")}
                    className="bg-brand-btn text-white border-none rounded px-6 py-2.5 font-body text-xs cursor-pointer"
                >
                    Shop Now
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-24 bg-brand-dark text-brand-gold font-body">

            {/* Header */}
            <div className="border-b border-brand-muted px-6 pt-12 pb-7 bg-brand-dark">
                <div className="max-w-[1100px] mx-auto">
                    <button
                        onClick={() => navigate(-1)}
                        className="inline-flex items-center gap-1.5 text-brand-muted text-xs font-body bg-transparent border-none cursor-pointer mb-4"
                    >
                        <ChevronLeft size={14} /> Back
                    </button>
                    <p className="text-[11px] text-brand-btn tracking-[0.3em] uppercase font-body mb-2">
                        Secure Checkout
                    </p>
                    <h1 className="text-[clamp(24px,4vw,36px)] font-extrabold m-0 tracking-[-0.02em] font-display">
                        Complete Your Order
                    </h1>
                </div>
            </div>

            {/* Body */}
            <div className="max-w-[1100px] mx-auto px-4 py-8">

                {error && (
                    <div className="bg-brand-newBg border border-brand-btn rounded px-3.5 py-2.5 mb-6 text-[13px] text-brand-btn font-body">
                        {error}
                    </div>
                )}

                {/* Address saved confirmation */}
                {addressSaved && (
                    <div className="bg-brand-successBg border border-brand-success rounded px-3.5 py-2.5 mb-6 text-[13px] text-brand-success font-body">
                        ✓ Address saved to your profile
                    </div>
                )}

                <div className="checkout-layout grid grid-cols-1 min-[900px]:grid-cols-[1fr_380px] gap-6 items-start">

                    {/* ── LEFT COLUMN ─────────────────────────────────────── */}
                    <div className="checkout-left flex flex-col gap-5">

                        {/* Delivery Address */}
                        <CheckSection icon={<MapPin size={14} />} title="Delivery Address">
                            {addressLoading ? (
                                <p className="text-xs text-brand-muted font-body m-0">
                                    Loading saved address...
                                </p>
                            ) : (
                                <>
                                    <div className="checkout-address-grid grid grid-cols-1 min-[480px]:grid-cols-2 gap-3.5">
                                        <Field label="Full Name" span={2}>
                                            <input type="text" value={address.fullName} onChange={e => updateAddress("fullName", e.target.value)} placeholder="Arjun Mehta" className={inputClass} />
                                        </Field>
                                        <Field label="Phone Number">
                                            <input type="tel" value={address.phone} onChange={e => updateAddress("phone", e.target.value)} placeholder="10-digit number" maxLength={10} className={inputClass} />
                                        </Field>
                                        <Field label="Email">
                                            <input type="email" value={address.email} onChange={e => updateAddress("email", e.target.value)} placeholder="you@email.com" className={inputClass} />
                                        </Field>
                                        <Field label="Address Line 1" span={2}>
                                            <input type="text" value={address.addressLine1} onChange={e => updateAddress("addressLine1", e.target.value)} placeholder="House / Flat No., Street" className={inputClass} />
                                        </Field>
                                        <Field label="Address Line 2 (optional)" span={2}>
                                            <input type="text" value={address.addressLine2} onChange={e => updateAddress("addressLine2", e.target.value)} placeholder="Landmark, Area" className={inputClass} />
                                        </Field>
                                        <Field label="City">
                                            <input type="text" value={address.city} onChange={e => updateAddress("city", e.target.value)} placeholder="Mumbai" className={inputClass} />
                                        </Field>
                                        <Field label="State">
                                            <input type="text" value={address.state} onChange={e => updateAddress("state", e.target.value)} placeholder="Maharashtra" className={inputClass} />
                                        </Field>
                                        <Field label="Pincode">
                                            <input type="text" value={address.pincode} onChange={e => updateAddress("pincode", e.target.value)} placeholder="400001" maxLength={6} className={inputClass} />
                                        </Field>
                                        <Field label="Country">
                                            <input type="text" value={address.country} onChange={e => updateAddress("country", e.target.value)} placeholder="India" className={inputClass} />
                                        </Field>
                                    </div>

                                    {/* Save address controls */}
                                    <div className="mt-4 pt-4 border-t border-brand-muted flex items-center justify-between flex-wrap gap-2.5">
                                        {/* Checkbox */}
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <div
                                                onClick={() => setSaveAddress(s => !s)}
                                                className={`w-4 h-4 rounded-[3px] border-[1.5px] flex items-center justify-center cursor-pointer shrink-0 ${
                                                    saveAddress ? "border-brand-gold bg-brand-muted" : "border-brand-muted bg-transparent"
                                                }`}
                                            >
                                                {saveAddress && <span className="text-[10px] text-brand-gold leading-none">✓</span>}
                                            </div>
                                            <span
                                                onClick={() => setSaveAddress(s => !s)}
                                                className="text-xs text-brand-muted font-body cursor-pointer"
                                            >
                                                Save this address for future orders
                                            </span>
                                        </label>

                                        {/* Manual save button */}
                                        <button
                                            onClick={handleSaveNow}
                                            className="inline-flex items-center gap-1.5 bg-transparent border border-brand-muted rounded px-3 py-1.5 text-[11px] text-brand-muted font-body cursor-pointer tracking-[0.05em]"
                                        >
                                            <Save size={11} /> Save Now
                                        </button>
                                    </div>
                                </>
                            )}
                        </CheckSection>

                        {/* Order Notes */}
                        <CheckSection icon={<FileText size={14} />} title="Order Notes (Optional)">
                            <textarea value={address.notes} onChange={e => updateAddress("notes", e.target.value)} placeholder="Any special instructions for delivery..." rows={3} className={`${inputClass} resize-y`} />
                        </CheckSection>

                        {/* Payment Method */}
                        <CheckSection icon={<CreditCard size={14} />} title="Payment Method">
                            <div className="flex flex-col gap-2.5">
                                <label
                                    onClick={() => setPaymentMethod("razorpay")}
                                    className={`flex items-center gap-3.5 px-4 py-3.5 rounded-md cursor-pointer border transition-all duration-150 ${
                                        paymentMethod === "razorpay" ? "border-brand-btn bg-brand-newBg" : "border-brand-muted bg-brand-dark"
                                    }`}
                                >
                                    <div className="w-[18px] h-[18px] rounded-full border-2 border-brand-muted flex items-center justify-center shrink-0">
                                        {paymentMethod === "razorpay" && <div className="w-2 h-2 rounded-full bg-brand-btn" />}
                                    </div>
                                    <CreditCard size={16} className={paymentMethod === "razorpay" ? "stroke-brand-btn" : "stroke-brand-muted"} />
                                    <div className="flex-1">
                                        <p className={`m-0 text-[13px] font-bold ${paymentMethod === "razorpay" ? "text-brand-gold" : "text-brand-muted"}`}>Pay Online</p>
                                        <p className="mt-0.5 mb-0 text-[11px] text-brand-muted font-body">UPI, Cards, Net Banking via Razorpay</p>
                                    </div>
                                    <span className="shrink-0 bg-brand-successBg border border-brand-success text-brand-success text-[10px] font-bold px-2 py-1 rounded-full font-body whitespace-nowrap">
                                        Save ₹{ONLINE_PAYMENT_DISCOUNT}
                                    </span>
                                </label>

                                <label
                                    onClick={() => setPaymentMethod("cod")}
                                    className={`flex items-center gap-3.5 px-4 py-3.5 rounded-md cursor-pointer border transition-all duration-150 bg-brand-dark ${
                                        paymentMethod === "cod" ? "border-brand-gold" : "border-brand-muted"
                                    }`}
                                >
                                    <div className={`w-[18px] h-[18px] rounded-full border-2 flex items-center justify-center shrink-0 ${paymentMethod === "cod" ? "border-brand-gold" : "border-brand-muted"}`}>
                                        {paymentMethod === "cod" && <div className="w-2 h-2 rounded-full bg-brand-red" />}
                                    </div>
                                    <Truck size={16} className={paymentMethod === "cod" ? "stroke-brand-gold" : "stroke-brand-muted"} />
                                    <div className="flex-1">
                                        <p className={`m-0 text-[13px] font-bold ${paymentMethod === "cod" ? "text-brand-gold" : "text-brand-muted"}`}>Cash on Delivery</p>
                                        <p className="mt-0.5 mb-0 text-[11px] text-brand-muted font-body">Pay when your order arrives</p>
                                    </div>
                                    <span className="shrink-0 bg-brand-newBg border border-brand-warning text-brand-warning text-[10px] font-bold px-2 py-1 rounded-full font-body whitespace-nowrap">
                                        +₹{COD_HANDLING_FEE} fee
                                    </span>
                                </label>
                            </div>

                            {/* Final payable amount, only once a method is selected */}
                            <div className="mt-3.5 pt-3.5 border-t border-brand-muted flex items-center justify-between">
                                <span className="text-[12px] text-brand-muted font-body">
                                    {paymentMethod === "razorpay" ? "Payable after online discount" : "Payable incl. COD handling fee"}
                                </span>
                                <span className="text-sm font-extrabold text-brand-gold font-body">₹{payableTotal.toLocaleString()}</span>
                            </div>
                        </CheckSection>

                    </div>

                    {/* ── RIGHT COLUMN — Order Summary ─────────────────────── */}
                    <div className="checkout-summary flex flex-col gap-4 static min-[900px]:sticky min-[900px]:top-[110px]">
                        <div className="bg-brand-dark border border-brand-muted rounded-lg overflow-hidden">
                            <div className="px-5 py-3.5 border-b border-brand-muted bg-brand-dark">
                                <p className="text-[11px] text-brand-gold font-body tracking-[0.15em] uppercase m-0">Order Summary</p>
                            </div>

                            <div className="px-5 py-4 flex flex-col gap-3 border-b border-brand-muted max-h-[280px] overflow-y-auto">
                                {cartItems.map((item, i) => (
                                    <div key={i} className="flex gap-3 items-center">
                                        <div className="w-[52px] h-[52px] rounded overflow-hidden bg-brand-dark border border-brand-muted shrink-0">
                                            {(item.image || item.images?.[0]) && (
                                                <img src={getOptimizedImage(item.image || item.images[0], 200)} alt={item.name} className="w-full h-full object-cover" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="m-0 text-xs font-bold text-brand-gold whitespace-nowrap overflow-hidden text-ellipsis">{item.name}<SubName text={item.subName} /></p>
                                            <p className="mt-0.5 mb-0 text-[11px] text-brand-muted font-body">
                                                {(item.selectedSize || item.size) && `Size: ${item.selectedSize || item.size}`}
                                            </p>
                                            <p className="mt-0.5 mb-0 text-[11px] text-brand-muted font-body">Qty: {item.quantity}</p>
                                        </div>
                                        <p className="m-0 text-[13px] font-bold text-brand-gold font-body shrink-0">
                                            ₹{(item.price * item.quantity).toLocaleString()}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {/* Coupon — applied status + Available Offers wallet */}
                            <div className="px-5 py-4 border-b border-brand-muted flex flex-col gap-3">
                                {appliedCoupon ? (
                                    <div className="flex items-center justify-between bg-brand-success/10 border border-brand-success/25 rounded-md px-3 py-2">
                                        <div className="flex items-center gap-[7px]">
                                            <CheckCircle size={14} className="stroke-brand-success" />
                                            <span className="text-xs text-brand-success font-body font-semibold">
                                                {appliedCoupon.code} applied — {appliedCoupon.discountType === "flat" ? `₹${appliedCoupon.discountValue}` : `${appliedCoupon.discountValue}%`} off!
                                            </span>
                                        </div>
                                        <button onClick={removeCoupon} className="bg-none border-none cursor-pointer text-brand-muted">
                                            <X size={13} />
                                        </button>
                                    </div>
                                ) : (
                                    <AvailableOffers mode="apply" onApply={handleApplyCoupon} appliedCode={appliedCoupon?.code || ""} subtotal={subtotal} />
                                )}
                                {couponMsg && (
                                    <p className={`text-[11px] m-0 font-body ${couponMsg.success ? "text-brand-success" : "text-brand-btn"}`}>
                                        {couponMsg.message}
                                    </p>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setOffersOpen(true)}
                                    className="w-full flex items-center justify-center gap-1 bg-transparent border-none cursor-pointer text-brand-btn text-xs font-bold font-body py-1"
                                >
                                    View All Offers <ChevronRight size={13} />
                                </button>
                            </div>

                            <div className="px-5 py-4 flex flex-col gap-2.5 border-b border-brand-muted">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-brand-muted font-body">Delivery</span>
                                    <span className={`text-xs font-body ${deliveryCharge === 0 ? "text-brand-success" : "text-brand-gold"}`}>
                                        {deliveryCharge === 0 ? "Free" : `₹${deliveryCharge}`}
                                    </span>
                                </div>

                                <PriceDetails
                                    mrpTotal={mrpTotal}
                                    mrpDiscount={mrpDiscount}
                                    couponDiscount={discount}
                                    paymentAdjustment={paymentAdjustment}
                                    total={totalAfterPaymentAdjustment}
                                    onApplyCouponClick={() => setOffersOpen(true)}
                                />

                                {walletBalance > 0 && (
                                    <label className="flex items-center justify-between gap-2 cursor-pointer py-2 border-t border-brand-muted mt-1">
                                        <span className="flex items-center gap-2 text-xs text-brand-gold font-body">
                                            <input type="checkbox" checked={useWallet} onChange={(e) => setUseWallet(e.target.checked)} className="w-3.5 h-3.5 accent-brand-btn" />
                                            Use wallet balance (₹{walletBalance.toLocaleString()} available)
                                        </span>
                                    </label>
                                )}
                                {walletAmountUsed > 0 && <PriceLine label="Wallet Used" value={`-₹${walletAmountUsed.toLocaleString()}`} valueColorClass="text-brand-success" />}

                                {walletAmountUsed > 0 && (
                                    <div className="border-t border-brand-muted pt-2.5 flex justify-between items-center">
                                        <span className="text-[13px] font-bold text-brand-gold">Amount Payable</span>
                                        <span className="text-lg font-extrabold text-brand-gold font-body">₹{payableTotal.toLocaleString()}</span>
                                    </div>
                                )}
                            </div>

                            <div className="px-5 py-4">
                                {locked && (
                                    <p className="text-[11px] text-brand-gold font-body text-center mb-2.5 mt-0">
                                        We're launching soon — orders aren't open yet.
                                    </p>
                                )}
                                <button
                                    onClick={handlePlaceOrder}
                                    disabled={loading || locked}
                                    className={`w-full py-3.5 rounded border-none text-white text-[13px] font-extrabold font-body tracking-[0.05em] uppercase transition-colors duration-150 ${
                                        (loading || locked) ? "bg-brand-muted cursor-not-allowed" : "bg-brand-btn cursor-pointer"
                                    }`}
                                >
                                    {locked ? "Launching Soon" : loading ? "Processing..." : payableTotal === 0 ? "Place Order" : paymentMethod === "razorpay" ? `Pay ₹${payableTotal.toLocaleString()}` : "Place Order"}
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center justify-center gap-2 py-2.5">
                            <ShieldCheck size={14} className="stroke-brand-muted" />
                            <p className="m-0 text-[11px] text-brand-muted font-body">Secure & encrypted checkout</p>
                        </div>

                        <div className="flex items-center justify-center gap-2 pb-2.5">
                            <RefreshCw size={14} className="stroke-brand-muted" />
                            <p className="m-0 text-[11px] text-brand-muted font-body">Easy returns &amp; exchanges within 2 days of delivery</p>
                        </div>
                    </div>

                </div>
            </div>

            <OffersModal
                isOpen={offersOpen}
                onClose={() => setOffersOpen(false)}
                mode="apply"
                onApply={handleApplyCoupon}
                appliedCode={appliedCoupon?.code || ""}
                subtotal={subtotal}
            />
        </div>
    );
}

function CheckSection({ icon, title, children }) {
    return (
        <div className="bg-brand-dark border border-brand-muted rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-brand-muted bg-brand-dark flex items-center gap-2">
                <span className="text-brand-gold">{icon}</span>
                <p className="text-[11px] text-brand-gold font-body tracking-[0.15em] uppercase m-0">{title}</p>
            </div>
            <div className="p-5">{children}</div>
        </div>
    );
}

function Field({ label, children, span }) {
    return (
        <div className={span === 2 ? "col-span-full" : undefined}>
            <label className="text-[11px] text-brand-muted font-body tracking-[0.1em] uppercase block mb-2">{label}</label>
            {children}
        </div>
    );
}

function PriceLine({ label, value, valueColorClass = "text-brand-gold" }) {
    return (
        <div className="flex justify-between items-center">
            <span className="text-xs text-brand-muted font-body">{label}</span>
            <span className={`text-xs font-body ${valueColorClass}`}>{value}</span>
        </div>
    );
}

const inputClass =
    "w-full bg-brand-dark border border-brand-muted rounded px-3 py-2.5 text-[13px] text-brand-gold outline-none box-border font-body";
