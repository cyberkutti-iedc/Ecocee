"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import {
  usePageAndViewportActive,
  usePrefersReducedMotion,
} from "./KodeMotionPrimitives";

interface PipelineStage {
  id: string;
  step: string;
  label: string;
  crate: string;
  summary: string;
  artifactTitle: string;
  artifactLines: string[];
  badge: string;
}

const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: "source",
    step: "01",
    label: "Source",
    crate: "examples/basics/hello.kode",
    summary: "Top-level statements execute directly without a main() wrapper.",
    artifactTitle: "hello.kode",
    artifactLines: [
      "// Runs top-level statements directly",
      "print(\"hello, world\")",
    ],
    badge: "2 lines · UTF-8",
  },
  {
    id: "checker",
    step: "02",
    label: "Type Checker",
    crate: "kode-sema",
    summary:
      "Resolves static types, optional narrowing, and emits stable E0xxx diagnostics before codegen.",
    artifactTitle: "kode-sema pass",
    artifactLines: [
      "check  hello.kode",
      "infer  print : (string) -> void",
      "owner  0 unresolved borrows · 0 diagnostics",
    ],
    badge: "Static · No implicit casts",
  },
  {
    id: "mir",
    step: "03",
    label: "MIR + Ownership",
    crate: "kode-mir",
    summary:
      "Lowers AST to mid-level CFG and runs the cross-block ownership verifier for deterministic RC.",
    artifactTitle: "kode mir (conceptual CFG)",
    artifactLines: [
      "fn __kode_entry() -> void:",
      "  bb0:",
      "    _0 = const \"hello, world\"",
      "    call kode_print_str(_0) -> bb1",
      "  bb1: return",
    ],
    badge: "ARC verified · No GC",
  },
  {
    id: "llvm",
    step: "04",
    label: "LLVM IR",
    crate: "kode-llvm",
    summary:
      "Emits target-optimized LLVM IR and links against the 57-function C runtime archive (ABI 0006).",
    artifactTitle: "LLVM IR -> object",
    artifactLines: [
      "define i32 @main(i32 %argc, ptr %argv) {",
      "  call void @kode_rt_init(i32 %argc, ptr %argv)",
      "  call void @kode_print_str(ptr @.str.hello)",
      "  ret i32 0",
      "}",
    ],
    badge: "LLVM AOT · ABI 0006",
  },
  {
    id: "binary",
    step: "05",
    label: "Native Binary",
    crate: "kode-link",
    summary:
      "Produces one standalone executable with zero external runtime dependencies.",
    artifactTitle: "kode build hello.kode",
    artifactLines: [
      "$ kode build examples/basics/hello.kode",
      "$ ls -la hello",
      "-rwxr-xr-x  1 dev  staff  983376  hello",
      "$ ./hello",
      "hello, world",
    ],
    badge: "983,376 B stripped (< 1 MB)",
  },
];

export function KodeHeroStage() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const isActiveViewport = usePageAndViewportActive(stageRef);

  const [activeIdx, setActiveIdx] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const pointerRef = useRef({ x: -999, y: -999 });

  const isRunningMotion = !reduced && !userPaused && isActiveViewport;

  // Auto-advance pipeline step every 2.8s when active and not manually overridden
  useEffect(() => {
    if (!isRunningMotion || !autoAdvance) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % PIPELINE_STAGES.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [isRunningMotion, autoAdvance]);

  // Lightweight cursor-reactive glyph dot field (transform-free 2D canvas, <= 60fps, pauses offscreen/hidden)
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = stageRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const drawFrame = (time: number) => {
      const rect = container.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      const spacing = 36;
      const px = pointerRef.current.x;
      const py = pointerRef.current.y;

      for (let gx = spacing / 2; gx < w; gx += spacing) {
        for (let gy = spacing / 2; gy < h; gy += spacing) {
          const dx = gx - px;
          const dy = gy - py;
          const dist = Math.hypot(dx, dy);
          const influence = px > 0 ? Math.max(0, 1 - dist / 180) : 0;
          const wave = isRunningMotion
            ? Math.sin(time * 0.0014 + gx * 0.02 + gy * 0.02) * 0.5 + 0.5
            : 0.3;

          const radius = 1 + influence * 1.8 + wave * 0.35;
          if (influence > 0.35) {
            ctx.fillStyle = `rgba(255, 91, 31, ${0.22 + influence * 0.5})`;
          } else if (influence > 0.08) {
            ctx.fillStyle = `rgba(255, 194, 51, ${0.14 + influence * 0.25})`;
          } else {
            ctx.fillStyle = `rgba(244, 245, 247, ${0.07 + wave * 0.05})`;
          }
          ctx.beginPath();
          ctx.arc(gx, gy, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (isRunningMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    if (isRunningMotion) {
      rafId = requestAnimationFrame(drawFrame);
    } else {
      drawFrame(0);
    }

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [isRunningMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== "mouse" || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    pointerRef.current = { x, y };

    const nx = (x / rect.width - 0.5) * 2;
    const ny = (y / rect.height - 0.5) * 2;
    setTilt({ rx: Number((-ny * 1.2).toFixed(2)), ry: Number((nx * 1.2).toFixed(2)) });
  };

  const handlePointerLeave = () => {
    pointerRef.current = { x: -999, y: -999 };
    setTilt({ rx: 0, ry: 0 });
  };

  const activeStage = PIPELINE_STAGES[activeIdx];

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: reduced
          ? undefined
          : `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: "transform 200ms cubic-bezier(0.2, 0, 0, 1)",
      }}
      className="relative mt-10 overflow-hidden rounded-[12px] border border-[#252A34] bg-[#0B0D10] text-[#F4F5F7] shadow-[0_24px_60px_-20px_rgba(11,13,16,0.45)]"
    >
      {/* Subtle cursor-reactive Ember/Sun glyph field */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Top stage bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#252A34] bg-[#14171D]/90 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full bg-[#FF5B1F]"
          />
          <span className="font-mono text-xs font-medium tracking-wide text-[#F4F5F7]">
            Pipeline walkthrough — how{" "}
            <code className="text-[#FFC233]">kode build</code> works (not a live execution)
          </span>
        </div>

        <button
          type="button"
          onClick={() => setUserPaused((p) => !p)}
          aria-label={userPaused ? "Play pipeline walkthrough" : "Pause pipeline walkthrough"}
          className="kode-press inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] border border-[#252A34] bg-[#0B0D10] px-3 py-1.5 font-mono text-xs text-[#D1D5DB] hover:border-[#FF5B1F] hover:text-white"
        >
          {userPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          <span>{userPaused ? "Resume motion" : "Pause motion"}</span>
        </button>
      </div>

      {/* Interactive 5-stage pipeline selector */}
      <div
        role="tablist"
        aria-label="Kode compile pipeline stages"
        className="relative z-10 grid grid-cols-2 border-b border-[#252A34] sm:grid-cols-5"
      >
        {PIPELINE_STAGES.map((stage, idx) => {
          const isSelected = idx === activeIdx;
          return (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                setAutoAdvance(false);
                setActiveIdx(idx);
              }}
              className={`kode-press relative flex min-h-[56px] flex-col items-start justify-center border-b border-[#252A34] px-4 py-3 text-left sm:border-b-0 sm:border-r last:border-r-0 ${
                isSelected ? "bg-[#14171D]" : "bg-[#0B0D10]/70 hover:bg-[#14171D]/60"
              }`}
            >
              <span className="font-mono text-[11px] text-[#9CA3AF]">
                {stage.step} · {stage.crate}
              </span>
              <span
                className={`mt-0.5 text-sm font-semibold ${
                  isSelected ? "text-[#FFC233]" : "text-[#F4F5F7]"
                }`}
              >
                {stage.label}
              </span>
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-[#FF5B1F]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Stage body */}
      <div className="relative z-10 grid gap-6 p-5 sm:p-7 lg:grid-cols-[1fr_1.25fr] lg:items-center">
        <div>
          <span className="inline-flex items-center rounded-[4px] border border-[#FF5B1F]/40 bg-[#FF5B1F]/15 px-2.5 py-1 font-mono text-xs font-medium text-[#FFC233]">
            {activeStage.badge}
          </span>
          <h2 className="mt-4 text-2xl font-semibold tracking-tight text-white">
            {activeStage.step}. {activeStage.label}
          </h2>
          <p className="mt-2.5 text-[15px] leading-6 text-[#D1D5DB]">
            {activeStage.summary}
          </p>
          <p className="mt-4 font-mono text-xs text-[#9CA3AF]">
            Stage {activeIdx + 1} of {PIPELINE_STAGES.length} · Click any stage above to inspect
          </p>
        </div>

        <div className="overflow-hidden rounded-[8px] border border-[#252A34] bg-[#14171D]">
          <div className="flex items-center justify-between border-b border-[#252A34] bg-[#0B0D10] px-4 py-2.5">
            <span className="font-mono text-xs text-[#9CA3AF]">
              {activeStage.artifactTitle}
            </span>
            <span className="font-mono text-[11px] text-[#FF5B1F]">
              {activeStage.crate}
            </span>
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6 text-[#F4F5F7]">
            <code>{activeStage.artifactLines.join("\n")}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}

