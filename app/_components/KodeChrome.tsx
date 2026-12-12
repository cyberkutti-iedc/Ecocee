"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const GH_KODE = "https://github.com/ecocee/Kode";

export function KodeHeader({
  version,
  active,
  variant = "default",
}: {
  version: string;
  active?: "home" | "guide" | "examples" | "errors" | "reference" | "decisions" | "status" | "benchmarks" | "showcase";
  variant?: "default" | "ember";
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isEmber = variant === "ember";

  const navItems: { id: NonNullable<typeof active>; label: string; href: string }[] = [
    { id: "guide", label: "Guide", href: "/kode/guide" },
    { id: "examples", label: "Examples", href: "/kode/examples" },
    { id: "errors", label: "Errors", href: "/kode/errors" },
    { id: "reference", label: "Reference", href: "/kode/reference" },
    { id: "decisions", label: "Decisions", href: "/kode/decisions" },
    { id: "status", label: "Status", href: "/kode/status" },
    { id: "showcase", label: "Showcase", href: "/kode/showcase" },
  ];

  return (
    <header
      className={
        isEmber
          ? "sticky top-0 z-40 border-b border-[var(--kode-border)] bg-[var(--kode-surface)]/95 backdrop-blur-xs"
          : "sticky top-0 z-40 border-b border-[#E4E4E7] bg-[#FFFFFF]"
      }
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/kode" className="flex min-h-[44px] items-center gap-2.5">
            <Image
              src={isEmber ? "/kode/logo-ember.svg" : "/kode/logo.png"}
              alt="Kode"
              width={32}
              height={32}
              className="h-8 w-8 rounded-[6px] object-contain"
              priority
              unoptimized
            />
            <span
              className={
                isEmber
                  ? "text-[17px] font-semibold tracking-tight text-[var(--kode-text)]"
                  : "text-[17px] font-semibold tracking-tight text-[#09090B]"
              }
            >
              Kode
            </span>
            <span
              className={
                isEmber
                  ? "rounded-[4px] border border-[var(--kode-border)] bg-[var(--kode-surface-raised)] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[var(--kode-muted)]"
                  : "rounded-[4px] border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#52525B]"
              }
            >
              v{version}
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-5 text-sm lg:flex">
            {navItems.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                aria-current={active === item.id ? "page" : undefined}
                className={`min-h-[44px] inline-flex items-center transition-colors ${
                  active === item.id
                    ? isEmber
                      ? "font-medium text-[var(--kode-ember-text)]"
                      : "font-medium text-[#1D4ED8]"
                    : isEmber
                    ? "text-[var(--kode-muted)] hover:text-[var(--kode-text)]"
                    : "text-[#52525B] hover:text-[#09090B]"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <a
              href={GH_KODE}
              target="_blank"
              rel="noopener noreferrer"
              className={
                isEmber
                  ? "inline-flex min-h-[44px] items-center text-[var(--kode-muted)] transition-colors hover:text-[var(--kode-text)]"
                  : "inline-flex min-h-[44px] items-center text-[#52525B] transition-colors hover:text-[#09090B]"
              }
            >
              GitHub
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/kode#install"
            className={
              isEmber
                ? "kode-press hidden min-h-[44px] items-center rounded-[6px] bg-[#0B0D10] px-4 text-sm font-medium text-white hover:bg-[#1E222B] dark:bg-[#FF5B1F] dark:text-[#0B0D10] dark:hover:bg-[#FF733F] sm:inline-flex"
                : "hidden min-h-[44px] items-center rounded-[4px] bg-[#1D4ED8] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] sm:inline-flex"
            }
          >
            Install
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className={
              isEmber
                ? "inline-flex h-11 w-11 items-center justify-center rounded-[6px] border border-[var(--kode-border)] text-[var(--kode-text)] lg:hidden"
                : "inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-[#E4E4E7] text-[#3F3F46] lg:hidden"
            }
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className={
            isEmber
              ? "border-t border-[var(--kode-border)] bg-[var(--kode-surface)] px-4 py-3 lg:hidden"
              : "border-t border-[#E4E4E7] bg-[#FFFFFF] px-4 py-3 lg:hidden"
          }
        >
          <div
            className={
              isEmber
                ? "flex flex-col divide-y divide-[var(--kode-border)]"
                : "flex flex-col divide-y divide-[#E4E4E7]"
            }
          >
            {navItems.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`py-3 text-sm font-medium ${
                  active === item.id
                    ? isEmber
                      ? "text-[var(--kode-ember-text)]"
                      : "text-[#1D4ED8]"
                    : isEmber
                    ? "text-[var(--kode-text)]"
                    : "text-[#09090B]"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <a
              href={GH_KODE}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className={
                isEmber
                  ? "py-3 text-sm font-medium text-[var(--kode-text)]"
                  : "py-3 text-sm font-medium text-[#09090B]"
              }
            >
              GitHub
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}

export function KodeFooter({ version }: { version: string }) {
  return (
    <footer className="border-t border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B]">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <Image
                src="/kode/logo.png"
                alt="Kode"
                width={28}
                height={28}
                className="h-7 w-7 rounded-[4px] object-contain"
                unoptimized
              />
              <span className="text-base font-semibold text-[#09090B]">Kode</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed">
              Statically typed language that compiles to native executables. Developed by{" "}
              <a
                href="https://ecocee.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#09090B] underline underline-offset-4 hover:text-[#1D4ED8]"
              >
                Ecocee
              </a>
              .
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#09090B]">
              Documentation
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/kode/guide" className="hover:text-[#09090B]">Language guide</Link></li>
              <li><Link href="/kode/examples" className="hover:text-[#09090B]">Examples</Link></li>
              <li><Link href="/kode/reference" className="hover:text-[#09090B]">Language specification</Link></li>
              <li><Link href="/kode/errors" className="hover:text-[#09090B]">Error index</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#09090B]">
              Project
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/kode/status" className="hover:text-[#09090B]">Implementation status</Link></li>
              <li><Link href="/kode/benchmarks" className="hover:text-[#09090B]">Benchmarks</Link></li>
              <li><Link href="/kode/decisions" className="hover:text-[#09090B]">Architecture decisions</Link></li>
              <li><Link href="/kode/showcase" className="hover:text-[#09090B]">Showcase</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#09090B]">
              Repository
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><a href={GH_KODE} target="_blank" rel="noopener noreferrer" className="hover:text-[#09090B]">GitHub</a></li>
              <li><a href={`${GH_KODE}/releases`} target="_blank" rel="noopener noreferrer" className="hover:text-[#09090B]">Releases</a></li>
              <li><a href={`${GH_KODE}/issues`} target="_blank" rel="noopener noreferrer" className="hover:text-[#09090B]">Issues</a></li>
              <li><a href={`${GH_KODE}/blob/main/LICENSE`} target="_blank" rel="noopener noreferrer" className="hover:text-[#09090B]">Apache-2.0 license</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E4E7] pt-6 text-xs">
          <span>
            Kode v{version} · Runtime ABI 0006 · 57 extern &quot;C&quot; runtime functions · Apache-2.0
          </span>
          <span>
            Developed by{" "}
            <a
              href="https://ecocee.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#09090B] underline underline-offset-4 hover:text-[#1D4ED8]"
            >
              Ecocee
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}

