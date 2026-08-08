// pages/admin/AdminSubscribers.jsx
// Lists all newsletter subscribers — admin can search and remove entries.

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Search, Mail, Trash2 } from "lucide-react";
import api from "../../services/api";

export default function AdminSubscribers() {
    const navigate = useNavigate();
    const [subscribers, setSubscribers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [deleting, setDeleting] = useState(null);

    useEffect(() => {
        fetchSubscribers();
    }, []);

    const fetchSubscribers = async () => {
        try {
            setLoading(true);
            const res = await api.get("/subscribers");
            setSubscribers(res.data.subscribers);
            setError("");
        } catch (err) {
            setError("Failed to load subscribers.");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Remove this subscriber?")) return;
        setDeleting(id);
        try {
            await api.delete(`/subscribers/${id}`);
            setSubscribers((prev) => prev.filter((s) => s._id !== id));
        } catch {
            alert("Failed to remove subscriber.");
        } finally {
            setDeleting(null);
        }
    };

    const filtered = subscribers.filter((s) =>
        s.email.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="min-h-screen pt-24 bg-brand-dark text-brand-gold font-body">
            {/* Header */}
            <div className="border-b border-brand-muted pt-12 px-6 pb-7 bg-brand-dark">
                <div className="max-w-[1100px] mx-auto">
                    <button
                        onClick={() => navigate("/admin")}
                        className="flex items-center gap-1 bg-transparent border-none text-brand-muted text-xs font-body cursor-pointer mb-4 p-0"
                    >
                        <ChevronLeft size={14} /> Back to Admin
                    </button>
                    <p className="text-[11px] text-brand-btn tracking-[0.3em] uppercase font-body mb-2 mt-0">
                        Admin Panel · Retroriwaaz
                    </p>
                    <h1 className="text-[clamp(26px,5vw,42px)] font-extrabold mb-2 mt-0 tracking-[-0.02em] font-display">
                        Newsletter Subscribers
                    </h1>
                    <p className="text-[13px] text-brand-muted m-0">
                        {subscribers.length} total subscriber{subscribers.length !== 1 ? "s" : ""}
                    </p>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-[1100px] mx-auto py-8 px-6">
                {/* Search */}
                <div className="relative mb-6 max-w-[360px]">
                    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by email..."
                        className="w-full bg-brand-dark border border-brand-muted rounded pl-9 pr-3 py-2.5 text-[13px] text-brand-gold outline-none box-border font-body"
                    />
                </div>

                {loading ? (
                    <div className="text-center py-20 text-brand-muted font-body">
                        Loading subscribers...
                    </div>
                ) : error ? (
                    <div className="text-center py-20 text-brand-btn font-body">
                        {error}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-20 text-brand-muted font-body">
                        {search ? "No subscribers match your search." : "No subscribers yet."}
                    </div>
                ) : (
                    <div className="bg-brand-dark border border-brand-muted rounded-lg overflow-hidden">
                        {/* Table header */}
                        <div className="hidden sm:grid sm:grid-cols-[1fr_180px_100px] px-5 py-3 border-b border-brand-muted text-[10px] tracking-[0.15em] uppercase text-brand-muted font-body">
                            <span>Email</span>
                            <span>Subscribed On</span>
                            <span className="text-right">Action</span>
                        </div>

                        {filtered.map((s) => (
                            <div
                                key={s._id}
                                className="grid grid-cols-1 sm:grid-cols-[1fr_180px_100px] gap-1.5 sm:gap-0 items-start sm:items-center px-5 py-3.5 border-b border-brand-muted"
                            >
                                <span className="flex items-center gap-2 text-[13px] text-brand-gold">
                                    <Mail size={13} className="text-brand-gold" />
                                    {s.email}
                                </span>
                                <span className="text-xs text-brand-muted font-body">
                                    {new Date(s.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                </span>
                                <button
                                    onClick={() => handleDelete(s._id)}
                                    disabled={deleting === s._id}
                                    className={`flex items-center gap-1 justify-self-end bg-transparent border-none text-brand-btn text-[11px] font-body cursor-pointer ${deleting === s._id ? "opacity-50" : "opacity-100"}`}
                                >
                                    <Trash2 size={12} /> Remove
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}