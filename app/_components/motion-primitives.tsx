"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { Check, Copy } from "lucide-react";

export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 460,
  damping: 32,
  mass: 0.8,
};

export const SPRING_PRESS = {
  type: "spring" as const,
  stiffness: 520,
  damping: 28,
};

/**
 * 1 & 5. Button press + Magnetic pull toward the cursor.
 */
export function MagneticWrap({
  children,
  className = "",
  strength = 4,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 360, damping: 24, mass: 0.5 });
  const y = useSpring(rawY, { stiffness: 360, damping: 24, mass: 0.5 });

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    rawX.set(dx * strength);
    rawY.set(dy * strength);
  };

  const onMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={prefersReduced ? undefined : { x, y }}
      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
      transition={SPRING_PRESS}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * 3. Number counter — counts smoothly up to the target value when visible or updated.
 */
export function NumberCounter({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  className = "",
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(prefersReduced ? value : 0);
  const currentRef = useRef(prefersReduced ? value : 0);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      currentRef.current = value;
      return;
    }
    if (!inView) return;
    const controls = animate(currentRef.current, value, {
      duration: 0.75,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        currentRef.current = latest;
        setDisplay(latest);
      },
    });
    return () => controls.stop();
  }, [value, inView, prefersReduced]);

  const formatted =
    decimals > 0 ? display.toFixed(decimals) : Math.round(display).toString();

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * 6. Mouse spotlight — lights up the exact spot under the cursor.
 */
export function SpotlightCell({
  children,
  className = "",
  spotlightColor = "rgba(123, 47, 190, 0.08)",
}: {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [pos, setPos] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
      className={`relative overflow-hidden ${className}`}
    >
      {!prefersReduced && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: pos.active ? 1 : 0,
            background: `radial-gradient(220px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 75%)`,
          }}
        />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}

/**
 * SSR-safe AnimatePresence wrapper (prevents framer-motion v12 Math.random() during Next.js 16 prerender).
 */
export function ClientPresence({
  children,
  initial = false,
}: {
  children: React.ReactNode;
  initial?: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <>{children}</>;
  return <AnimatePresence initial={initial}>{children}</AnimatePresence>;
}

/**
 * 7. Icon morphing — smoothly transitions one icon into the next.
 */
export function MorphIcon({
  iconKey,
  children,
  className = "",
}: {
  iconKey: string;
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <span className={`inline-flex items-center justify-center ${className}`}>
        {children}
      </span>
    );
  }

  return (
    <AnimatePresence initial={false}>
      <motion.span
        key={iconKey}
        initial={prefersReduced ? false : { opacity: 0, scale: 0.65, rotate: -25 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        exit={prefersReduced ? undefined : { opacity: 0, scale: 0.65, rotate: 25 }}
        transition={SPRING_SNAPPY}
        className={`inline-flex items-center justify-center ${className}`}
      >
        {children}
      </motion.span>
    </AnimatePresence>
  );
}

/**
 * 1, 7 & 8. Button press + Morphing icon + Expanding label on hover/focus/copied.
 */
export function ExpandingCopyButton({
  copied,
  onClick,
  ariaLabel = "Copy to clipboard",
  className = "",
}: {
  copied: boolean;
  onClick: () => void;
  ariaLabel?: string;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  const showLabel = hovered || copied;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      whileTap={prefersReduced ? undefined : { scale: 0.94 }}
      transition={SPRING_PRESS}
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-1.5 overflow-hidden rounded-[3px] px-2 py-1 text-xs font-medium transition-colors ${className}`}
    >
      <MorphIcon iconKey={copied ? "check" : "copy"}>
        {copied ? (
          <Check className="h-3.5 w-3.5 text-[#7FE0C4] dark:text-[#7EE787]" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
      </MorphIcon>
      {mounted && (
        <AnimatePresence initial={false}>
          {showLabel && (
            <motion.span
              key={copied ? "copied" : "copy"}
              initial={prefersReduced ? false : { width: 0, opacity: 0 }}
              animate={{ width: "auto", opacity: 1 }}
              exit={prefersReduced ? undefined : { width: 0, opacity: 0 }}
              transition={SPRING_SNAPPY}
              className="overflow-hidden whitespace-nowrap"
            >
              {copied ? "Copied" : "Copy"}
            </motion.span>
          )}
        </AnimatePresence>
      )}
    </motion.button>
  );
}
