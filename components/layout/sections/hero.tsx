
"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { trackContactClick } from "@/lib/analytics";

export default function HeroSection() {
  const prefersReducedMotion = useReducedMotion();

  const ease = [0.22, 1, 0.36, 1] as const;

  const reveal = {
    initial: prefersReducedMotion
      ? false
      : { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: prefersReducedMotion ? 0 : 0.8,
      ease,
    },
  };

  return (
    <section
      className="relative overflow-hidden bg-white text-[#171717]"
      aria-labelledby="hero-heading"
    >
      <div className="mx-auto max-w-[1600px] px-6 pb-8 pt-32 sm:px-10 sm:pt-36 lg:px-16 lg:pt-40 xl:px-24">

        {/* Intro */}
        <div className="grid grid-cols-1 items-end gap-12 lg:grid-cols-12 lg:gap-8">

          {/* Main headline */}
          <div className="lg:col-span-8">

            <motion.h1
              id="hero-heading"
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, y: 28 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 1,
                delay: 0.08,
                ease,
              }}
              className="max-w-[1050px] text-[clamp(3.8rem,8.8vw,9.2rem)] font-medium leading-[0.91] tracking-[-0.078em]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Engineering
              <br />

              <span className="text-[#52525B]">
                the next
              </span>

              <br />

              reality.
            </motion.h1>
          </div>

          {/* Supporting content */}
          <motion.div
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: 20 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.8,
              delay: 0.22,
              ease,
            }}
            className="max-w-[390px] pb-2 lg:col-span-4 lg:justify-self-end"
          >
            <p className="text-[15px] leading-[1.9] text-[#3F3F46] sm:text-base">
              Ecocee is an engineering and technology company based in Ernakulam, Kerala. We build custom AI agents, private infrastructure, embedded systems, and the open source Kode programming language.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link
                href="/solutions"
                className="inline-flex items-center border-b border-black pb-2 text-sm font-medium text-black transition-colors hover:border-black/40 hover:text-black/60"
              >
                Explore Solutions
              </Link>

              <a
                href="#contact"
                onClick={() => trackContactClick("home")}
                className="inline-flex items-center text-sm font-medium text-[#3F3F46] transition-colors hover:text-black"
              >
                Start a Project
              </a>

              <Link
                href="/kode"
                className="inline-flex items-center text-sm text-[#52525B] transition-colors hover:text-black"
              >
                Kode Language
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Video canvas */}
        <motion.div
          initial={
            prefersReducedMotion
              ? false
              : { opacity: 0, y: 24 }
          }
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 1,
            delay: 0.32,
            ease,
          }}
          className="mt-16 sm:mt-20 lg:mt-24"
        >
          <div className="relative aspect-video w-full overflow-hidden bg-[#f1eee7]">

            {prefersReducedMotion ? (
              <Image
                src="/poster.png"
                alt="Abstract visual representing Ecocee's engineering work"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 90vw"
                className="object-cover"
              />
            ) : (
              <video
                className="absolute inset-0 h-full w-full object-cover"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster="/poster.png"
                aria-hidden="true"
                tabIndex={-1}
              >
                <source
                  src="/video.mp4"
                  type="video/mp4"
                />
              </video>
            )}
          </div>

          {/* Video caption */}
          <div className="flex flex-col justify-between gap-4 border-b border-black/15 py-5 sm:flex-row sm:items-center">
            <p className="text-xs font-medium text-black/65">
              Ideas, engineered into reality.
            </p>

            <p className="text-xs uppercase tracking-[0.15em] text-[#52525B]">
              Intelligence, Software, Hardware
            </p>
          </div>
        </motion.div>

        {/* Bottom information */}
        <div className="mt-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-xs uppercase tracking-[0.15em] text-[#52525B]">
            Built in Ernakulam, Kerala. Engineering for the world.
          </p>

          <a
            href="#capabilities"
            className="inline-flex items-center text-xs uppercase tracking-[0.15em] text-[#52525B] transition-colors hover:text-black"
          >
            Discover Ecocee
          </a>
        </div>
      </div>
    </section>
  );
}
