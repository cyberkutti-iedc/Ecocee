"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { RotateCcw, Volume2, VolumeX } from "lucide-react";

interface ChristmasCoutureStageProps {
  theme?: "red" | "purple";
  ctaLabel?: string;
  ctaHref?: string;
  className?: string;
}

const DURATION_MS = 10000;

/**
 * Synthesizes "Jingle Bells" with a warm bell chime + sleigh-bell jingle
 * using the Web Audio API with zero external audio files.
 */
function useJingleBells(playing: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    const ctx = ctxRef.current;

    const unlockAudio = () => {
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
    };

    unlockAudio();
    window.addEventListener("pointerdown", unlockAudio, { passive: true });
    window.addEventListener("keydown", unlockAudio, { passive: true });

    // Jingle Bells chorus melody in Hz (0 = sustain/rest)
    const C5 = 523.25;
    const D5 = 587.33;
    const E5 = 659.25;
    const F5 = 698.46;
    const G5 = 783.99;

    const melody: number[] = [
      E5, 0, E5, 0, E5, 0, 0, 0,
      E5, 0, E5, 0, E5, 0, 0, 0,
      E5, 0, G5, 0, C5, 0, D5, 0,
      E5, 0, 0, 0, 0, 0, 0, 0,
      F5, 0, F5, 0, F5, 0, F5, 0,
      F5, 0, E5, 0, E5, 0, E5, E5,
      E5, 0, D5, 0, D5, 0, E5, 0,
      D5, 0, 0, 0, G5, 0, 0, 0,
    ];

    let step = 0;
    const tick = () => {
      if (ctx.state === "suspended") return;
      const now = ctx.currentTime;
      const freq = melody[step % melody.length];

      // Play bell note
      if (freq > 0) {
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now);
        overtone.type = "sine";
        overtone.frequency.setValueAtTime(freq * 2, now);

        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

        const overGain = ctx.createGain();
        overGain.gain.setValueAtTime(0.05, now);
        overGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

        osc.connect(gain);
        overtone.connect(overGain);
        overGain.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        overtone.start(now);
        osc.stop(now + 0.35);
        overtone.stop(now + 0.18);
      }

      // Soft sleigh-bell jingle on every quarter beat
      if (step % 2 === 0) {
        const bufferSize = Math.floor(ctx.sampleRate * 0.06);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 7200;
        filter.Q.value = 3;
        const jingleGain = ctx.createGain();
        jingleGain.gain.setValueAtTime(0.06, now);
        jingleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        noise.connect(filter);
        filter.connect(jingleGain);
        jingleGain.connect(ctx.destination);
        noise.start(now);
      }

      step = (step + 1) % melody.length;
    };

    tick();
    timerRef.current = window.setInterval(tick, 185);

    return () => {
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
    };
  }, [playing]);
}

function getSceneIndex(ms: number): number {
  if (ms < 800) return 1; // 1. Rapid low-angle rise + ICON.
  if (ms < 1500) return 2; // 2. Close-up branch adjusting sunglasses
  if (ms < 2400) return 3; // 3. Confident full-body runway poses
  if (ms < 3200) return 4; // 4. Macro needles & chrome ornaments + FULL.
  if (ms < 4200) return 5; // 5. Dynamic 360 spin + opposing orbit
  if (ms < 5100) return 6; // 6. Fairy lights bottom-to-top + GLOW.
  if (ms < 6000) return 7; // 7. Stylish rhythmic dance
  if (ms < 6800) return 8; // 8. Paparazzi 3-angle rapid cuts
  if (ms < 7600) return 9; // 9. Chrome star descends onto treetop
  if (ms < 8300) return 10; // 10. Tree leans in & adjusts sunglasses
  if (ms < 9100) return 11; // 11. Signature fashion pose + CHRISTMAS COUTURE.
  return 12; // 12. Static hero shot + Santa + gift boxes + CTA
}

export function ChristmasCoutureStage({
  theme = "red",
  ctaLabel = "EXPLORE ECOCEE.",
  ctaHref = "/solutions",
  className = "",
}: ChristmasCoutureStageProps) {
  const prefersReduced = useReducedMotion();
  const [elapsedMs, setElapsedMs] = useState(prefersReduced ? DURATION_MS : 0);
  const [runId, setRunId] = useState(0);
  const [soundOn, setSoundOn] = useState(true);

  const isPurple = theme === "purple";
  const scene = prefersReduced ? 12 : getSceneIndex(elapsedMs);
  const finished = elapsedMs >= DURATION_MS;

  useJingleBells(soundOn && !prefersReduced);

  useEffect(() => {
    if (prefersReduced) {
      setElapsedMs(DURATION_MS);
      return;
    }

    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      const dt = now - start;
      if (dt >= DURATION_MS) {
        setElapsedMs(DURATION_MS);
        return;
      }
      setElapsedMs(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [runId, prefersReduced]);

  const handleReplay = () => {
    setElapsedMs(0);
    setRunId((n) => n + 1);
  };

  const beatPhase = (elapsedMs % 400) / 400;
  const beatBounce = finished ? 0 : Math.sin(beatPhase * Math.PI);

  const paparazziCut =
    scene === 8 ? Math.floor((elapsedMs - 6000) / 266) % 3 : 0;

  const glowProgress =
    scene < 6
      ? 0
      : scene === 6
      ? Math.min(1, (elapsedMs - 4200) / 850)
      : 1;

  const starSeated = scene >= 9;
  const starY =
    scene < 9
      ? -120
      : scene === 9
      ? -120 + Math.min(1, (elapsedMs - 6800) / 700) * 120
      : 0;

  let camScale = 1;
  let camX = 0;
  let camY = 0;
  let camRotate = 0;
  let treeSkew = 0;
  let treeRotateY = 0;
  let branchAdjust = 0;

  switch (scene) {
    case 1: {
      const p = elapsedMs / 800;
      camScale = 1.45 - p * 0.2;
      camY = 85 - p * 130;
      break;
    }
    case 2: {
      camScale = 1.88;
      camY = -66;
      camX = -6;
      branchAdjust = Math.sin(((elapsedMs - 800) / 700) * Math.PI);
      break;
    }
    case 3: {
      const p = (elapsedMs - 1500) / 900;
      camScale = 1.02;
      treeSkew = Math.sin(p * Math.PI * 2) * 5.5;
      break;
    }
    case 4: {
      camScale = 2.05;
      camX = 32;
      camY = 16;
      break;
    }
    case 5: {
      const p = (elapsedMs - 3200) / 1000;
      const eased =
        p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      treeRotateY = eased * 360;
      camRotate = Math.sin(p * Math.PI) * -4.5;
      camScale = 1.08 + Math.sin(p * Math.PI) * 0.12;
      break;
    }
    case 6: {
      camScale = 1.04;
      camY = 18 - glowProgress * 30;
      break;
    }
    case 7: {
      const p = (elapsedMs - 5100) / 900;
      treeSkew = Math.sin(p * Math.PI * 4) * 7;
      camY = beatBounce * -6;
      camScale = 1.05 + beatBounce * 0.03;
      break;
    }
    case 8: {
      if (paparazziCut === 0) {
        camScale = 1.35;
        camX = -32;
        camY = 20;
        camRotate = -5;
      } else if (paparazziCut === 1) {
        camScale = 1.48;
        camX = 36;
        camY = -40;
        camRotate = 6;
      } else {
        camScale = 1.7;
        camX = 0;
        camY = -52;
        camRotate = -2;
      }
      break;
    }
    case 9: {
      camScale = 1.32;
      camY = -82;
      break;
    }
    case 10: {
      const p = (elapsedMs - 7600) / 700;
      camScale = 1.62;
      camY = -50;
      treeSkew = -4 * Math.sin(p * Math.PI);
      branchAdjust = Math.sin(p * Math.PI);
      break;
    }
    case 11: {
      const p = (elapsedMs - 8300) / 800;
      camScale = 1.06;
      camX = Math.sin(p * Math.PI) * 16;
      treeSkew = 5.5;
      break;
    }
    case 12:
    default: {
      camScale = 1;
      camX = 0;
      camY = 0;
      camRotate = 0;
      treeSkew = 0;
      break;
    }
  }

  const paparazziFlash = scene === 8 && (elapsedMs - 6000) % 266 < 70;
  const ribbonColor = isPurple ? "#7B2FBE" : "#DC2626";
  const ctaTextColor = isPurple ? "text-[#3B1D8F]" : "text-[#7F1D1D]";
  const baseBg = isPurple ? "bg-[#23123A]" : "bg-[#991B1B]";
  const studioGrad = isPurple
    ? "bg-[radial-gradient(ellipse_75%_65%_at_50%_42%,#7B2FBE_0%,#3B1D8F_54%,#140A20_100%)]"
    : "bg-[radial-gradient(ellipse_75%_65%_at_50%_42%,#DC2626_0%,#991B1B_52%,#450A0A_100%)]";
  const floorGrad = isPurple
    ? "bg-gradient-to-b from-black/25 via-[#140A20]/85 to-[#0B0514]"
    : "bg-gradient-to-b from-black/25 via-[#450A0A]/80 to-[#2A0505]";

  return (
    <div
      className={`relative aspect-video min-h-[240px] w-full overflow-hidden select-none ${baseBg} ${className}`}
      aria-label="10-second luxury Christmas fashion commercial"
    >
      {/* Seamless Studio Cyclorama */}
      <div aria-hidden="true" className={`absolute inset-0 ${studioGrad}`} />
      <div aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-[26%] ${floorGrad}`} />
      <div
        aria-hidden="true"
        className="absolute bottom-[19%] left-1/2 h-16 w-[55%] -translate-x-1/2 rounded-full bg-white/10 blur-2xl"
      />

      {/* Camera Rig */}
      <div
        className="relative flex h-full w-full items-center justify-center transition-transform duration-75 ease-out"
        style={{
          perspective: "1100px",
          transform: `translate3d(${camX}px, ${camY}px, 0) scale(${camScale}) rotate(${camRotate}deg)`,
        }}
      >
        <div
          className={`relative flex items-end justify-center transition-transform duration-500 ${
            scene === 12 ? "sm:-translate-x-[17%]" : ""
          }`}
        >
          {/* Couture Santa beside the Tree (appears in runway & hero scenes) */}
          <div
            className={`relative z-20 -mr-4 mb-1 transition-all duration-500 sm:-mr-6 ${
              scene === 3 || scene === 7 || scene >= 11
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-4 pointer-events-none"
            }`}
            style={{
              transform: `translateY(${beatBounce * -4}px) rotate(${
                scene === 7 ? -treeSkew * 0.45 : 0
              }deg)`,
            }}
          >
            <svg
              viewBox="0 0 120 175"
              className="h-[clamp(95px,18vw,190px)] w-auto drop-shadow-[0_18px_22px_rgba(0,0,0,0.45)]"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id={`santaCoat-${theme}`} cx="35%" cy="30%" r="70%">
                  <stop offset="0%" stopColor={isPurple ? "#9B57DB" : "#EF4444"} />
                  <stop offset="60%" stopColor={isPurple ? "#5B21B6" : "#DC2626"} />
                  <stop offset="100%" stopColor={isPurple ? "#2E1065" : "#7F1D1D"} />
                </radialGradient>
                <radialGradient id={`santaFace-${theme}`} cx="40%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#FFEDD5" />
                  <stop offset="100%" stopColor="#FDBA74" />
                </radialGradient>
              </defs>
              {/* Boots */}
              <rect x="36" y="148" width="16" height="18" rx="6" fill="#09090B" />
              <rect x="66" y="148" width="16" height="18" rx="6" fill="#09090B" />
              {/* Coat */}
              <path
                d="M26 146 L40 82 Q60 76 80 82 L94 146 Z"
                fill={`url(#santaCoat-${theme})`}
              />
              {/* Fur trim */}
              <rect x="24" y="140" width="72" height="10" rx="5" fill="#F8FAFC" />
              {/* Belt + Chrome Buckle */}
              <rect x="31" y="114" width="58" height="9" fill="#09090B" />
              <rect x="52" y="112" width="16" height="13" rx="2" fill="#E2E8F0" />
              <rect x="56" y="115" width="8" height="7" rx="1" fill="#09090B" />
              {/* Waving arm */}
              <path
                d="M80 92 Q104 76 106 58"
                stroke={`url(#santaCoat-${theme})`}
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="106" cy="56" r="6" fill="#F8FAFC" />
              {/* Head + Beard */}
              <circle cx="60" cy="54" r="18" fill={`url(#santaFace-${theme})`} />
              <path
                d="M42 58 Q40 88 60 92 Q80 88 78 58 Q69 65 60 64 Q51 65 42 58 Z"
                fill="#F8FAFC"
              />
              {/* Matching Luxury Black Sunglasses on Santa */}
              <rect x="44" y="47" width="14" height="9" rx="3" fill="#020617" />
              <rect x="62" y="47" width="14" height="9" rx="3" fill="#020617" />
              <line x1="58" y1="50" x2="62" y2="50" stroke="#020617" strokeWidth="2.5" />
              {/* Hat */}
              <path
                d="M40 42 Q56 12 88 22 Q78 30 82 42 Z"
                fill={`url(#santaCoat-${theme})`}
              />
              <rect x="38" y="38" width="44" height="8" rx="4" fill="#F8FAFC" />
              <circle cx="90" cy="24" r="5.5" fill="#F8FAFC" />
            </svg>
          </div>

          {/* Silver Gift Boxes with Ribbons */}
          <div
            className={`relative z-20 -mr-3 mb-1 hidden items-end gap-2 transition-opacity duration-500 md:flex ${
              scene >= 11 || scene === 3 ? "opacity-100" : "opacity-0"
            }`}
          >
            <div className="relative h-12 w-12 rounded-[3px] bg-gradient-to-br from-[#F8FAFC] via-[#CBD5E1] to-[#64748B] shadow-[0_14px_24px_rgba(0,0,0,0.45)]">
              <div
                className="absolute inset-y-0 left-1/2 w-2.5 -translate-x-1/2"
                style={{ backgroundColor: ribbonColor }}
              />
              <div
                className="absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2"
                style={{ backgroundColor: ribbonColor }}
              />
            </div>
          </div>

          {/* Supermodel Dense Green Christmas Tree */}
          <div
            className="relative flex flex-col items-center"
            style={{
              transformOrigin: "bottom center",
              transform: `skewX(${treeSkew}deg) rotateY(${treeRotateY}deg)`,
              transformStyle: "preserve-3d",
            }}
          >
            {/* Descending Chrome Star Topper */}
            <div
              className="relative z-30 -mb-2.5 transition-opacity duration-200"
              style={{
                opacity: starSeated ? 1 : 0,
                transform: `translateY(${starY}px)`,
              }}
            >
              <svg
                viewBox="0 0 64 64"
                className="h-9 w-9 drop-shadow-[0_0_16px_rgba(255,255,255,0.7)] sm:h-12 sm:w-12"
              >
                <defs>
                  <linearGradient id={`chromeStar-${theme}`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="40%" stopColor="#CBD5E1" />
                    <stop offset="70%" stopColor="#475569" />
                    <stop offset="100%" stopColor="#F8FAFC" />
                  </linearGradient>
                </defs>
                <polygon
                  points="32,4 40,22 60,24 45,37 49,56 32,46 15,56 19,37 4,24 24,22"
                  fill={`url(#chromeStar-${theme})`}
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                />
              </svg>
            </div>

            <svg
              viewBox="0 0 260 340"
              className="h-[clamp(150px,28vw,335px)] w-auto drop-shadow-[0_24px_30px_rgba(0,0,0,0.5)]"
            >
              <defs>
                <linearGradient id={`couturePineDark-${theme}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#15803D" />
                  <stop offset="55%" stopColor="#065F46" />
                  <stop offset="100%" stopColor="#022C22" />
                </linearGradient>
                <linearGradient id={`couturePineMid-${theme}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#22C55E" />
                  <stop offset="50%" stopColor="#166534" />
                  <stop offset="100%" stopColor="#064E3B" />
                </linearGradient>
                <radialGradient id={`chromeBall-${theme}`} cx="32%" cy="28%" r="68%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="35%" stopColor="#E2E8F0" />
                  <stop offset="70%" stopColor="#64748B" />
                  <stop offset="100%" stopColor={isPurple ? "#3B1D8F" : "#7F1D1D"} />
                </radialGradient>
                <linearGradient id={`sunglassLens-${theme}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#334155" />
                  <stop offset="35%" stopColor="#020617" />
                  <stop offset="100%" stopColor="#0F172A" />
                </linearGradient>
              </defs>

              <rect x="114" y="294" width="32" height="36" rx="4" fill="#3F2312" />

              <path d="M130 165 L234 294 Q182 310 130 305 Q78 310 26 294 Z" fill={`url(#couturePineDark-${theme})`} />
              <path d="M130 125 L218 242 Q174 256 130 252 Q86 256 42 242 Z" fill={`url(#couturePineMid-${theme})`} />
              <path d="M130 85 L198 192 Q164 205 130 201 Q96 205 62 192 Z" fill={`url(#couturePineDark-${theme})`} />
              <path d="M130 48 L178 140 Q154 150 130 147 Q106 150 82 140 Z" fill={`url(#couturePineMid-${theme})`} />
              <path d="M130 16 L158 92 Q144 98 130 96 Q116 98 102 92 Z" fill={`url(#couturePineDark-${theme})`} />

              <path
                d="M174 166 Q204 162 214 148"
                stroke="#15803D"
                strokeWidth="10"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d={`M86 156 Q${54 + branchAdjust * 18} ${134 - branchAdjust * 38} ${
                  64 + branchAdjust * 26
                } ${112 - branchAdjust * 38}`}
                stroke="#166534"
                strokeWidth="10"
                strokeLinecap="round"
                fill="none"
              />

              {[
                { cx: 112, cy: 132, r: 9 },
                { cx: 152, cy: 140, r: 10 },
                { cx: 88, cy: 184, r: 11 },
                { cx: 134, cy: 192, r: 12 },
                { cx: 174, cy: 188, r: 10 },
                { cx: 70, cy: 238, r: 12 },
                { cx: 116, cy: 244, r: 13 },
                { cx: 162, cy: 238, r: 12 },
                { cx: 198, cy: 246, r: 11 },
                { cx: 56, cy: 282, r: 12 },
                { cx: 102, cy: 288, r: 12 },
                { cx: 154, cy: 286, r: 13 },
                { cx: 204, cy: 282, r: 12 },
              ].map((orb, i) => (
                <g key={i} transform={`translate(${treeSkew * 0.6}, 0)`}>
                  <circle cx={orb.cx} cy={orb.cy} r={orb.r} fill={`url(#chromeBall-${theme})`} />
                  <ellipse
                    cx={orb.cx - orb.r * 0.32}
                    cy={orb.cy - orb.r * 0.32}
                    rx={orb.r * 0.28}
                    ry={orb.r * 0.16}
                    fill="#FFFFFF"
                    opacity="0.9"
                  />
                </g>
              ))}

              {[
                { x: 64, y: 274, threshold: 0.08 },
                { x: 130, y: 270, threshold: 0.15 },
                { x: 192, y: 272, threshold: 0.22 },
                { x: 84, y: 222, threshold: 0.34 },
                { x: 144, y: 220, threshold: 0.42 },
                { x: 182, y: 226, threshold: 0.5 },
                { x: 96, y: 170, threshold: 0.62 },
                { x: 158, y: 172, threshold: 0.7 },
                { x: 114, y: 116, threshold: 0.82 },
                { x: 148, y: 118, threshold: 0.9 },
                { x: 130, y: 46, threshold: 0.97 },
              ].map((bulb, idx) => {
                const lit = glowProgress >= bulb.threshold;
                return (
                  <g key={idx} opacity={lit ? 1 : 0.15}>
                    {lit && (
                      <circle cx={bulb.x} cy={bulb.y} r="9" fill="#FEF08A" opacity="0.35" />
                    )}
                    <circle cx={bulb.x} cy={bulb.y} r="3.2" fill="#FFFBEB" />
                  </g>
                );
              })}

              <g transform={`translate(${branchAdjust * 2}, ${-branchAdjust * 3})`}>
                <path
                  d="M78 68 Q78 58 92 58 L120 58 Q125 58 125 66 L122 86 Q120 96 100 96 Q80 96 78 82 Z"
                  fill={`url(#sunglassLens-${theme})`}
                  stroke="#020617"
                  strokeWidth="3.5"
                />
                <path
                  d="M135 66 Q135 58 140 58 L168 58 Q182 58 182 68 L182 82 Q180 96 160 96 Q140 96 138 86 Z"
                  fill={`url(#sunglassLens-${theme})`}
                  stroke="#020617"
                  strokeWidth="3.5"
                />
                <path d="M123 64 Q130 61 137 64" stroke="#020617" strokeWidth="4" fill="none" />
                <path d="M86 64 L112 64" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.45" strokeLinecap="round" />
                <path d="M144 64 L170 64" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.45" strokeLinecap="round" />
              </g>
            </svg>
          </div>

          {/* Right Silver Gift Box */}
          <div
            className={`relative z-20 -ml-3 mb-1 hidden items-end transition-opacity duration-500 sm:flex ${
              scene >= 11 || scene === 3 ? "opacity-100" : "opacity-0"
            }`}
          >
            <div className="relative h-14 w-14 rounded-[3px] bg-gradient-to-br from-[#F1F5F9] via-[#CBD5E1] to-[#475569] shadow-[0_14px_24px_rgba(0,0,0,0.45)]">
              <div
                className="absolute inset-y-0 left-1/2 w-3 -translate-x-1/2"
                style={{ backgroundColor: ribbonColor }}
              />
              <div
                className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2"
                style={{ backgroundColor: ribbonColor }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Paparazzi Studio Camera Flashes */}
      {paparazziFlash && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 bg-white/75" />
      )}

      {/* Editorial Marketing Typography (Kode vs Ecocee) */}
      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4 sm:px-10">
        {scene === 1 && (
          <motion.p
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center text-[clamp(2.5rem,10vw,8rem)] font-black tracking-[-0.05em] text-white drop-shadow-[0_12px_28px_rgba(0,0,0,0.45)]"
          >
            {isPurple ? "WRITE." : "BUILD."}
          </motion.p>
        )}

        {scene === 4 && (
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center text-[clamp(2.5rem,10vw,8rem)] font-black tracking-[-0.05em] text-white drop-shadow-[0_12px_28px_rgba(0,0,0,0.45)]"
          >
            {isPurple ? "COMPILE." : "SCALE."}
          </motion.p>
        )}

        {scene === 6 && (
          <motion.p
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center text-[clamp(2.5rem,10vw,8rem)] font-black tracking-[-0.05em] text-[#FFFBEB] drop-shadow-[0_0_32px_rgba(254,240,138,0.65)]"
          >
            SHIP.
          </motion.p>
        )}

        {scene === 11 && (
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center text-[clamp(1.75rem,6.5vw,5.5rem)] font-black uppercase leading-[0.95] tracking-[-0.04em] text-white drop-shadow-[0_12px_28px_rgba(0,0,0,0.5)]"
          >
            {isPurple ? (
              <>
                ONE NATIVE
                <br />
                BINARY.
              </>
            ) : (
              <>
                ENGINEERED
                <br />
                REALITY.
              </>
            )}
          </motion.p>
        )}

        {scene === 12 && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45 }}
            className="pointer-events-auto flex w-full flex-col items-center text-center sm:items-end sm:text-right"
          >
            <div className="max-w-[440px]">
              <h2 className="text-[clamp(1.1rem,3.6vw,3.1rem)] font-black uppercase leading-[0.98] tracking-[-0.035em] text-white drop-shadow-[0_10px_24px_rgba(0,0,0,0.65)]">
                {isPurple ? (
                  <>
                    BUILD FAST.
                    <br />
                    SHIP NATIVE.
                  </>
                ) : (
                  <>
                    AI, SOFTWARE
                    <br />
                    &amp; EDGE SYSTEMS.
                  </>
                )}
              </h2>
              <div className="mt-3 flex justify-center sm:mt-5 sm:justify-end">
                <Link
                  href={ctaHref}
                  className={`inline-flex items-center rounded-[2px] bg-white px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.16em] shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98] sm:px-6 sm:py-3 sm:text-sm ${ctaTextColor}`}
                >
                  {ctaLabel}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Minimal Transport Controls */}
      <div className="absolute bottom-2.5 right-2.5 z-30 flex items-center gap-1.5 sm:bottom-3 sm:right-3 sm:gap-2">
        <button
          type="button"
          onClick={() => setSoundOn((v) => !v)}
          aria-label={soundOn ? "Mute Jingle Bells audio" : "Play Jingle Bells audio"}
          className="inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-black/75 sm:px-3 sm:py-1.5 sm:text-[11px]"
        >
          {soundOn ? <Volume2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> : <VolumeX className="h-3 w-3 sm:h-3.5 sm:w-3.5" />}
          <span>Jingle Bells</span>
        </button>

        {finished && (
          <button
            type="button"
            onClick={handleReplay}
            aria-label="Replay 10-second Christmas commercial"
            className={`inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold shadow transition-transform hover:scale-105 sm:px-3 sm:py-1.5 sm:text-[11px] ${ctaTextColor}`}
          >
            <RotateCcw className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            <span>Replay</span>
          </button>
        )}
      </div>
    </div>
  );
}
