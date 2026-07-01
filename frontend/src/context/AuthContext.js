import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On app load — check if user is already logged in
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const savedToken = localStorage.getItem("token");
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  // ── SIGNUP ────────────────────────────────────────────────────────
  // Does NOT log the user in — just creates the account and sends OTP.
  // Token is only issued after OTP is verified.
  const signup = async (name, email, password) => {
    const res = await api.post("/auth/signup", { name, email, password });
    // No localStorage, no setUser here — wait for verifyOtp
    return res.data;
  };

  // ── LOGIN ─────────────────────────────────────────────────────────
  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("user", JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data;
  };

  // ── LOGOUT ────────────────────────────────────────────────────────
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  // ── FORGOT PASSWORD ───────────────────────────────────────────────
  const forgotPassword = async (email) => {
    const res = await api.post("/auth/forgot-password", { email });
    return res.data;
  };

  // ── RESET PASSWORD ────────────────────────────────────────────────
  const resetPassword = async (token, password) => {
    const res = await api.post(`/auth/reset-password/${token}`, { password });
    return res.data;
  };

  // ── VERIFY OTP ────────────────────────────────────────────────────
  // This is where login actually happens after signup — token issued here.
  const verifyOtp = async (email, otp) => {
    const res = await api.post("/auth/verify-otp", { email, otp: otp.trim() });
    if (res.data.token) {
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setUser(res.data.user);
    }
    return res.data;
  };

  // ── RESEND OTP ────────────────────────────────────────────────────
  const resendOtp = async (email) => {
    const res = await api.post("/auth/resend-otp", { email });
    return res.data;
  };
  
  const googleLogin = async (access_token) => {
    const res = await api.post("/auth/google", { access_token });
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("user", JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data;
  };
  
  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        setUser,
        signup,
        login,
        logout,
        forgotPassword,
        resetPassword,
        verifyOtp,
        resendOtp,
        googleLogin,
        isLoggedIn: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}