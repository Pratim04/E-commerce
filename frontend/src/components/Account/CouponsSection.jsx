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

  const copyButtonClasses =
    "flex items-center gap-1.5 bg-transparent border border-brand-border rounded px-2.5 py-1.5 text-brand-gold text-[11px] cursor-pointer font-body";

  return (
    <div className="bg-brand-dark border border-brand-border">
      {/* Section header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-brand-border">
        <div className="flex items-center gap-2">
          <Tag size={15} className="text-brand-btn" />
          <span className="text-[10px] tracking-[0.25em] uppercase text-brand-gold font-body">
            Coupons
          </span>
        </div>
      </div>

      <div className="px-5 py-5">
        {loading ? (
          <p className="text-[13px] text-brand-muted font-body">Loading coupons...</p>
        ) : claimed.length === 0 && generalOnly.length === 0 ? (
          <p className="text-[13px] text-brand-muted">
            No coupons yet. Keep an eye out for the welcome offer or seasonal sales!
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {/* Claimed / personal coupons first */}
            {claimed.map((c) => (
              <div
                key={c.code}
                className={`flex items-center justify-between bg-brand-dark border border-dashed border-brand-border rounded-md px-4 py-3 ${
                  c.isActive && !c.used ? 'opacity-100' : 'opacity-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Gift size={16} className="text-brand-gold" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-brand-gold font-body tracking-[0.06em]">
                        {c.code}
                      </span>
                      {c.source === 'welcome_popup' && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-[3px] bg-brand-dark border border-brand-border text-brand-gold font-body">
                          WELCOME OFFER
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-brand-muted mt-0.5">
                      {c.name} · {discountLabel(c)}
                      {c.used && ' · Already used'}
                      {!c.isActive && !c.used && ' · No longer available'}
                    </p>
                  </div>
                </div>
                {c.isActive && !c.used && (
                  <button onClick={() => handleCopy(c.code)} className={copyButtonClasses}>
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
                className="flex items-center justify-between bg-brand-dark border border-brand-border rounded-md px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <Tag size={16} className="text-brand-btn" />
                  <div>
                    <span className="text-sm font-bold text-brand-gold font-body tracking-[0.06em]">
                      {c.code}
                    </span>
                    <p className="text-xs text-brand-muted mt-0.5">
                      {c.name} · {discountLabel(c)}
                      {c.minOrderValue > 0 && ` · Min order ₹${c.minOrderValue}`}
                    </p>
                  </div>
                </div>
                <button onClick={() => handleCopy(c.code)} className={copyButtonClasses}>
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