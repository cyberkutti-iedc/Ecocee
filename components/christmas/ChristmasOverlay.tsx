"use client";

import React, { useEffect, useState } from "react";
import Snowfall from "react-snowfall";
import { useReducedMotion } from "framer-motion";
import { Snowflake } from "lucide-react";

export function ChristmasOverlay() {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (prefersReduced) {
      setEnabled(false);
    }
  }, [prefersReduced]);

  if (!mounted) return null;

  return (
    <>
      {enabled && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
        >
          <Snowfall
            snowflakeCount={28}
            color="#93C5FD"
            radius={[1.0, 2.6]}
            speed={[0.35, 1.05]}
            wind={[-0.25, 0.4]}
            style={{
              position: "fixed",
              width: "100vw",
              height: "100vh",
              opacity: 0.55,
            }}
          />
        </div>
      )}

      <button
        type="button"
        onClick={() => setEnabled((v) => !v)}
        aria-pressed={enabled}
        aria-label={enabled ? "Pause snowfall" : "Resume snowfall"}
        className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-1.5 rounded-[4px] border border-[#1E0A33]/15 bg-white/95 px-2.5 py-1.5 text-[11px] font-medium text-[#1E0A33] shadow-sm transition-colors hover:border-[#1E0A33]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A33] dark:border-white/15 dark:bg-[#140A20]/95 dark:text-[#F4ECFC]"
      >
        <Snowflake className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
        <span>{enabled ? "Snow: On" : "Snow: Off"}</span>
      </button>
    </>
  );
}
