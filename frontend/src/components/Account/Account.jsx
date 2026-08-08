import React, { useState, useEffect } from 'react';
import { User as UserIcon } from 'lucide-react';
import ProfileSection from './ProfileSection';
import AddressSection from './AddressSection';
import SecuritySection from './SecuritySection';
import CouponsSection from './CouponsSection';
import WalletSection from './WalletSection';
import LogoutButton from './LogoutButton';
import { useAuth } from "../../context/AuthContext";
import { useCartWishlist } from "../../context/CartWishlistContext";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const EMPTY_ADDRESS = {
  fullName: "", phone: "", email: "",
  addressLine1: "", addressLine2: "",
  city: "", state: "", pincode: "",
};

const Account = () => {
  const { logout, user: authUser } = useAuth();
  const { resetCartOnLogout, resetWishlistOnLogout } = useCartWishlist();
  const navigate = useNavigate();

  const [user, setUser] = useState({ name: "", email: "", phone: "", joined: "" });
  const [address, setAddress] = useState(EMPTY_ADDRESS);
  const [pageLoading, setPageLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState("");

  // ── Load profile + address on mount ───────────────────────────────
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, addressRes] = await Promise.all([
          api.get("/auth/profile"),
          api.get("/auth/address"),
        ]);
        setUser(profileRes.data.user);
        if (addressRes.data.address && Object.values(addressRes.data.address).some(v => v)) {
          setAddress(addressRes.data.address);
        }
      } catch (err) {
        console.error("Failed to load account data:", err);
      } finally {
        setPageLoading(false);
      }
    };
    fetchData();
  }, []);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // ── Profile handler ────────────────────────────────────────────────
  const handleSaveProfile = async (updatedUser) => {
    try {
      const res = await api.put("/auth/profile", updatedUser);
      setUser(res.data.user);
      showSuccess("Profile updated successfully.");
    } catch (err) {
      console.error("Failed to update profile:", err);
    }
  };

  // ── Address handler ────────────────────────────────────────────────
  const handleSaveAddress = async (updatedAddress) => {
    try {
      const res = await api.put("/auth/address", updatedAddress);
      setAddress(res.data.address);
      showSuccess("Address saved successfully.");
    } catch (err) {
      console.error("Failed to save address:", err);
    }
  };

  // ── Password handler ───────────────────────────────────────────────
  const handleChangePassword = async (form) => {
    try {
      await api.put("/auth/change-password", form);
      showSuccess("Password changed successfully.");
    } catch (err) {
      console.error("Failed to change password:", err);
    }
  };

  // ── Logout handler ─────────────────────────────────────────────────
  const handleLogout = () => {
    logout();
    resetCartOnLogout();
    resetWishlistOnLogout();
    navigate("/");
  };

  if (pageLoading) {
    return (
      <div className="min-h-screen bg-brand-dark flex items-center justify-center">
        <p className="text-brand-muted font-body text-[13px]">Loading account...</p>
      </div>
    );
  }

  return (
    <div className="bg-brand-dark min-h-screen">
      {/* Page header */}
      <div className="px-4 sm:px-6 pt-16 pb-6 border-b border-brand-border bg-brand-dark">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-px bg-brand-btn" />
            <span className="text-[10px] tracking-[0.35em] uppercase text-brand-btn font-body">
              Account
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-brand-gold font-display">
            My Account
          </h1>
          <p className="text-sm text-brand-muted mt-1 flex items-center gap-2">
            <UserIcon size={13} /> {user.name}
          </p>
        </div>
      </div>

      {/* Success message */}
      {successMsg && (
        <div className="bg-brand-successBg border border-brand-success rounded text-[13px] text-brand-success font-body px-5 py-2.5 my-4 mx-auto max-w-3xl">
          ✓ {successMsg}
        </div>
      )}

      {/* Sections */}
      <div className="px-4 sm:px-6 py-8">
        <div className="max-w-3xl mx-auto flex flex-col gap-6">
          <ProfileSection user={user} onSave={handleSaveProfile} />
          <AddressSection address={address} onSave={handleSaveAddress} />
          <WalletSection />
          <CouponsSection />
          <SecuritySection onChangePassword={handleChangePassword} />
          <LogoutButton onLogout={handleLogout} />
        </div>
      </div>
    </div>
  );
};

export default Account;