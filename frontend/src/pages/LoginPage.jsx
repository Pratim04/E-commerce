// pages/LoginPage.jsx
import { useGoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/AuthContext";
import { useCartWishlist } from "../context/CartWishlistContext";
import BrandLogo from "../assets/LOGO/retroriwaazMain.svg"
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, User, ArrowLeft, ShieldCheck } from "lucide-react";

function GoogleIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.6-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l5.7-5.7C34.6 6 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.9 18.9 13 24 13c3.1 0 5.8 1.1 8 3l5.7-5.7C34.6 6 29.6 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.5 0 10.4-2.1 14.1-5.5l-6.5-5.5C29.6 34.9 26.9 36 24 36c-5.3 0-9.7-3.4-11.3-8.1l-6.6 5.1C9.6 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.3-4.1 5.7l6.5 5.5C40.9 36.3 44 30.9 44 24c0-1.2-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();

  const { login, signup, forgotPassword, verifyOtp, resendOtp, googleLogin } = useAuth();
  const { mergeGuestCartOnLogin, mergeGuestWishlistOnLogin } = useCartWishlist();

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      setServerError("");
      try {
        await googleLogin(tokenResponse.access_token);
        await mergeGuestCartOnLogin();
        await mergeGuestWishlistOnLogin();
        navigate("/");
      } catch (err) {
        setServerError("Google login failed. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    onError: () => setServerError("Google login failed. Please try again."),
  });
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [otp, setOtp] = useState("");
  const [otpInfo, setOtpInfo] = useState("");
  const [resending, setResending] = useState(false);
  const [errors, setErrors] = useState({});
  const [forgotSent, setForgotSent] = useState(false);

  const updateField = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
    setErrors(prev => ({ ...prev, [key]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (mode === "otp") {
      if (!otp.trim()) next.otp = "Please enter the code.";
      else if (!/^\d{6}$/.test(otp.trim())) next.otp = "Enter the 6-digit code.";
      setErrors(next);
      return Object.keys(next).length === 0;
    }
    if (mode === "signup" && !form.name.trim()) next.name = "Please enter your name.";
    if (!form.email.trim()) next.email = "Please enter your email.";
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (mode !== "forgot") {
      if (!form.password) next.password = "Please enter a password.";
      else if (form.password.length < 8) next.password = "Password must be at least 8 characters.";
    }
    if (mode === "signup") {
      if (!form.confirmPassword) next.confirmPassword = "Please confirm your password.";
      else if (form.confirmPassword !== form.password) next.confirmPassword = "Passwords do not match.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setServerError("");
    try {
      if (mode === "forgot") {
        await forgotPassword(form.email);
        setForgotSent(true);
        return;
      }
      if (mode === "login") {
        await login(form.email, form.password);
        await mergeGuestCartOnLogin();
        await mergeGuestWishlistOnLogin();
        navigate("/");
        return;
      }
      if (mode === "signup") {
        await signup(form.name, form.email, form.password);
        setOtp("");
        setOtpInfo("");
        setMode("otp");
        return;
      }
      if (mode === "otp") {
        await verifyOtp(form.email, otp.trim());
        await mergeGuestCartOnLogin();
        await mergeGuestWishlistOnLogin();
        navigate("/");
        return;
      }
    } catch (err) {
      // Login blocked because this account's email was never verified —
      // send them into the OTP screen instead of a dead-end error.
      if (err.response?.data?.requiresVerification) {
        setOtp("");
        setOtpInfo("We've sent a new code to your inbox.");
        setMode("otp");
        return;
      }
      setServerError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setResending(true);
    setServerError("");
    setOtpInfo("");
    try {
      await resendOtp(form.email);
      setOtpInfo("A new code has been sent to your email.");
    } catch (err) {
      setServerError(err.response?.data?.message || "Could not resend code. Please try again.");
    } finally {
      setResending(false);
    }
  };

  const switchMode = (next) => {
    setMode(next);
    setErrors({});
    setForgotSent(false);
    setServerError("");
  };

  return (
    <div className="min-h-screen bg-brand-dark text-brand-description font-body flex items-center justify-center px-4 pt-24 pb-12">
      <div className="w-full max-w-[420px]">

        {/* Brand eyebrow */}
        <div className="text-center mb-7">
          <img
            src={BrandLogo}
            alt="Retroriwaaz logo"
            className="w-28 sm:w-36 lg:w-40 h-auto mx-auto mb-4"
          />
          <h1 className="text-[26px] sm:text-[30px] font-extrabold m-0 tracking-[-0.02em] text-brand-heading font-display leading-tight">
            {mode === "login" && "Welcome Back"}
            {mode === "signup" && "Create Account"}
            {mode === "forgot" && "Reset Password"}
            {mode === "otp" && "Verify Your Email"}
          </h1>
          <p className="text-[13px] text-brand-description font-body mt-2 leading-relaxed">
            {mode === "login" && "Good taste deserves a ₹100 off."}
            {mode === "signup" && "Join us for exclusive drops and faster checkout."}
            {mode === "forgot" && "We'll email you a link to reset your password."}
            {mode === "otp" && <>We sent a 6-digit code to <strong className="text-brand-gold">{form.email}</strong></>}
          </p>
        </div>

        {/* Card */}
        <div className="bg-brand-dark border border-brand-border rounded-lg px-6 py-7">

          {mode === "forgot" && (
            <button
              onClick={() => switchMode("login")}
              className="flex items-center gap-1.5 bg-transparent border-none text-brand-description text-xs cursor-pointer p-0 mb-5 font-body"
            >
              <ArrowLeft size={14} /> Back to login
            </button>
          )}

          {mode === "forgot" && forgotSent ? (
            <div className="text-center py-3">
              <p className="text-sm text-brand-gold mb-2 font-body">Reset link sent!</p>
              <p className="text-xs text-brand-description leading-relaxed font-body">
                Check <strong className="text-brand-gold">{form.email}</strong> for instructions to reset your password.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>

              {/* Error / Info banners */}
              {serverError && (
                // TODO: background "#2A0A0A" is hardcoded — no matching token in tailwind.config.js.
                // Add a token (e.g. colors.brand.errorBg) or tell me which existing token to reuse.
                <div className="rounded border border-brand-btn text-brand-btn text-[13px] px-3.5 py-2.5 mb-4 font-body" style={{ background: "#2A0A0A" }}>
                  {serverError}
                </div>
              )}
              {otpInfo && (
                // NOTE: mapped to brand-success / brand-successBg tokens — original hardcoded
                // hex (#1A2A1A bg / #2E7D32 border / #7FD988 text) was a slightly different green.
                // Confirm this reuse is fine, or I'll add a dedicated token instead.
                <div className="rounded text-[13px] px-3.5 py-2.5 mb-4 font-body bg-brand-successBg border border-brand-success text-brand-success">
                  {otpInfo}
                </div>
              )}

              {/* ── Google Login button — only on login and signup ── */}
              {mode !== "forgot" && mode !== "otp" && (
                <>
                  <button
                    type="button"
                    onClick={() => handleGoogleLogin()}
                    className="w-full flex items-center justify-center gap-2.5 bg-brand-gold text-brand-dark border-none rounded px-4 py-[11px] text-[13px] font-semibold cursor-pointer mb-[18px] font-body"
                  >
                    <GoogleIcon size={18} />
                    {mode === "login" ? "Continue with Google" : "Sign up with Google"}
                  </button>

                  {/* Divider */}
                  <div className="flex items-center gap-3 mb-[18px]">
                    <div className="flex-1 h-px bg-brand-border" />
                    <span className="text-[10px] text-brand-description font-body uppercase tracking-[0.15em]">or</span>
                    <div className="flex-1 h-px bg-brand-border" />
                  </div>
                </>
              )}

              {/* ── OTP input ── */}
              {mode === "otp" ? (
                <div className="flex flex-col gap-3.5">
                  <div>
                    <label className="text-[11px] text-brand-description font-body tracking-[0.1em] uppercase block mb-1.5">
                      Verification Code
                    </label>
                    <div className="relative">
                      <ShieldCheck size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-description" />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otp}
                        onChange={e => {
                          setOtp(e.target.value.replace(/\D/g, ""));
                          setErrors(prev => ({ ...prev, otp: undefined }));
                        }}
                        placeholder="123456"
                        autoFocus
                        className={`w-full bg-brand-dark rounded text-brand-gold outline-none text-lg tracking-[0.3em] text-center pl-[38px] pr-3 py-2.5 font-body border ${errors.otp ? "border-brand-btn" : "border-brand-border"
                          }`}
                      />
                    </div>
                    {errors.otp && <p className="text-[11px] text-brand-btn mt-[5px] font-body">{errors.otp}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={resending}
                    className={`text-[11px] text-brand-gold bg-transparent border-none p-0 text-left font-body ${resending ? "cursor-not-allowed" : "cursor-pointer"
                      }`}
                  >
                    {resending ? "Resending..." : "Didn't get a code? Resend"}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3.5">

                  {/* Name — signup only */}
                  {mode === "signup" && (
                    <div>
                      <label className="text-[11px] text-brand-description font-body tracking-[0.1em] uppercase block mb-1.5">Full Name</label>
                      <div className="relative">
                        <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-description" />
                        <input
                          type="text"
                          value={form.name}
                          onChange={e => updateField("name", e.target.value)}
                          placeholder="Aarav Sharma"
                          className={`w-full bg-brand-dark rounded text-[13px] text-brand-gold outline-none pl-[38px] pr-3 py-2.5 font-body border ${errors.name ? "border-brand-btn" : "border-brand-border"
                            }`}
                        />
                      </div>
                      {errors.name && <p className="text-[11px] text-brand-btn mt-[5px] font-body">{errors.name}</p>}
                    </div>
                  )}

                  {/* Email */}
                  <div>
                    <label className="text-[11px] text-brand-description font-body tracking-[0.1em] uppercase block mb-1.5">Email</label>
                    <div className="relative">
                      <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-description" />
                      <input
                        type="email"
                        value={form.email}
                        onChange={e => updateField("email", e.target.value)}
                        placeholder="you@example.com"
                        className={`w-full bg-brand-dark rounded text-[13px] text-brand-gold outline-none pl-[38px] pr-3 py-2.5 font-body border ${errors.email ? "border-brand-btn" : "border-brand-border"
                          }`}
                      />
                    </div>
                    {errors.email && <p className="text-[11px] text-brand-btn mt-[5px] font-body">{errors.email}</p>}
                  </div>

                  {/* Password */}
                  {mode !== "forgot" && (
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-[11px] text-brand-description font-body tracking-[0.1em] uppercase">Password</label>
                        {mode === "login" && (
                          <button type="button" onClick={() => switchMode("forgot")} className="text-[11px] text-brand-gold bg-transparent border-none cursor-pointer p-0 font-body">
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-description" />
                        <input
                          type={showPassword ? "text" : "password"}
                          value={form.password}
                          onChange={e => updateField("password", e.target.value)}
                          placeholder="••••••••"
                          className={`w-full bg-brand-dark rounded text-[13px] text-brand-gold outline-none px-[38px] py-2.5 font-body border ${errors.password ? "border-brand-btn" : "border-brand-border"
                            }`}
                        />
                        <button type="button" onClick={() => setShowPassword(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none text-brand-description cursor-pointer flex">
                          {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                      {errors.password && <p className="text-[11px] text-brand-btn mt-[5px] font-body">{errors.password}</p>}
                    </div>
                  )}

                  {/* Confirm password — signup only */}
                  {mode === "signup" && (
                    <div>
                      <label className="text-[11px] text-brand-description font-body tracking-[0.1em] uppercase block mb-1.5">Confirm Password</label>
                      <div className="relative">
                        <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-description" />
                        <input
                          type={showConfirm ? "text" : "password"}
                          value={form.confirmPassword}
                          onChange={e => updateField("confirmPassword", e.target.value)}
                          placeholder="••••••••"
                          className={`w-full bg-brand-dark rounded text-[13px] text-brand-gold outline-none px-[38px] py-2.5 font-body border ${errors.confirmPassword ? "border-brand-btn" : "border-brand-border"
                            }`}
                        />
                        <button type="button" onClick={() => setShowConfirm(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none text-brand-description cursor-pointer flex">
                          {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                      {errors.confirmPassword && <p className="text-[11px] text-brand-btn mt-[5px] font-body">{errors.confirmPassword}</p>}
                    </div>
                  )}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className={`w-full text-brand-gold border-none rounded px-4 py-3 text-[13px] font-bold tracking-[0.03em] mt-[22px] font-body ${loading ? "bg-brand-muted cursor-not-allowed" : "bg-brand-btn cursor-pointer"
                  }`}
              >
                {loading ? "Please wait..." : mode === "login" ? "Log In" : mode === "signup" ? "Create Account" : mode === "otp" ? "Verify" : "Send Reset Link"}
              </button>
            </form>
          )}
        </div>

        {/* Switch login/signup */}
        {mode !== "forgot" && mode !== "otp" && (
          <p className="text-center text-[13px] text-brand-description mt-5 font-body">
            {mode === "login" ? (
              <>Don't have an account?{" "}<button onClick={() => switchMode("signup")} className="text-brand-gold bg-transparent border-none cursor-pointer font-semibold p-0 font-body">Sign up</button></>
            ) : (
              <>Already have an account?{" "}<button onClick={() => switchMode("login")} className="text-brand-gold bg-transparent border-none cursor-pointer font-semibold p-0 font-body">Log in</button></>
            )}
          </p>
        )}

        <p className="text-center text-xs mt-4 font-body">
          <Link to="/" className="text-brand-description">← Back to home</Link>
        </p>
      </div>
    </div>
  );
}
