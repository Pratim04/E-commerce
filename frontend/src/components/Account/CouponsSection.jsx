import React, { useState, useEffect } from 'react';
import { Tag, Gift, Copy, Check } from 'lucide-react';
import api from '../../services/api';

const CouponsSection = () => {
  const [claimed, setClaimed] = useState([]);
  const [available, setAvailable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState('');

  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        const res = await api.get('/coupons/my-coupons');
        setClaimed(res.data.claimedCoupons || []);
        setAvailable(res.data.availableCoupons || []);
      } catch (err) {
        console.error('Failed to load coupons:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCoupons();
  }, []);

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code).then(() => {
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(''), 2000);
    });
  };

  const discountLabel = (c) => c.discountType === 'flat' ? `₹${c.discountValue} off` : `${c.discountValue}% off`;

  // Claimed codes already listed above shouldn't be duplicated in the general list.
  const claimedCodes = new Set(claimed.map((c) => c.code));
  const generalOnly = available.filter((c) => !claimedCodes.has(c.code));

  return (
    <div style={{ backgroundColor: '#1D1D1D', border: '1px solid #6C6D6E' }}>
      {/* Section header */}
      <div
        className="flex items-center justify-between px-5 py-4"
        style={{ borderBottom: '1px solid #6C6D6E' }}
      >
        <div className="flex items-center gap-2">
          <Tag size={15} style={{ color: '#C0202A' }} />
          <span
            className="text-[10px] tracking-[0.25em] uppercase"
            style={{ color: '#FCFFFC', fontFamily: "'Alegreya SC', serif" }}
          >
            Coupons
          </span>
        </div>
      </div>

      <div className="px-5 py-5">
        {loading ? (
          <p style={{ fontSize: 13, color: '#6C6D6E', fontFamily: 'monospace' }}>Loading coupons...</p>
        ) : claimed.length === 0 && generalOnly.length === 0 ? (
          <p style={{ fontSize: 13, color: '#6C6D6E' }}>
            No coupons yet. Keep an eye out for the welcome offer or seasonal sales!
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {/* Claimed / personal coupons first */}
            {claimed.map((c) => (
              <div
                key={c.code}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  background: '#1D1D1D', border: '1px dashed #6C6D6E66', borderRadius: 6,
                  padding: '12px 16px', opacity: c.isActive && !c.used ? 1 : 0.5,
                }}
              >
                <div className="flex items-center gap-3">
                  <Gift size={16} stroke="#FCFFFC" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span style={{ fontSize: 14, fontWeight: 700, color: '#FCFFFC', fontFamily: 'monospace', letterSpacing: '0.06em' }}>
                        {c.code}
                      </span>
                      {c.source === 'welcome_popup' && (
                        <span style={{ fontSize: 9, padding: '2px 6px', borderRadius: 3, background: '#6C6D6E22', color: '#FCFFFC', fontFamily: 'monospace' }}>
                          WELCOME OFFER
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: 12, color: '#6C6D6E', margin: '2px 0 0' }}>
                      {c.name} · {discountLabel(c)}
                      {c.used && ' · Already used'}
                      {!c.isActive && !c.used && ' · No longer available'}
                    </p>
                  </div>
                </div>
                {c.isActive && !c.used && (
                  <button
                    onClick={() => handleCopy(c.code)}
                    style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: '1px solid #6C6D6E', borderRadius: 4, padding: '6px 10px', color: '#FCFFFC', fontSize: 11, cursor: 'pointer', fontFamily: 'monospace' }}
                  >
                    {copiedCode === c.code ? <Check size={12} /> : <Copy size={12} />}
                    {copiedCode === c.code ? 'Copied' : 'Copy'}
                  </button>
                )}
              </div>
            ))}

            {/* General store-wide coupons */}
            {generalOnly.map((c) => (
              <div
                key={c.code}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  background: '#1D1D1D', border: '1px solid #6C6D6E', borderRadius: 6,
                  padding: '12px 16px',
                }}
              >
                <div className="flex items-center gap-3">
                  <Tag size={16} stroke="#C0202A" />
                  <div>
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#FCFFFC', fontFamily: 'monospace', letterSpacing: '0.06em' }}>
                      {c.code}
                    </span>
                    <p style={{ fontSize: 12, color: '#6C6D6E', margin: '2px 0 0' }}>
                      {c.name} · {discountLabel(c)}
                      {c.minOrderValue > 0 && ` · Min order ₹${c.minOrderValue}`}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleCopy(c.code)}
                  style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: '1px solid #6C6D6E', borderRadius: 4, padding: '6px 10px', color: '#FCFFFC', fontSize: 11, cursor: 'pointer', fontFamily: 'monospace' }}
                >
                  {copiedCode === c.code ? <Check size={12} /> : <Copy size={12} />}
                  {copiedCode === c.code ? 'Copied' : 'Copy'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CouponsSection;
