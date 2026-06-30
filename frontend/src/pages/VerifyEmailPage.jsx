// pages/VerifyEmailPage.jsx
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";

export default function VerifyEmailPage() {
    const { token } = useParams();
    const [status, setStatus] = useState("verifying"); // verifying | success | error
    const [message, setMessage] = useState("");

    useEffect(() => {
        const verify = async () => {
            try {
                const res = await api.get(`/auth/verify-email/${token}`);
                setStatus("success");
                setMessage(res.data.message);
            } catch (err) {
                setStatus("error");
                setMessage(err.response?.data?.message || "Something went wrong.");
            }
        };
        verify();
    }, [token]);

    return (
        <div className="min-h-[60vh] flex items-center justify-center px-6">
            <div className="max-w-md w-full text-center bg-brand-muted border border-brand-border rounded-lg p-8">
                {status === "verifying" && <p className="text-brand-cream">Verifying your email...</p>}
                {status === "success" && (
                    <>
                        <h2 className="text-xl font-bold text-brand-gold mb-2">Email Verified!</h2>
                        <p className="text-brand-cream/80 mb-6">{message}</p>
                        <Link to="/" className="inline-block bg-brand-red text-white px-6 py-2 rounded-md font-semibold">
                            Continue Shopping
                        </Link>
                    </>
                )}
                {status === "error" && (
                    <>
                        <h2 className="text-xl font-bold text-brand-red mb-2">Verification Failed</h2>
                        <p className="text-brand-cream/80">{message}</p>
                    </>
                )}
            </div>
        </div>
    );
}