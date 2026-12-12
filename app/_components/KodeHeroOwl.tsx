"use client";

import React, { useEffect, useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { KODE_MOTION } from "../../lib/kode-motion";

/**
 * Interactive Kode Owl in the violet/purple palette.
 * Pupils smoothly track the pointer across the viewport; disabled under reduced-motion.
 */
export function KodeHeroOwl({ className = "" }: { className?: string }) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const reduced = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const px = useSpring(rawX, KODE_MOTION.spring.pupil);
  const py = useSpring(rawY, KODE_MOTION.spring.pupil);

  useEffect(() => {
    if (reduced) {
      rawX.set(0);
      rawY.set(0);
      return;
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const angle = Math.atan2(dy, dx);
      const dist = Math.min(4.8, Math.hypot(dx, dy) / 55);
      rawX.set(Math.cos(angle) * dist);
      rawY.set(Math.sin(angle) * dist);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [reduced, rawX, rawY]);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 128 128"
      fill="none"
      role="img"
      aria-label="Kode owl mascot"
      className={className}
    >
      <rect width="128" height="128" rx="28" fill="var(--kode-ink)" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M32 28L48 38C53 35.6 58 34.4 61.6 34L64 26L67 34C70.4 34.4 75 35.6 80 38L96 28C100 40 101 52 99.6 64C98 86 84 104 64 104C44 104 30 86 28.4 64C27 52 28 40 32 28ZM49 43C41.2 43 35 49.2 35 57C35 64.8 41.2 71 49 71C56.8 71 63 64.8 63 57C63 49.2 56.8 43 49 43ZM79 43C71.2 43 65 49.2 65 57C65 64.8 71.2 71 79 71C86.8 71 93 64.8 93 57C93 49.2 86.8 43 79 43ZM58.4 63.6L64 75L69.6 63.6H58.4Z"
        fill="var(--kode-violet)"
      />
      <circle cx="49" cy="57" r="11" fill="#F8F6FF" />
      <circle cx="79" cy="57" r="11" fill="#F8F6FF" />
      <motion.g style={reduced ? undefined : { x: px, y: py }}>
        <circle cx="49" cy="57" r="5.5" fill="var(--kode-ink)" />
        <circle cx="79" cy="57" r="5.5" fill="var(--kode-ink)" />
        <circle cx="51" cy="55" r="2" fill="var(--kode-magenta)" />
        <circle cx="81" cy="55" r="2" fill="var(--kode-magenta)" />
      </motion.g>
    </svg>
  );
}
