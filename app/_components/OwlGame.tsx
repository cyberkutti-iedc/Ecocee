"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Figtree, JetBrains_Mono } from "next/font/google";
import { motion, useReducedMotion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { NumberCounter, SPRING_PRESS, SPRING_SNAPPY } from "./motion-primitives";

const sans = Figtree({ subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap" });

type GameTab = "runner" | "match";
type GameStatus = "idle" | "playing" | "gameover";

interface MatchPrompt {
  prompt: string;
  snippet: string;
  options: string[];
  answerIndex: number;
}

const MATCH_PROMPTS: MatchPrompt[] = [
  {
    prompt: "Declare an empty integer list in Kode:",
    snippet: "___ = []",
    options: ["xs: [int]", "xs: list<int>", "var xs = []"],
    answerIndex: 0,
  },
  {
    prompt: "Convert an int variable to float explicitly:",
    snippet: "ratio = ___ / 2.0",
    options: ["float(whole)", "whole as float", "(float) whole"],
    answerIndex: 0,
  },
  {
    prompt: "Single-expression function syntax:",
    snippet: "fn double(n: int) -> int ___ n * 2",
    options: ["=>", "->", "::"],
    answerIndex: 0,
  },
  {
    prompt: "Supply a fallback when an optional is none:",
    snippet: "port = maybe_port ___ 8080",
    options: ["??", "?.", "||"],
    answerIndex: 0,
  },
  {
    prompt: "Type-check a file without emitting a binary:",
    snippet: "$ ___ main.kode",
    options: ["kode check", "kode lint", "kode dry"],
    answerIndex: 0,
  },
  {
    prompt: "Emit machine-readable diagnostics for agents:",
    snippet: "$ kode check app.kode ___",
    options: ["--format=json", "--machine", "--ast"],
    answerIndex: 0,
  },
  {
    prompt: "Verify compiler, linker, and runtime ABI 0006:",
    snippet: "$ ___",
    options: ["kode doctor", "kode env", "kode status"],
    answerIndex: 0,
  },
  {
    prompt: "Construct a User class with named arguments:",
    snippet: "u = ___",
    options: ['User(name: "Asha")', 'new User("Asha")', 'User{"Asha"}'],
    answerIndex: 0,
  },
];

interface Obstacle {
  x: number;
  width: number;
  height: number;
  label: string;
  passed: boolean;
}

interface Token {
  x: number;
  y: number;
  collected: boolean;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

const OBSTACLE_LABELS = ["GC Pause", "Null Ptr", "1.2GB Pod", "Segfault", "JIT Warmup"];
const GAME_W = 820;
const GAME_H = 260;
const GROUND_Y = 216;
const OWL_X = 96;
const OWL_R = 19;

export function OwlGame() {
  const prefersReduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [activeTab, setActiveTab] = useState<GameTab>("runner");
  const [status, setStatus] = useState<GameStatus>("idle");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);

  // Kode Direct Match state
  const [matchStatus, setMatchStatus] = useState<GameStatus>("idle");
  const [matchIdx, setMatchIdx] = useState(0);
  const [matchScore, setMatchScore] = useState(0);
  const [matchStreak, setMatchStreak] = useState(0);
  const [matchBest, setMatchBest] = useState(0);
  const [matchTime, setMatchTime] = useState(30);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);

  const stateRef = useRef({
    status: "idle" as GameStatus,
    owlY: GROUND_Y - OWL_R,
    owlVy: 0,
    wingPhase: 0,
    speed: 4.2,
    score: 0,
    frame: 0,
    obstacles: [] as Obstacle[],
    tokens: [] as Token[],
    sparks: [] as Spark[],
    nextSpawn: 70,
  });

  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem("kode-owl-best") || "0");
      if (!Number.isNaN(saved) && saved > 0) setBest(saved);
      const savedMatch = Number(window.localStorage.getItem("kode-match-best") || "0");
      if (!Number.isNaN(savedMatch) && savedMatch > 0) setMatchBest(savedMatch);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (matchStatus !== "playing") return;
    const id = window.setInterval(() => {
      setMatchTime((t) => {
        if (t <= 1) {
          setMatchStatus("gameover");
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [matchStatus]);

  const startMatch = () => {
    setMatchScore(0);
    setMatchStreak(0);
    setMatchTime(30);
    setMatchIdx(0);
    setFeedback(null);
    setMatchStatus("playing");
  };

  const answerMatch = (choiceIdx: number) => {
    if (matchStatus !== "playing") return;
    const current = MATCH_PROMPTS[matchIdx % MATCH_PROMPTS.length];
    const isCorrect = choiceIdx === current.answerIndex;
    setFeedback(isCorrect ? "correct" : "wrong");

    if (isCorrect) {
      const nextStreak = matchStreak + 1;
      const nextScore = matchScore + 10 + (nextStreak > 1 ? 5 : 0);
      setMatchStreak(nextStreak);
      setMatchScore(nextScore);
      setMatchBest((prev) => {
        const updated = Math.max(prev, nextScore);
        try {
          window.localStorage.setItem("kode-match-best", String(updated));
        } catch {
          // Ignore storage errors
        }
        return updated;
      });
    } else {
      setMatchStreak(0);
    }

    window.setTimeout(() => {
      setFeedback(null);
      setMatchIdx((prev) => (prev + 1) % MATCH_PROMPTS.length);
    }, 280);
  };

  const resetAndStart = useCallback(() => {
    const s = stateRef.current;
    s.status = "playing";
    s.owlY = GROUND_Y - OWL_R;
    s.owlVy = -8.6;
    s.speed = 4.4;
    s.score = 0;
    s.frame = 0;
    s.obstacles = [];
    s.tokens = [];
    s.sparks = [];
    s.nextSpawn = 65;
    setScore(0);
    setStatus("playing");
  }, []);

  const jump = useCallback(() => {
    const s = stateRef.current;
    if (s.status === "idle" || s.status === "gameover") {
      resetAndStart();
      return;
    }
    // Allow snappy hop from ground or mid-air flutter
    if (s.owlY >= GROUND_Y - OWL_R - 4) {
      s.owlVy = -9.4;
    } else if (s.owlVy > -2.5) {
      s.owlVy = -7.2;
    }
  }, [resetAndStart]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = GAME_W * dpr;
    canvas.height = GAME_H * dpr;
    ctx.scale(dpr, dpr);

    let rafId = 0;

    const drawOwl = (x: number, y: number, vy: number, wing: number, dead: boolean) => {
      ctx.save();
      ctx.translate(x, y);
      const tilt = Math.max(-0.22, Math.min(0.28, vy * 0.03));
      ctx.rotate(tilt);

      // Wings (flap when airborne)
      const flap = Math.sin(wing) * 3;
      ctx.fillStyle = "#23123A";
      ctx.beginPath();
      ctx.ellipse(-15, 2 + flap, 6, 10, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(15, 2 - flap, 6, 10, 0.35, 0, Math.PI * 2);
      ctx.fill();

      // Plump violet body
      const grad = ctx.createLinearGradient(0, -18, 0, 18);
      grad.addColorStop(0, "#9B57DB");
      grad.addColorStop(0.6, "#7B2FBE");
      grad.addColorStop(1, "#23123A");
      ctx.fillStyle = grad;
      ctx.strokeStyle = "#C58BF2";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 1, OWL_R - 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Ear tufts
      ctx.fillStyle = "#9B57DB";
      ctx.beginPath();
      ctx.moveTo(-13, -11);
      ctx.lineTo(-16, -21);
      ctx.lineTo(-6, -15);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(13, -11);
      ctx.lineTo(16, -21);
      ctx.lineTo(6, -15);
      ctx.closePath();
      ctx.fill();

      // Pale lavender eye discs
      ctx.fillStyle = "#F4ECFC";
      ctx.beginPath();
      ctx.arc(-6.5, -3, 6.6, 0, Math.PI * 2);
      ctx.arc(6.5, -3, 6.6, 0, Math.PI * 2);
      ctx.fill();

      // Pupils (or X on gameover)
      if (dead) {
        ctx.strokeStyle = "#140A20";
        ctx.lineWidth = 1.8;
        [-6.5, 6.5].forEach((ex) => {
          ctx.beginPath();
          ctx.moveTo(ex - 2.5, -5.5);
          ctx.lineTo(ex + 2.5, -0.5);
          ctx.moveTo(ex + 2.5, -5.5);
          ctx.lineTo(ex - 2.5, -0.5);
          ctx.stroke();
        });
      } else {
        ctx.fillStyle = "#D97706";
        ctx.beginPath();
        ctx.arc(-6.5, -3, 3.6, 0, Math.PI * 2);
        ctx.arc(6.5, -3, 3.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#140A20";
        ctx.beginPath();
        ctx.arc(-6.5, -3, 2.4, 0, Math.PI * 2);
        ctx.arc(6.5, -3, 2.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#F4ECFC";
        ctx.beginPath();
        ctx.arc(-5.4, -4.1, 0.9, 0, Math.PI * 2);
        ctx.arc(7.6, -4.1, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Gold beak
      ctx.fillStyle = "#F5A623";
      ctx.beginPath();
      ctx.moveTo(-3, 0);
      ctx.lineTo(3, 0);
      ctx.lineTo(0, 5.5);
      ctx.closePath();
      ctx.fill();

      // Gold feet
      ctx.fillStyle = "#F5A623";
      ctx.fillRect(-9, 16, 6, 3.5);
      ctx.fillRect(3, 16, 6, 3.5);

      ctx.restore();
    };

    const tick = () => {
      const s = stateRef.current;

      // Clear background
      ctx.fillStyle = "#140A20";
      ctx.fillRect(0, 0, GAME_W, GAME_H);

      // Subtle background grid lines
      ctx.strokeStyle = "rgba(197, 139, 242, 0.06)";
      ctx.lineWidth = 1;
      for (let gx = (s.frame * -1.2) % 48; gx < GAME_W; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, GROUND_Y);
        ctx.stroke();
      }

      // Ground baseline
      ctx.strokeStyle = "rgba(197, 139, 242, 0.25)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y);
      ctx.lineTo(GAME_W, GROUND_Y);
      ctx.stroke();

      if (s.status === "playing") {
        s.frame += 1;
        s.wingPhase += 0.28;

        // Gravity & ground clamp
        s.owlVy += 0.48;
        s.owlY += s.owlVy;
        if (s.owlY >= GROUND_Y - OWL_R) {
          s.owlY = GROUND_Y - OWL_R;
          s.owlVy = 0;
        }
        if (s.owlY < OWL_R + 6) {
          s.owlY = OWL_R + 6;
          s.owlVy = 0;
        }

        // Spawn obstacles + occasional gold .kode token
        s.nextSpawn -= 1;
        if (s.nextSpawn <= 0) {
          const h = 34 + Math.floor(Math.random() * 44);
          const w = 68 + Math.floor(Math.random() * 24);
          const label = OBSTACLE_LABELS[Math.floor(Math.random() * OBSTACLE_LABELS.length)];
          s.obstacles.push({ x: GAME_W + 20, width: w, height: h, label, passed: false });

          if (Math.random() > 0.35) {
            s.tokens.push({
              x: GAME_W + 20 + w / 2,
              y: GROUND_Y - h - 38 - Math.random() * 28,
              collected: false,
            });
          }

          s.nextSpawn = Math.max(58, 102 - Math.floor(s.score * 0.45)) + Math.floor(Math.random() * 28);
        }

        // Update obstacles & collision
        for (let idx = s.obstacles.length - 1; idx >= 0; idx--) {
          const ob = s.obstacles[idx];
          ob.x -= s.speed;

          // Score when cleared
          if (!ob.passed && ob.x + ob.width < OWL_X - OWL_R) {
            ob.passed = true;
            s.score += 1;
            s.speed = Math.min(8.2, 4.4 + s.score * 0.08);
            setScore(s.score);
          }

          // AABB vs Owl circle (forgiving hitbox)
          const obTop = GROUND_Y - ob.height;
          const closestX = Math.max(ob.x, Math.min(OWL_X, ob.x + ob.width));
          const closestY = Math.max(obTop, Math.min(s.owlY, GROUND_Y));
          const dx = OWL_X - closestX;
          const dy = s.owlY - closestY;
          if (dx * dx + dy * dy < (OWL_R - 5) * (OWL_R - 5)) {
            s.status = "gameover";
            setStatus("gameover");
            setBest((prev) => {
              const nextBest = Math.max(prev, s.score);
              try {
                window.localStorage.setItem("kode-owl-best", String(nextBest));
              } catch {
                // Ignore storage errors
              }
              return nextBest;
            });
          }

          if (ob.x + ob.width < -20) {
            s.obstacles.splice(idx, 1);
          }
        }

        // Update tokens
        for (let idx = s.tokens.length - 1; idx >= 0; idx--) {
          const tok = s.tokens[idx];
          tok.x -= s.speed;
          if (!tok.collected) {
            const dist = Math.hypot(tok.x - OWL_X, tok.y - s.owlY);
            if (dist < OWL_R + 11) {
              tok.collected = true;
              s.score += 3;
              setScore(s.score);
              for (let k = 0; k < 7; k++) {
                s.sparks.push({
                  x: tok.x,
                  y: tok.y,
                  vx: (Math.random() - 0.5) * 4.5,
                  vy: (Math.random() - 0.5) * 4.5,
                  life: 18,
                });
              }
            }
          }
          if (tok.x < -20 || tok.collected) {
            if (tok.collected || tok.x < -20) s.tokens.splice(idx, 1);
          }
        }
      } else if (s.status === "idle") {
        s.frame += 1;
        s.wingPhase += 0.1;
        s.owlY = GROUND_Y - OWL_R - Math.abs(Math.sin(s.frame * 0.05)) * 8;
      }

      // Draw tokens
      for (const tok of s.tokens) {
        if (tok.collected) continue;
        ctx.fillStyle = "#F5A623";
        ctx.beginPath();
        ctx.arc(tok.x, tok.y, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#140A20";
        ctx.font = "bold 9px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("K", tok.x, tok.y + 0.5);
      }

      // Draw obstacles
      for (const ob of s.obstacles) {
        const top = GROUND_Y - ob.height;
        ctx.fillStyle = "#23123A";
        ctx.strokeStyle = "#7B2FBE";
        ctx.lineWidth = 1.4;
        ctx.fillRect(ob.x, top, ob.width, ob.height);
        ctx.strokeRect(ob.x, top, ob.width, ob.height);

        ctx.fillStyle = "#C58BF2";
        ctx.font = "600 10.5px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(ob.label, ob.x + ob.width / 2, top + ob.height / 2);
      }

      // Draw sparks
      for (let i = s.sparks.length - 1; i >= 0; i--) {
        const sp = s.sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= 1;
        ctx.fillStyle = `rgba(245, 166, 35, ${sp.life / 18})`;
        ctx.fillRect(sp.x, sp.y, 3, 3);
        if (sp.life <= 0) s.sparks.splice(i, 1);
      }

      // Draw Owl
      drawOwl(OWL_X, s.owlY, s.owlVy, s.wingPhase, s.status === "gameover");

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.code === "Space" || e.code === "ArrowUp") {
      e.preventDefault();
      jump();
    }
  };

  return (
    <section
      id="owl-game"
      aria-labelledby="owl-game-title"
      className={`${sans.className} border-t border-[#1E0A33]/10 bg-[#F9F6FC] py-16 dark:border-[#F4ECFC]/10 dark:bg-[#190A2B] sm:py-20`}
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex rounded-[4px] border border-[#1E0A33]/15 bg-white p-1 dark:border-[#F4ECFC]/15 dark:bg-[#140A20]">
              {(
                [
                  { id: "runner", label: "Owl Runner" },
                  { id: "match", label: "Kode Direct Match" },
                ] as { id: GameTab; label: string }[]
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <motion.button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                    transition={SPRING_PRESS}
                    className={`relative rounded-[3px] px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "text-white dark:text-[#140A20]"
                        : "text-[#5B4378] hover:text-[#1E0A33] dark:text-[#BBA6D4] dark:hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="kode-game-tab"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-[3px] bg-[#7B2FBE] dark:bg-[#F5A623]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </motion.button>
                );
              })}
            </div>

            <h2
              id="owl-game-title"
              className="text-[clamp(1.6rem,3vw,2.2rem)] font-medium leading-[1.15] tracking-[-0.03em]"
            >
              {activeTab === "runner"
                ? "Dodge the runtime overhead."
                : "Match the right Kode syntax."}
            </h2>
            <p className="mt-2 text-sm text-[#5B4378] dark:text-[#BBA6D4]">
              {activeTab === "runner" ? (
                <>
                  Click, tap, or press{" "}
                  <kbd className={`${mono.className} rounded-[3px] border border-[#1E0A33]/20 bg-white px-1.5 py-0.5 text-xs dark:border-white/20 dark:bg-[#140A20]`}>
                    Space
                  </kbd>{" "}
                  to hop over GC pauses and collect{" "}
                  <span className="font-medium text-[#7B2FBE] dark:text-[#F5A623]">K</span> tokens.
                </>
              ) : (
                "30-second syntax sprint: pick the valid Kode expression or CLI command."
              )}
            </p>
          </div>

          <div className={`${mono.className} flex items-center gap-6 text-sm`}>
            {activeTab === "runner" ? (
              <>
                <div>
                  <span className="text-xs text-[#5B4378] dark:text-[#BBA6D4]">SCORE </span>
                  <strong className="text-lg text-[#1E0A33] dark:text-white">
                    <NumberCounter value={score} />
                  </strong>
                </div>
                <div>
                  <span className="text-xs text-[#5B4378] dark:text-[#BBA6D4]">BEST </span>
                  <strong className="text-lg text-[#7B2FBE] dark:text-[#F5A623]">
                    <NumberCounter value={best} />
                  </strong>
                </div>
              </>
            ) : (
              <>
                <div>
                  <span className="text-xs text-[#5B4378] dark:text-[#BBA6D4]">TIME </span>
                  <strong className="text-lg text-[#1E0A33] dark:text-white">
                    <NumberCounter value={matchTime} suffix="s" />
                  </strong>
                </div>
                <div>
                  <span className="text-xs text-[#5B4378] dark:text-[#BBA6D4]">SCORE </span>
                  <strong className="text-lg text-[#1E0A33] dark:text-white">
                    <NumberCounter value={matchScore} />
                  </strong>
                </div>
                <div>
                  <span className="text-xs text-[#5B4378] dark:text-[#BBA6D4]">BEST </span>
                  <strong className="text-lg text-[#7B2FBE] dark:text-[#F5A623]">
                    <NumberCounter value={matchBest} />
                  </strong>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Game 1: Owl Runner Canvas */}
        <div
          tabIndex={0}
          role="application"
          aria-label="Kode Owl mini-game. Press Space or click to jump."
          onKeyDown={handleKeyDown}
          onPointerDown={jump}
          className={`relative mt-6 cursor-pointer select-none overflow-hidden rounded-[4px] border border-[#1E0A33]/15 bg-[#140A20] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7B2FBE] dark:border-[#F4ECFC]/15 ${
            activeTab === "runner" ? "block" : "hidden"
          }`}
        >
          <canvas
            ref={canvasRef}
            className="block h-[220px] w-full sm:h-[260px]"
            style={{ touchAction: "manipulation" }}
          />

          {status !== "playing" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#140A20]/65 px-4 text-center text-[#F4ECFC]">
              <p className={`${mono.className} text-xs uppercase tracking-wider text-[#F5A623]`}>
                {status === "gameover" ? `Run ended · Score ${score}` : "Kode Owl Runner"}
              </p>
              <p className="mt-1.5 text-lg font-medium text-white">
                {status === "gameover"
                  ? "Hit a runtime bottleneck."
                  : "Click or press Space to fly"}
              </p>
              <motion.button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  resetAndStart();
                }}
                whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                transition={SPRING_PRESS}
                className="mt-4 inline-flex items-center gap-2 rounded-[3px] bg-[#F5A623] px-5 py-2.5 text-sm font-semibold text-[#140A20] hover:bg-[#FFC857]"
              >
                {status === "gameover" && <RotateCcw className="h-3.5 w-3.5" />}
                <span>{status === "gameover" ? "Play again" : "Start run"}</span>
              </motion.button>
            </div>
          )}
        </div>

        {/* Game 2: Kode Direct Match */}
        {activeTab === "match" && (
          <div className="mt-6 rounded-[4px] border border-[#1E0A33]/15 bg-[#140A20] p-6 text-[#F4ECFC] dark:border-[#F4ECFC]/15 sm:p-8">
            {matchStatus === "playing" ? (
              <div className="mx-auto max-w-2xl">
                <div className="flex items-center justify-between text-xs text-[#BBA6D4]">
                  <span>
                    Question {(matchIdx % MATCH_PROMPTS.length) + 1} of {MATCH_PROMPTS.length}
                  </span>
                  <span className={`${mono.className} text-[#F5A623]`}>
                    Streak: {matchStreak}
                  </span>
                </div>

                <p className="mt-4 text-lg font-medium text-white">
                  {MATCH_PROMPTS[matchIdx % MATCH_PROMPTS.length].prompt}
                </p>

                <div
                  className={`${mono.className} mt-3 rounded-[3px] border px-4 py-3 text-sm transition-colors ${
                    feedback === "correct"
                      ? "border-[#7FE0C4] bg-[#7FE0C4]/10 text-[#7FE0C4]"
                      : feedback === "wrong"
                      ? "border-[#FF6F83] bg-[#FF6F83]/10 text-[#FF6F83]"
                      : "border-white/15 bg-[#1B0B2E] text-[#F4ECFC]"
                  }`}
                >
                  {MATCH_PROMPTS[matchIdx % MATCH_PROMPTS.length].snippet}
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  {MATCH_PROMPTS[matchIdx % MATCH_PROMPTS.length].options.map((opt, idx) => (
                    <motion.button
                      key={`${matchIdx}-${opt}`}
                      type="button"
                      onClick={() => answerMatch(idx)}
                      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                      transition={SPRING_PRESS}
                      className={`${mono.className} rounded-[3px] border border-white/20 bg-[#23123A] px-4 py-3 text-left text-xs font-medium text-white transition-colors hover:border-[#F5A623] hover:bg-[#2E184C]`}
                    >
                      {opt}
                    </motion.button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex min-h-[196px] flex-col items-center justify-center text-center">
                <p className={`${mono.className} text-xs uppercase tracking-wider text-[#F5A623]`}>
                  {matchStatus === "gameover"
                    ? `Time up · Score ${matchScore}`
                    : "Kode Direct Match"}
                </p>
                <p className="mt-1.5 text-lg font-medium text-white">
                  {matchStatus === "gameover"
                    ? `Best score: ${matchBest}`
                    : "Match valid Kode syntax & CLI commands in 30s"}
                </p>
                <motion.button
                  type="button"
                  onClick={startMatch}
                  whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                  transition={SPRING_PRESS}
                  className="mt-4 inline-flex items-center gap-2 rounded-[3px] bg-[#F5A623] px-5 py-2.5 text-sm font-semibold text-[#140A20] hover:bg-[#FFC857]"
                >
                  {matchStatus === "gameover" && <RotateCcw className="h-3.5 w-3.5" />}
                  <span>{matchStatus === "gameover" ? "Play again" : "Start sprint"}</span>
                </motion.button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

