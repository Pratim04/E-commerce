// pages/ResetPasswordPage.jsx
// Accessible only via the link sent in the forgot password email.
// Reads the token from the URL, sends new password to backend.

import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Lock, Eye, EyeOff } from "lucide-react";
import api from "../services/api";

export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword]           = useState("");
  const [confirmPassword, setConfirm]     = useState("");
  const [showPassword, setShowPassword]   = useState(false);
  const [showConfirm, setShowConfirm]     = useState(false);
  const [errors, setErrors]               = useState({});
  const [loading, setLoading]             = useState(false);
  const [success, setSuccess]             = useState(false);
  const [serverError, setServerError]     = useState("");

  const validate = () => {
    const next = {};
    if (!password) next.password = "Please enter a new password.";
    else if (password.length < 8) next.password = "Password must be at least 8 characters.";
    if (!confirmPassword) next.confirmPassword = "Please confirm your password.";
    else if (confirmPassword !== password) next.confirmPassword = "Passwords do not match.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setServerError("");

    try {
      await api.post(`/auth/reset-password/${token}`, { password });

      setSuccess(true);
      setTimeout(() => navigate("/login"), 3000);
    } catch (err) {
      setServerError(err.response?.data?.message || "Could not connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-dark text-brand-gold font-body flex items-center justify-center px-4 pt-24 pb-12">
      <div className="w-full max-w-[420px]">

        {/* Brand eyebrow */}
        <div className="text-center mb-7">
          <p className="text-[11px] text-brand-gold tracking-[0.3em] uppercase font-body mb-2">
            Retroriwaaz
          </p>
          <h1 className="text-[28px] font-extrabold tracking-[-0.02em] text-brand-heading font-display m-0">
            Reset Password
          </h1>
          <p className="text-[13px] text-brand-muted mt-2 leading-relaxed font-body">
            Enter your new password below.
          </p>
        </div>

        {/* Card */}
        <div className="bg-brand-dark border border-brand-border rounded-lg px-6 py-7">

          {/* Success state */}
          {success ? (
            <div className="text-center py-3">
              <div className="text-4xl mb-3">✓</div>
              <p className="text-[15px] font-bold text-brand-gold mb-2 font-body">
                Password Reset Successful!
              </p>
              <p className="text-[13px] text-brand-muted leading-relaxed font-body">
                Redirecting you to login in 3 seconds...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>

              {/* Server error */}
              {serverError && (
                <div className="bg-brand-errorBg border border-brand-btn rounded px-3.5 py-2.5 mb-4 text-[13px] text-brand-btn font-body">
                  {serverError}
                </div>
              )}

              <div className="flex flex-col gap-4">

                {/* New Password */}
                <div>
                  <label className="text-[11px] text-brand-muted font-body tracking-[0.1em] uppercase block mb-1.5">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={e => { setPassword(e.target.value); setErrors(p => ({ ...p, password: undefined })); }}
                      placeholder="••••••••"
                      className={`w-full bg-brand-dark rounded text-[13px] text-brand-gold outline-none px-[38px] py-2.5 box-border font-body border ${
                        errors.password ? "border-brand-btn" : "border-brand-border"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(s => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none text-brand-muted cursor-pointer flex"
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  {errors.password && <p className="text-[11px] text-brand-btn mt-[5px] font-body">{errors.password}</p>}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="text-[11px] text-brand-muted font-body tracking-[0.1em] uppercase block mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" />
                    <input
                      type={showConfirm ? "text" : "password"}
                      value={confirmPassword}
                      onChange={e => { setConfirm(e.target.value); setErrors(p => ({ ...p, confirmPassword: undefined })); }}
                      placeholder="••••••••"
                      className={`w-full bg-brand-dark rounded text-[13px] text-brand-gold outline-none px-[38px] py-2.5 box-border font-body border ${
                        errors.confirmPassword ? "border-brand-btn" : "border-brand-border"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(s => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none text-brand-muted cursor-pointer flex"
                    >
                      {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  {errors.confirmPassword && <p className="text-[11px] text-brand-btn mt-[5px] font-body">{errors.confirmPassword}</p>}
                </div>

              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className={`w-full text-white border-none rounded px-4 py-3 text-[13px] font-bold tracking-[0.03em] mt-[22px] font-body ${
                  loading ? "bg-brand-muted cursor-not-allowed" : "bg-brand-btn cursor-pointer"
                }`}
              >
                {loading ? "Resetting..." : "Reset Password"}
              </button>

            </form>
          )}
        </div>

        {/* Back to login */}
        <p className="text-center text-xs mt-5 font-body">
          <Link to="/login" className="text-brand-muted">← Back to login</Link>
        </p>

      </div>
    </div>
  );
}