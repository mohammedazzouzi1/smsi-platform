"use client";

import { useEffect } from "react";

export function HeartbeatClient() {
  useEffect(() => {
    let stopped = false;

    const beat = () => {
      if (stopped) return;
      fetch("/api/sessions/heartbeat", {
        method: "POST",
        keepalive: true,
      }).catch(() => {});
    };

    // First tick + 60s interval
    beat();
    const id = setInterval(beat, 60_000);

    // Tick on tab focus
    const onVis = () => {
      if (!document.hidden) beat();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      stopped = true;
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return null;
}

export default HeartbeatClient;
