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
        <div style={{ minHeight: "100vh", paddingTop: "96px", background: "#181713", color: "#F0EBE0", fontFamily: "sans-serif" }}>
            {/* Header */}
            <div style={{ borderBottom: "1px solid #2A2820", padding: "48px 24px 28px", background: "#111008" }}>
                <div style={{ maxWidth: 1100, margin: "0 auto" }}>
                    <button
                        onClick={() => navigate("/admin")}
                        style={{ display: "flex", alignItems: "center", gap: 4, background: "none", border: "none", color: "#6B6550", fontSize: 12, fontFamily: "monospace", cursor: "pointer", marginBottom: 16, padding: 0 }}
                    >
                        <ChevronLeft size={14} /> Back to Admin
                    </button>
                    <p style={{ fontSize: 11, color: "#C0202A", letterSpacing: "0.3em", textTransform: "uppercase", fontFamily: "monospace", margin: "0 0 8px" }}>
                        Admin Panel · Retroriwaaz
                    </p>
                    <h1 style={{ fontSize: "clamp(26px, 5vw, 42px)", fontWeight: 800, margin: "0 0 8px", letterSpacing: "-0.02em" }}>
                        Newsletter Subscribers
                    </h1>
                    <p style={{ fontSize: 13, color: "#6B6550", margin: 0 }}>
                        {subscribers.length} total subscriber{subscribers.length !== 1 ? "s" : ""}
                    </p>
                </div>
            </div>

            {/* Content */}
            <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>
                {/* Search */}
                <div style={{ position: "relative", marginBottom: 24, maxWidth: 360 }}>
                    <Search size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#6B6550" }} />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by email..."
                        style={{
                            width: "100%", background: "#1A1910", border: "1px solid #2A2820", borderRadius: 4,
                            padding: "10px 12px 10px 36px", fontSize: 13, color: "#F0EBE0", outline: "none", boxSizing: "border-box",
                        }}
                    />
                </div>

                {loading ? (
                    <div style={{ textAlign: "center", padding: "80px 0", color: "#6B6550", fontFamily: "monospace" }}>
                        Loading subscribers...
                    </div>
                ) : error ? (
                    <div style={{ textAlign: "center", padding: "80px 0", color: "#C0202A", fontFamily: "monospace" }}>
                        {error}
                    </div>
                ) : filtered.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "80px 0", color: "#6B6550", fontFamily: "monospace" }}>
                        {search ? "No subscribers match your search." : "No subscribers yet."}
                    </div>
                ) : (
                    <div style={{ background: "#1A1910", border: "1px solid #2A2820", borderRadius: 8, overflow: "hidden" }}>
                        {/* Table header */}
                        <div className="subscribers-header" style={{ display: "none", gridTemplateColumns: "1fr 180px 100px", padding: "12px 20px", borderBottom: "1px solid #2A2820", fontSize: 10, letterSpacing: "0.15em", textTransform: "uppercase", color: "#6B6550", fontFamily: "monospace" }}>
                            <span>Email</span>
                            <span>Subscribed On</span>
                            <span style={{ textAlign: "right" }}>Action</span>
                        </div>

                        {filtered.map((s) => (
                            <div
                                key={s._id}
                                className="subscribers-row"
                                style={{ display: "grid", gridTemplateColumns: "1fr", gap: 6, alignItems: "start", padding: "14px 20px", borderBottom: "1px solid #2A2820" }}
                            >
                                <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#F0EBE0" }}>
                                    <Mail size={13} style={{ color: "#C9A84C" }} />
                                    {s.email}
                                </span>
                                <span style={{ fontSize: 12, color: "#6B6550", fontFamily: "monospace" }}>
                                    {new Date(s.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                </span>
                                <button
                                    onClick={() => handleDelete(s._id)}
                                    disabled={deleting === s._id}
                                    style={{ display: "flex", alignItems: "center", gap: 4, justifySelf: "end", background: "none", border: "none", color: "#C0202A", fontSize: 11, fontFamily: "monospace", cursor: "pointer", opacity: deleting === s._id ? 0.5 : 1 }}
                                >
                                    <Trash2 size={12} /> Remove
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <style>{`
                @media (min-width: 640px) {
                    .subscribers-header { display: grid !important; }
                    .subscribers-row { grid-template-columns: 1fr 180px 100px !important; align-items: center !important; gap: 0 !important; }
                }
            `}</style>
        </div>
    );
}