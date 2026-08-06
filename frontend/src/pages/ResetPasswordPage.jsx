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
    <div
      style={{
        minHeight: "100vh",
        background: "#1D1D1D",
        color: "#FCFFFC",
        fontFamily: "'Alegreya SC', serif",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "96px 16px 48px",
      }}
    >
      <div style={{ width: "100%", maxWidth: 420 }}>

        {/* Brand eyebrow */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <p style={{ fontSize: 11, color: "#FCFFFC", letterSpacing: "0.3em", textTransform: "uppercase", fontFamily: "'Alegreya SC', serif", margin: "0 0 8px" }}>
            Retroriwaaz
          </p>
          <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0, letterSpacing: "-0.02em" }}>
            Reset Password
          </h1>
          <p style={{ fontSize: 13, color: "#6C6D6E", marginTop: 8, lineHeight: 1.5 }}>
            Enter your new password below.
          </p>
        </div>

        {/* Card */}
        <div style={{ background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 8, padding: "28px 24px" }}>

          {/* Success state */}
          {success ? (
            <div style={{ textAlign: "center", padding: "12px 0" }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>✓</div>
              <p style={{ fontSize: 15, fontWeight: 700, color: "#FCFFFC", marginBottom: 8 }}>
                Password Reset Successful!
              </p>
              <p style={{ fontSize: 13, color: "#6C6D6E", lineHeight: 1.6 }}>
                Redirecting you to login in 3 seconds...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>

              {/* Server error */}
              {serverError && (
                <div style={{ background: "#2A0A0A", border: "1px solid #C0202A", borderRadius: 4, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "#C0202A" }}>
                  {serverError}
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

                {/* New Password */}
                <div>
                  <label style={{ fontSize: 11, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif", letterSpacing: "0.1em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>
                    New Password
                  </label>
                  <div style={{ position: "relative" }}>
                    <Lock size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#6C6D6E" }} />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={e => { setPassword(e.target.value); setErrors(p => ({ ...p, password: undefined })); }}
                      placeholder="••••••••"
                      style={{
                        width: "100%", background: "#1D1D1D",
                        border: `1px solid ${errors.password ? "#C0202A" : "#6C6D6E"}`,
                        borderRadius: 4, padding: "10px 38px 10px 38px",
                        fontSize: 13, color: "#FCFFFC", outline: "none", boxSizing: "border-box",
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(s => !s)}
                      style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#6C6D6E", cursor: "pointer", display: "flex" }}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  {errors.password && <p style={{ fontSize: 11, color: "#C0202A", marginTop: 5 }}>{errors.password}</p>}
                </div>

                {/* Confirm Password */}
                <div>
                  <label style={{ fontSize: 11, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif", letterSpacing: "0.1em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>
                    Confirm Password
                  </label>
                  <div style={{ position: "relative" }}>
                    <Lock size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#6C6D6E" }} />
                    <input
                      type={showConfirm ? "text" : "password"}
                      value={confirmPassword}
                      onChange={e => { setConfirm(e.target.value); setErrors(p => ({ ...p, confirmPassword: undefined })); }}
                      placeholder="••••••••"
                      style={{
                        width: "100%", background: "#1D1D1D",
                        border: `1px solid ${errors.confirmPassword ? "#C0202A" : "#6C6D6E"}`,
                        borderRadius: 4, padding: "10px 38px 10px 38px",
                        fontSize: 13, color: "#FCFFFC", outline: "none", boxSizing: "border-box",
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(s => !s)}
                      style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#6C6D6E", cursor: "pointer", display: "flex" }}
                    >
                      {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  {errors.confirmPassword && <p style={{ fontSize: 11, color: "#C0202A", marginTop: 5 }}>{errors.confirmPassword}</p>}
                </div>

              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%", background: loading ? "#6C6D6E" : "#C0202A",
                  color: "#fff", border: "none", borderRadius: 4,
                  padding: "12px 16px", fontSize: 13, fontWeight: 700,
                  letterSpacing: "0.03em", cursor: loading ? "not-allowed" : "pointer", marginTop: 22,
                }}
              >
                {loading ? "Resetting..." : "Reset Password"}
              </button>

            </form>
          )}
        </div>

        {/* Back to login */}
        <p style={{ textAlign: "center", fontSize: 12, marginTop: 20 }}>
          <Link to="/login" style={{ color: "#6C6D6E" }}>← Back to login</Link>
        </p>

      </div>
    </div>
  );
}
