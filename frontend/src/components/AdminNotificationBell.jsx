import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Package, XCircle, RefreshCw, Check } from "lucide-react";
import api from "../services/api";

const POLL_INTERVAL_MS = 20000;

const TYPE_ICON = {
    order_placed: Package,
    order_cancelled: XCircle,
    return_requested: RefreshCw,
    exchange_requested: RefreshCw,
};

const TYPE_COLOR = {
    order_placed: "text-brand-success",
    order_cancelled: "text-brand-btn",
    return_requested: "text-brand-gold",
    exchange_requested: "text-brand-gold",
};

// Where clicking a notification should take the admin.
const routeFor = (n) => {
    if (n.type === "return_requested" || n.type === "exchange_requested") return "/admin/returns";
    return "/admin/orders";
};

const timeAgo = (date) => {
    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
    if (seconds < 60) return "just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
};

export default function AdminNotificationBell() {
    const [unreadCount, setUnreadCount] = useState(0);
    const [notifications, setNotifications] = useState([]);
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const wrapperRef = useRef(null);
    const navigate = useNavigate();

    const fetchUnreadCount = useCallback(async () => {
        try {
            const res = await api.get("/admin/notifications/unread-count");
            setUnreadCount(res.data.count || 0);
        } catch (err) {
            // Silent — the bell just won't update this cycle. Not worth surfacing
            // an error UI for a background poll.
        }
    }, []);

    const fetchNotifications = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get("/admin/notifications?limit=20");
            setNotifications(res.data.notifications || []);
        } catch (err) {
            console.error("Failed to load notifications:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUnreadCount();
        const interval = setInterval(fetchUnreadCount, POLL_INTERVAL_MS);
        return () => clearInterval(interval);
    }, [fetchUnreadCount]);

    useEffect(() => {
        if (open) fetchNotifications();
    }, [open, fetchNotifications]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleNotificationClick = async (n) => {
        setOpen(false);
        if (!n.read) {
            // Optimistic — flip locally and in the badge count immediately.
            setNotifications((prev) => prev.map((x) => (x._id === n._id ? { ...x, read: true } : x)));
            setUnreadCount((c) => Math.max(0, c - 1));
            api.patch(`/admin/notifications/${n._id}/read`).catch(() => { });
        }
        navigate(routeFor(n));
    };

    const handleMarkAllRead = async (e) => {
        e.stopPropagation();
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        setUnreadCount(0);
        try {
            await api.patch("/admin/notifications/mark-all-read");
        } catch (err) {
            console.error("Failed to mark all as read:", err);
        }
    };

    return (
        <div ref={wrapperRef} className="relative inline-block">
            <button
                onClick={() => setOpen((o) => !o)}
                className="relative flex items-center justify-center w-9 h-9 bg-brand-dark border border-brand-muted text-brand-gold cursor-pointer"
                aria-label="Notifications"
            >
                <Bell size={16} />
                {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-brand-btn text-white text-[10px] font-bold font-body">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 mt-2 w-[340px] max-h-[420px] flex flex-col bg-brand-dark border border-brand-muted shadow-lg z-50">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-brand-muted flex-shrink-0">
                        <span className="text-[11px] tracking-[0.2em] uppercase text-brand-gold font-body">Notifications</span>
                        {unreadCount > 0 && (
                            <button
                                onClick={handleMarkAllRead}
                                className="flex items-center gap-1 text-[10px] text-brand-muted hover:text-brand-gold transition-colors bg-transparent border-none cursor-pointer font-body"
                            >
                                <Check size={11} /> Mark all read
                            </button>
                        )}
                    </div>

                    <div className="overflow-y-auto flex-1">
                        {loading && (
                            <p className="text-xs text-brand-muted font-body px-4 py-6 text-center">Loading...</p>
                        )}
                        {!loading && notifications.length === 0 && (
                            <p className="text-xs text-brand-muted font-body px-4 py-6 text-center">No notifications yet.</p>
                        )}
                        {!loading && notifications.map((n) => {
                            const Icon = TYPE_ICON[n.type] || Bell;
                            const color = TYPE_COLOR[n.type] || "text-brand-gold";
                            return (
                                <button
                                    key={n._id}
                                    onClick={() => handleNotificationClick(n)}
                                    className={`w-full flex items-start gap-2.5 px-4 py-3 text-left border-b border-brand-muted/[40%] transition-colors hover:bg-brand-muted/[10%] cursor-pointer font-body ${n.read ? "bg-brand-dark" : "bg-brand-muted/[6%]"
                                        }`}
                                >
                                    <Icon size={14} className={`flex-shrink-0 mt-0.5 ${color}`} />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-1.5">
                                            {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-brand-btn flex-shrink-0" />}
                                            <p className={`text-xs font-semibold truncate ${n.read ? "text-brand-muted" : "text-brand-gold"}`}>
                                                {n.title}
                                            </p>
                                        </div>
                                        <p className="text-[11px] text-brand-muted mt-0.5 leading-snug line-clamp-2">{n.message}</p>
                                        <p className="text-[10px] text-brand-muted/[70%] mt-1">{timeAgo(n.createdAt)}</p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}