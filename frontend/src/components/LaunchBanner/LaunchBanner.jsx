import React from "react";
import { useLaunchLock } from "../../context/LaunchLockcontext";

export default function LaunchBanner() {
    const { locked } = useLaunchLock();
    if (!locked) return null;

    return (
        <div
            style={{
                background: "#500006",
                color: "#FCFFFC",
                textAlign: "center",
                padding: "8px 12px",
                fontSize: 12,
                fontWeight: 700,
                fontFamily: "'Alegreya SC', serif",
                letterSpacing: "0.04em",
            }}
        >
            🧵 RetroRiwaaz is launching soon — browse now, orders open shortly.
        </div>
    );
}