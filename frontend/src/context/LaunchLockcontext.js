// context/LaunchLockContext.js
//
// Single source of truth for the pre-launch lock, read live from the backend
// (GET /launch/status) instead of a build-time env var. This means unlocking
// the site later is ONE change — flip LAUNCH_LOCKED=false on the backend and
// restart it — with NO frontend rebuild/redeploy required.
//
// Defaults to `locked: true` until the check resolves, so there's never a
// flash of "unlocked" UI on a slow connection — worst case people briefly
// see the locked state a moment longer than necessary.

import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const LaunchLockContext = createContext({ locked: true, checked: false });

export function LaunchLockProvider({ children }) {
  const [locked, setLocked] = useState(true);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const fetchStatus = async () => {
      try {
        const res = await api.get("/launch/status");
        if (!cancelled) setLocked(!!res.data.locked);
      } catch (err) {
        // If the check fails, fail safe: keep it locked rather than risk
        // accepting real orders on a misconfigured deploy.
        if (!cancelled) setLocked(true);
      } finally {
        if (!cancelled) setChecked(true);
      }
    };
    fetchStatus();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <LaunchLockContext.Provider value={{ locked, checked }}>
      {children}
    </LaunchLockContext.Provider>
  );
}

export const useLaunchLock = () => useContext(LaunchLockContext);
