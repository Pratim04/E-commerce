import React from "react";
import { useLaunchLock } from "../../context/LaunchLockcontext";

export default function LaunchBanner() {
    const { locked } = useLaunchLock();
    if (!locked) return null;

    return (
        <div className="bg-brand-red text-brand-gold text-center px-3 py-2 text-xs font-bold font-body tracking-wide">
            🧵 RetroRiwaaz is launching soon — browse now, orders open shortly.
        </div>
    );
}