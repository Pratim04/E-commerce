// pages/LoginPage.jsx
// Full login/signup page — matches Retroriwaaz dark/red/gold theme.
// Includes: Login form, Signup form (toggle), OTP verification step,
// Continue with Google, Forgot Password flow.

import { useAuth } from "../context/AuthContext";
import { useCartWishlist } from "../context/CartWishlistContext";

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, User, ArrowLeft, ShieldCheck } from "lucide-react";

// ── Google "G" icon — inline SVG since lucide doesn't have brand icons ───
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

  const { login, signup, forgotPassword, verifyOtp, resendOtp } = useAuth();
  const { mergeGuestCartOnLogin, mergeGuestWishlistOnLogin } = useCartWishlist();
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  // "login" | "signup" | "forgot" | "otp"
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

  const handleGoogleContinue = () => {
    // Placeholder — wire up real Google OAuth later
    console.log("Continue with Google clicked");
  };

  const switchMode = (next) => {
    setMode(next);
    setErrors({});
    setForgotSent(false);
    setServerError("");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#181713",
        color: "#F0EBE0",
        fontFamily: "sans-serif",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "96px 16px 48px",
      }}
    >
      <div style={{ width: "100%", maxWidth: 420 }}>

        {/* Brand eyebrow */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <p style={{ fontSize: 11, color: "#C9A84C", letterSpacing: "0.3em", textTransform: "uppercase", fontFamily: "monospace", margin: "0 0 8px" }}>
            Retroriwaaz
          </p>
          <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0, letterSpacing: "-0.02em" }}>
            {mode === "login" && "Welcome Back"}
            {mode === "signup" && "Create Account"}
            {mode === "forgot" && "Reset Password"}
            {mode === "otp" && "Verify Your Email"}
          </h1>
          <p style={{ fontSize: 13, color: "#6B6550", marginTop: 8, lineHeight: 1.5 }}>
            {mode === "login" && "Log in to continue to your account."}
            {mode === "signup" && "Join us for exclusive drops and faster checkout."}
            {mode === "forgot" && "We'll email you a link to reset your password."}
            {mode === "otp" && (
              <>We sent a 6-digit code to <strong style={{ color: "#C9A84C" }}>{form.email}</strong></>
            )}
          </p>
        </div>

        {/* Card */}
        <div style={{ background: "#1A1910", border: "1px solid #2A2820", borderRadius: 8, padding: "28px 24px" }}>

          {/* Back arrow for forgot-password mode */}
          {mode === "forgot" && (
            <button
              onClick={() => switchMode("login")}
              style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: "#9A9070", fontSize: 12, cursor: "pointer", padding: 0, marginBottom: 20 }}
            >
              <ArrowLeft size={14} /> Back to login
            </button>
          )}

          {/* Forgot-password success state */}
          {mode === "forgot" && forgotSent ? (
            <div style={{ textAlign: "center", padding: "12px 0" }}>
              <p style={{ fontSize: 14, color: "#F0EBE0", marginBottom: 8 }}>
                Reset link sent!
              </p>
              <p style={{ fontSize: 12, color: "#6B6550", lineHeight: 1.6 }}>
                Check <strong style={{ color: "#C9A84C" }}>{form.email}</strong> for instructions to reset your password.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {serverError && (
                <div style={{ background: "#2A0A0A", border: "1px solid #C0202A", borderRadius: 4, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "#C0202A" }}>
                  {serverError}
                </div>
              )}
              {otpInfo && (
                <div style={{ background: "#1A2A1A", border: "1px solid #2E7D32", borderRadius: 4, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "#7FD988" }}>
                  {otpInfo}
                </div>
              )}

              {/* Google continue — hidden on forgot-password and otp */}
              {mode !== "forgot" && mode !== "otp" && (
                <>
                  <button
                    type="button"
                    onClick={handleGoogleContinue}
                    style={{
                      width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                      background: "#F0EBE0", color: "#181713", border: "none", borderRadius: 4,
                      padding: "11px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", marginBottom: 18,
                    }}
                  >
                    <GoogleIcon size={18} /> Continue with Google
                  </button>

                  {/* Divider */}
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
                    <div style={{ flex: 1, height: 1, background: "#2A2820" }} />
                    <span style={{ fontSize: 10, color: "#4A4535", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "0.15em" }}>or</span>
                    <div style={{ flex: 1, height: 1, background: "#2A2820" }} />
                  </div>
                </>
              )}

              {mode === "otp" ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <div>
                    <label style={{ fontSize: 11, color: "#9A9070", fontFamily: "monospace", letterSpacing: "0.1em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>
                      Verification Code
                    </label>
                    <div style={{ position: "relative" }}>
                      <ShieldCheck size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#6B6550" }} />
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
                        style={{
                          width: "100%", background: "#181713", border: `1px solid ${errors.otp ? "#C0202A" : "#2A2820"}`,
                          borderRadius: 4, padding: "10px 12px 10px 38px", fontSize: 18, letterSpacing: "0.3em",
                          textAlign: "center", color: "#F0EBE0", outline: "none",
                        }}
                      />
                    </div>
                    {errors.otp && <p style={{ fontSize: 11, color: "#C0202A", marginTop: 5 }}>{errors.otp}</p>}
                  </div>

                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={resending}
                    style={{ fontSize: 11, color: "#C9A84C", background: "none", border: "none", cursor: resending ? "not-allowed" : "pointer", padding: 0, textAlign: "left" }}
                  >
                    {resending ? "Resending..." : "Didn't get a code? Resend"}
                  </button>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

                  {/* Name — signup only */}
                  {mode === "signup" && (
                    <div>
                      <label style={{ fontSize: 11, color: "#9A9070", fontFamily: "monospace", letterSpacing: "0.1em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>
                        Full Name
                      </label>
                      <div style={{ position: "relative" }}>
                        <User size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#6B6550" }} />
                        <input
                          type="text"
                          value={form.name}
                          onChange={e => updateField("name", e.target.value)}
                          placeholder="Aarav Sharma"
                          style={{
                            width: "100%", background: "#181713", border: `1px solid ${errors.name ? "#C0202A" : "#2A2820"}`,
                            borderRadius: 4, padding: "10px 12px 10px 38px", fontSize: 13, color: "#F0EBE0", outline: "none",
                          }}
                        />
                      </div>
                      {errors.name && <p style={{ fontSize: 11, color: "#C0202A", marginTop: 5 }}>{errors.name}</p>}
                    </div>
                  )}

                  {/* Email */}
                  <div>
                    <label style={{ fontSize: 11, color: "#9A9070", fontFamily: "monospace", letterSpacing: "0.1em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>
                      Email
                    </label>
                    <div style={{ position: "relative" }}>
                      <Mail size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#6B6550" }} />
                      <input
                        type="email"
                        value={form.email}
                        onChange={e => updateField("email", e.target.value)}
                        placeholder="you@example.com"
                        style={{
                          width: "100%", background: "#181713", border: `1px solid ${errors.email ? "#C0202A" : "#2A2820"}`,
                          borderRadius: 4, padding: "10px 12px 10px 38px", fontSize: 13, color: "#F0EBE0", outline: "none",
                        }}
                      />
                    </div>
                    {errors.email && <p style={{ fontSize: 11, color: "#C0202A", marginTop: 5 }}>{errors.email}</p>}
                  </div>

                  {/* Password — hidden on forgot-password */}
                  {mode !== "forgot" && (
                    <div>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                        <label style={{ fontSize: 11, color: "#9A9070", fontFamily: "monospace", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                          Password
                        </label>
                        {mode === "login" && (
                          <button
                            type="button"
                            onClick={() => switchMode("forgot")}
                            style={{ fontSize: 11, color: "#C9A84C", background: "none", border: "none", cursor: "pointer", padding: 0 }}
                          >
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <div style={{ position: "relative" }}>
                        <Lock size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#6B6550" }} />
                        <input
                          type={showPassword ? "text" : "password"}
                          value={form.password}
                          onChange={e => updateField("password", e.target.value)}
                          placeholder="••••••••"
                          style={{
                            width: "100%", background: "#181713", border: `1px solid ${errors.password ? "#C0202A" : "#2A2820"}`,
                            borderRadius: 4, padding: "10px 38px 10px 38px", fontSize: 13, color: "#F0EBE0", outline: "none",
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(s => !s)}
                          style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#6B6550", cursor: "pointer", display: "flex" }}
                        >
                          {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                      {errors.password && <p style={{ fontSize: 11, color: "#C0202A", marginTop: 5 }}>{errors.password}</p>}
                    </div>
                  )}

                  {/* Confirm password — signup only */}
                  {mode === "signup" && (
                    <div>
                      <label style={{ fontSize: 11, color: "#9A9070", fontFamily: "monospace", letterSpacing: "0.1em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>
                        Confirm Password
                      </label>
                      <div style={{ position: "relative" }}>
                        <Lock size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#6B6550" }} />
                        <input
                          type={showConfirm ? "text" : "password"}
                          value={form.confirmPassword}
                          onChange={e => updateField("confirmPassword", e.target.value)}
                          placeholder="••••••••"
                          style={{
                            width: "100%", background: "#181713", border: `1px solid ${errors.confirmPassword ? "#C0202A" : "#2A2820"}`,
                            borderRadius: 4, padding: "10px 38px 10px 38px", fontSize: 13, color: "#F0EBE0", outline: "none",
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirm(s => !s)}
                          style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#6B6550", cursor: "pointer", display: "flex" }}
                        >
                          {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                      {errors.confirmPassword && <p style={{ fontSize: 11, color: "#C0202A", marginTop: 5 }}>{errors.confirmPassword}</p>}
                    </div>
                  )}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%", background: loading ? "#6B6550" : "#C0202A",
                  color: "#fff", border: "none", borderRadius: 4,
                  padding: "12px 16px", fontSize: 13, fontWeight: 700,
                  letterSpacing: "0.03em", cursor: loading ? "not-allowed" : "pointer", marginTop: 22,
                }}
              >
                {loading
                  ? "Please wait..."
                  : mode === "login" ? "Log In"
                  : mode === "signup" ? "Create Account"
                  : mode === "otp" ? "Verify"
                  : "Send Reset Link"}
              </button>
            </form>
          )}
        </div>

        {/* Switch login/signup — hidden on forgot and otp */}
        {mode !== "forgot" && mode !== "otp" && (
          <p style={{ textAlign: "center", fontSize: 13, color: "#6B6550", marginTop: 20 }}>
            {mode === "login" ? (
              <>
                Don't have an account?{" "}
                <button onClick={() => switchMode("signup")} style={{ color: "#C9A84C", background: "none", border: "none", cursor: "pointer", fontWeight: 600, padding: 0 }}>
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button onClick={() => switchMode("login")} style={{ color: "#C9A84C", background: "none", border: "none", cursor: "pointer", fontWeight: 600, padding: 0 }}>
                  Log in
                </button>
              </>
            )}
          </p>
        )}

        {/* Back to home */}
        <p style={{ textAlign: "center", fontSize: 12, marginTop: 16 }}>
          <Link to="/" style={{ color: "#4A4535" }}>← Back to home</Link>
        </p>
      </div>
    </div>
  );
}