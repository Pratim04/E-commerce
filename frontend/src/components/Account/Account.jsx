import React, { useState } from 'react';
import { User as UserIcon } from 'lucide-react';
import { MOCK_USER, MOCK_ADDRESSES } from './accountData';
import ProfileSection from './ProfileSection';
import AddressSection from './AddressSection';
import SecuritySection from './SecuritySection';
import LogoutButton from './LogoutButton';
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

const Account = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [user, setUser] = useState(MOCK_USER);
  const [addresses, setAddresses] = useState(MOCK_ADDRESSES);

  // ── Profile handlers ───────────────────────────────────────────────
  const handleSaveProfile = (updatedUser) => {
    setUser(updatedUser);
  };

  // ── Address handlers ───────────────────────────────────────────────
  const handleAddAddress = () => {
    // Placeholder — wire up to a form/modal later
    console.log('Open add-address form');
  };

  const handleEditAddress = (address) => {
    // Placeholder — wire up to a form/modal later
    console.log('Edit address', address.id);
  };

  const handleDeleteAddress = (id) => {
    setAddresses(prev => prev.filter(a => a.id !== id));
  };

  const handleSetDefaultAddress = (id) => {
    setAddresses(prev =>
      prev.map(a => ({ ...a, isDefault: a.id === id }))
    );
  };

  // ── Security handler ───────────────────────────────────────────────
  const handleChangePassword = (form) => {
    // Placeholder — wire up to real API later
    console.log('Password change submitted', form);
  };

  // ── Logout handler ─────────────────────────────────────────────────
  const handleLogout = () => {
    // Placeholder — clear auth token / redirect later
    logout();
    navigate("/");
  };

  return (
    <div style={{ backgroundColor: '#181713', minHeight: '100vh' }}>
      {/* Page header */}
      <div
        className="px-4 sm:px-6 pt-16 pb-6"
        style={{ borderBottom: '1px solid #2A2820', backgroundColor: '#141310' }}
      >
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-px" style={{ backgroundColor: '#C0202A' }} />
            <span
              className="text-[10px] tracking-[0.35em] uppercase"
              style={{ color: '#C0202A', fontFamily: "'Space Mono', monospace" }}
            >
              Account
            </span>
          </div>
          <h1
            className="text-3xl sm:text-4xl font-bold text-[#F5F0E8]"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            My Account
          </h1>
          <p className="text-sm text-[#6B6760] mt-1 flex items-center gap-2">
            <UserIcon size={13} /> {user.name}
          </p>
        </div>
      </div>

      {/* Sections */}
      <div className="px-4 sm:px-6 py-8">
        <div className="max-w-3xl mx-auto flex flex-col gap-6">
          <ProfileSection user={user} onSave={handleSaveProfile} />

          <AddressSection
            addresses={addresses}
            onAdd={handleAddAddress}
            onEdit={handleEditAddress}
            onDelete={handleDeleteAddress}
            onSetDefault={handleSetDefaultAddress}
          />

          <SecuritySection onChangePassword={handleChangePassword} />

          <LogoutButton onLogout={handleLogout} />
        </div>
      </div>
    </div>
  );
};

export default Account;
