
"use client";

import Link from "next/link";
import { GOOGLE_FORM_URL } from "@/lib/config";
import { trackContactClick } from "@/lib/analytics";

export const CTASection = () => {
  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-white py-28 text-black md:py-40 lg:py-48"
      aria-labelledby="contact-heading"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-9">
            <h2
              id="contact-heading"
              className="text-[clamp(3.5rem,9vw,8.5rem)] font-medium leading-[0.88] tracking-[-0.075em]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Have an idea
              <br />
              worth building?
            </h2>
          </div>

          <div className="flex flex-col justify-end md:col-span-4 md:col-start-9">
            <p className="max-w-sm text-base leading-8 text-[#52525B] md:text-lg">
              From an early concept to a complex engineering challenge,
              let&apos;s explore what we can build together.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start gap-5 border-t border-black/15 pt-8 sm:flex-row sm:items-center">
          <Link
            href={GOOGLE_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackContactClick("home")}
            className="inline-flex h-14 items-center bg-black px-7 text-sm font-semibold text-white transition-colors hover:bg-black/80"
          >
            Start a project
          </Link>

          <Link
            href="mailto:info@ecocee.in"
            onClick={() => trackContactClick("home")}
            className="inline-flex h-14 items-center border border-black/25 px-7 text-sm font-medium text-black transition-colors hover:border-black hover:bg-black/[0.03]"
          >
            Talk to Ecocee
          </Link>
        </div>

        <p className="mt-3 text-xs text-black/50">
          By submitting project details, you agree to our{" "}
          <Link href="/privacy" className="underline hover:text-black">
            Privacy Policy
          </Link>
          .
        </p>

        <div className="mt-24 flex flex-col gap-3 border-t border-black/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-black/45">
            Every meaningful product starts somewhere.
          </p>

          <p className="text-[10px] uppercase tracking-[0.18em] text-black/40">
            Let's build what comes next.
          </p>
        </div>
      </div>
    </section>
  );
};
