import React, { useState, useEffect } from 'react';
import { Wallet, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import api from '../../services/api';

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const WalletSection = () => {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWallet = async () => {
      try {
        const res = await api.get('/wallet');
        setBalance(res.data.balance || 0);
        setTransactions(res.data.transactions || []);
      } catch (err) {
        console.error('Failed to load wallet:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchWallet();
  }, []);

  return (
    <div className="bg-brand-dark border border-brand-muted">
      {/* Header + balance */}
      <div className="p-5 flex items-center justify-between flex-wrap gap-3 border-b border-brand-muted">
        <div className="flex items-center gap-3">
          <Wallet size={18} className="text-brand-btn" />
          <span className="text-sm font-semibold tracking-widest uppercase text-brand-gold font-body">
            Retroriwaaz Wallet
          </span>
        </div>
        <div className="text-right">
          <p className="text-[10px] tracking-[0.25em] uppercase text-brand-muted font-body">Available Balance</p>
          <p className="text-2xl font-bold text-brand-gold font-display">
            ₹{balance.toLocaleString()}
          </p>
        </div>
      </div>

      <p className="px-5 pt-4 text-xs text-brand-muted font-body">
        Money credited from returns you chose to receive as wallet cash. Use it toward any future order at checkout.
      </p>

      {/* Transaction history */}
      <div className="p-5 flex flex-col gap-2">
        <span className="text-[10px] tracking-[0.25em] uppercase mb-1 text-brand-gold font-body">
          Transaction History
        </span>

        {loading ? (
          <p className="text-xs py-6 text-center text-brand-muted font-body">Loading wallet...</p>
        ) : transactions.length === 0 ? (
          <p className="text-xs py-6 text-center text-brand-muted font-body">No wallet activity yet.</p>
        ) : (
          transactions.map((t) => (
            <div key={t._id} className="flex items-center gap-3 p-3 bg-brand-dark border border-brand-muted">
              {t.type === 'credit'
                ? <ArrowDownCircle size={16} className="text-brand-success flex-shrink-0" />
                : <ArrowUpCircle size={16} className="text-brand-btn flex-shrink-0" />}
              <div className="flex-1 min-w-0">
                <p className="text-sm truncate text-brand-gold font-body">{t.reason}</p>
                <p className="text-[11px] text-brand-muted font-body">{formatDate(t.createdAt)}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className={`text-sm font-semibold font-body ${t.type === 'credit' ? 'text-brand-success' : 'text-brand-btn'}`}>
                  {t.type === 'credit' ? '+' : '-'}₹{t.amount.toLocaleString()}
                </p>
                <p className="text-[10px] text-brand-muted font-body">Balance ₹{t.balanceAfter.toLocaleString()}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default WalletSection;