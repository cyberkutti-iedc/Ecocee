"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import { MorphIcon, SPRING_PRESS, SPRING_SNAPPY } from "../../_components/motion-primitives";
import type { KodeErrorEntry } from "@/lib/kode-repo-types";
import {
  ALL_DOC_TOPICS,
  DOC_GROUPS,
  type DocGroupId,
  type DocTopic,
  getAdjacentTopics,
} from "../docs-data";

const GITHUB_URL = "https://github.com/ecocee/Kode";

interface DocsShellProps {
  activeTopic?: DocTopic;
  activeNav?: "docs" | "learn";
  tocItems?: { id: string; title: string }[];
  errorCodes?: KodeErrorEntry[];
  editPath?: string;
  children: React.ReactNode;
}

export function DocsShell({
  activeTopic,
  activeNav = "docs",
  tocItems = [],
  errorCodes = [],
  editPath = "docs/README.md",
  children,
}: DocsShellProps) {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const [themeMode, setThemeMode] = useState<"light" | "dark">("light");
  const [mounted, setMounted] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [activeSectionId, setActiveSectionId] = useState<string>(tocItems[0]?.id ?? "");
  const [collapsedGroups, setCollapsedGroups] = useState<Record<DocGroupId, boolean>>({
    introduction: false,
    "language-basics": false,
    "types-and-control": false,
    "abstraction-and-modules": false,
    "runtime-and-tooling": false,
  });

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = window.localStorage.getItem("kode-docs-theme");
      if (saved === "dark" || saved === "light") {
        setThemeMode(saved);
      } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        setThemeMode("dark");
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleTheme = () => {
    const next = themeMode === "dark" ? "light" : "dark";
    setThemeMode(next);
    try {
      window.localStorage.setItem("kode-docs-theme", next);
    } catch {
      // Ignore storage errors
    }
  };

  // Global keyboard shortcuts: Cmd+K / Ctrl+K or '/' to open search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (
        e.key === "/" &&
        !searchOpen &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === "Escape" && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

  useEffect(() => {
    if (searchOpen) {
      setSearchQuery("");
      setSelectedIndex(0);
      setTimeout(() => searchInputRef.current?.focus(), 10);
    }
  }, [searchOpen]);

  // Track active TOC section with IntersectionObserver
  useEffect(() => {
    if (tocItems.length === 0) return;
    setActiveSectionId(tocItems[0].id);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target.id) {
          setActiveSectionId(visible.target.id);
        }
      },
      { rootMargin: "-80px 0px -65% 0px", threshold: 0.1 }
    );

    tocItems.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [tocItems]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const results: {
      href: string;
      title: string;
      subtitle: string;
    }[] = [];

    for (const topic of ALL_DOC_TOPICS) {
      const topicMatch =
        !q ||
        topic.title.toLowerCase().includes(q) ||
        topic.description.toLowerCase().includes(q) ||
        topic.keywords.some((k) => k.toLowerCase().includes(q));

      if (topicMatch) {
        results.push({
          href: `/kode/guide/${topic.slug}`,
          title: `${topic.number}. ${topic.title}`,
          subtitle: topic.description,
        });
      }

      if (q) {
        for (const sec of topic.sections) {
          if (sec.title.toLowerCase().includes(q)) {
            results.push({
              href: `/kode/guide/${topic.slug}#${sec.id}`,
              title: `${topic.title} — ${sec.title}`,
              subtitle: sec.paragraphs?.[0] ?? topic.description,
            });
          }
        }
      }
    }

    if (q && errorCodes.length > 0) {
      for (const err of errorCodes) {
        if (
          err.code.toLowerCase().includes(q) ||
          err.meaning.toLowerCase().includes(q) ||
          err.category.toLowerCase().includes(q)
        ) {
          results.push({
            href: `/kode/errors/${err.code}`,
            title: `${err.code} — ${err.category}`,
            subtitle: err.meaning,
          });
        }
      }
    }

    return results.slice(0, 12);
  }, [searchQuery, errorCodes]);

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, Math.max(0, searchResults.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter" && searchResults[selectedIndex]) {
      e.preventDefault();
      const target = searchResults[selectedIndex];
      setSearchOpen(false);
      router.push(target.href);
    }
  };

  const toggleGroup = (id: DocGroupId) => {
    setCollapsedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const adjacent = activeTopic ? getAdjacentTopics(activeTopic.slug) : { prev: null, next: null };

  const sidebarNav = (
    <nav aria-label="Documentation sections" className="space-y-5 text-sm">
      {DOC_GROUPS.map((group) => {
        const topics = ALL_DOC_TOPICS.filter((t) => t.group === group.id);
        const isCollapsed = collapsedGroups[group.id];
        return (
          <div key={group.id}>
            <button
              type="button"
              onClick={() => toggleGroup(group.id)}
              className="flex w-full items-center justify-between py-1 text-left text-xs font-semibold uppercase tracking-wider text-[#71717A] hover:text-[#18181B] dark:text-[#8B949E] dark:hover:text-[#ECEEF2]"
            >
              <span>{group.title}</span>
              {isCollapsed ? (
                <ChevronRight className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
            {mounted ? (
              <AnimatePresence initial={false}>
                {!isCollapsed && (
                  <motion.ul
                    initial={prefersReduced ? false : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
                    transition={SPRING_SNAPPY}
                    className="mt-1.5 space-y-0.5 overflow-hidden border-l border-[#E4E4E7] dark:border-[#262930]"
                  >
                    {topics.map((topic) => {
                      const isActive = activeTopic?.slug === topic.slug;
                      return (
                        <li key={topic.slug}>
                          <Link
                            href={`/kode/guide/${topic.slug}`}
                            onClick={() => setMobileNavOpen(false)}
                            className={`-ml-px block border-l-2 py-1.5 pl-3 pr-2 text-[13.5px] transition-colors ${
                              isActive
                                ? "border-[#C2410C] bg-[#FFF7ED] font-medium text-[#C2410C] dark:border-[#F97316] dark:bg-[#1C1F24] dark:text-[#FB923C]"
                                : "border-transparent text-[#52525B] hover:border-[#D4D4D8] hover:text-[#09090B] dark:text-[#A1A7B3] dark:hover:border-[#3F4450] dark:hover:text-[#ECEEF2]"
                            }`}
                          >
                            <span className="mr-1.5 font-mono text-[11px] opacity-65">
                              {topic.number}.
                            </span>
                            {topic.shortTitle}
                          </Link>
                        </li>
                      );
                    })}
                  </motion.ul>
                )}
              </AnimatePresence>
            ) : (
              !isCollapsed && (
                <ul className="mt-1.5 space-y-0.5 border-l border-[#E4E4E7] dark:border-[#262930]">
                  {topics.map((topic) => {
                    const isActive = activeTopic?.slug === topic.slug;
                    return (
                      <li key={topic.slug}>
                        <Link
                          href={`/kode/guide/${topic.slug}`}
                          onClick={() => setMobileNavOpen(false)}
                          className={`-ml-px block border-l-2 py-1.5 pl-3 pr-2 text-[13.5px] transition-colors ${
                            isActive
                              ? "border-[#C2410C] bg-[#FFF7ED] font-medium text-[#C2410C] dark:border-[#F97316] dark:bg-[#1C1F24] dark:text-[#FB923C]"
                              : "border-transparent text-[#52525B] hover:border-[#D4D4D8] hover:text-[#09090B] dark:text-[#A1A7B3] dark:hover:border-[#3F4450] dark:hover:text-[#ECEEF2]"
                          }`}
                        >
                          <span className="mr-1.5 font-mono text-[11px] opacity-65">
                            {topic.number}.
                          </span>
                          {topic.shortTitle}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )
            )}
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className={themeMode === "dark" ? "dark" : ""}>
      <div className="min-h-screen bg-[#FFFFFF] text-[#09090B] antialiased dark:bg-[#111214] dark:text-[#ECEEF2]">
        {/* Top Navigation (fixed so it always stays pinned even when body has overflow-x-hidden) */}
        <header className="fixed inset-x-0 top-0 z-40 h-14 border-b border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#262930] dark:bg-[#111214]">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <motion.button
                type="button"
                onClick={() => setMobileNavOpen((v) => !v)}
                aria-label="Toggle documentation menu"
                whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                transition={SPRING_PRESS}
                className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#E4E4E7] text-[#3F3F46] hover:bg-[#F4F4F5] lg:hidden dark:border-[#262930] dark:text-[#A1A7B3] dark:hover:bg-[#1C1F24]"
              >
                <MorphIcon iconKey={mobileNavOpen ? "close" : "menu"}>
                  {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                </MorphIcon>
              </motion.button>
              <Link href="/kode" className="flex items-center gap-2.5">
                <Image
                  src="/kode/logo.png"
                  alt="Kode logo"
                  width={36}
                  height={36}
                  className="h-9 w-9 rounded-[6px] object-contain"
                  unoptimized
                />
                <span className="text-[15px] font-semibold tracking-tight text-[#09090B] dark:text-[#ECEEF2]">
                  Kode
                </span>
              </Link>
              <span className="hidden rounded-[4px] border border-[#E4E4E7] bg-[#F4F4F5] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#52525B] sm:inline-block dark:border-[#262930] dark:bg-[#1C1F24] dark:text-[#9CA3AF]">
                v0.3.12
              </span>
            </div>

            <nav aria-label="Primary" className="hidden items-center gap-5 text-sm md:flex">
              <Link
                href="/kode/guide"
                className={`transition-colors ${
                  activeNav === "docs"
                    ? "font-medium text-[#1D4ED8]"
                    : "text-[#52525B] hover:text-[#09090B]"
                }`}
              >
                Guide
              </Link>
              <Link
                href="/kode/examples"
                className="text-[#52525B] transition-colors hover:text-[#09090B]"
              >
                Examples
              </Link>
              <Link
                href="/kode/errors"
                className="text-[#52525B] transition-colors hover:text-[#09090B]"
              >
                Errors
              </Link>
              <Link
                href="/kode/reference"
                className="text-[#52525B] transition-colors hover:text-[#09090B]"
              >
                Reference
              </Link>
              <Link
                href="/kode/decisions"
                className="text-[#52525B] transition-colors hover:text-[#09090B]"
              >
                Decisions
              </Link>
              <Link
                href="/kode/status"
                className="text-[#52525B] transition-colors hover:text-[#09090B]"
              >
                Status
              </Link>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#52525B] transition-colors hover:text-[#09090B] dark:text-[#A1A7B3] dark:hover:text-[#ECEEF2]"
              >
                GitHub
                <ExternalLink className="h-3 w-3 opacity-70" />
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-8 items-center gap-2.5 rounded-[4px] border border-[#E4E4E7] bg-[#F8FAFC] px-2.5 text-xs text-[#71717A] transition-colors hover:border-[#D4D4D8] hover:text-[#18181B] sm:w-52 sm:justify-between dark:border-[#262930] dark:bg-[#16181C] dark:text-[#8B949E] dark:hover:border-[#32363F] dark:hover:text-[#ECEEF2]"
            >
              <span className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Search docs...</span>
              </span>
              <kbd className="hidden rounded-[3px] border border-[#D4D4D8] bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#52525B] sm:inline-block dark:border-[#32363F] dark:bg-[#111214] dark:text-[#9CA3AF]">
                ⌘K
              </kbd>
            </button>

            <motion.button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              title={themeMode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              whileTap={prefersReduced ? undefined : { scale: 0.95 }}
              transition={SPRING_PRESS}
              className="inline-flex h-8 items-center gap-1.5 rounded-[4px] border border-[#E4E4E7] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#3F3F46] transition-colors hover:bg-[#F4F4F5] dark:border-[#262930] dark:bg-[#16181C] dark:text-[#A1A7B3] dark:hover:bg-[#1C1F24]"
            >
              {mounted ? (
                themeMode === "dark" ? (
                  <>
                    <MorphIcon iconKey="sun">
                      <Sun className="h-3.5 w-3.5 text-[#F5A623]" />
                    </MorphIcon>
                    <span className="hidden sm:inline">Light</span>
                  </>
                ) : (
                  <>
                    <MorphIcon iconKey="moon">
                      <Moon className="h-3.5 w-3.5" />
                    </MorphIcon>
                    <span className="hidden sm:inline">Dark</span>
                  </>
                )
              ) : (
                <span className="h-3.5 w-3.5" />
              )}
            </motion.button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 top-14 z-30 bg-black/30 lg:hidden" onClick={() => setMobileNavOpen(false)}>
          <div
            className="h-full w-72 overflow-y-auto border-r border-[#E4E4E7] bg-[#FFFFFF] p-5 dark:border-[#262930] dark:bg-[#111214]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex flex-wrap gap-3 border-b border-[#E4E4E7] pb-4 text-sm md:hidden dark:border-[#262930]">
              <Link href="/kode/guide" className="font-medium text-[#C2410C] dark:text-[#FB923C]">
                Docs
              </Link>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="text-[#52525B] dark:text-[#A1A7B3]">
                GitHub
              </a>
            </div>
            {sidebarNav}
          </div>
        </div>
      )}

      {/* Main 3-Column Documentation Layout (fixed sidebars so scrolling never unsticks them) */}
      <div className="mx-auto max-w-[1440px] pt-14">
        {/* Left Sidebar */}
        <aside className="fixed bottom-0 left-[max(0px,calc(50%-720px))] top-14 hidden w-[264px] overflow-y-auto border-r border-[#E4E4E7] bg-[#FFFFFF] px-5 py-7 lg:block dark:border-[#262930] dark:bg-[#111214]">
          {sidebarNav}
        </aside>

        {/* Center Main Content */}
        <main className={`min-w-0 px-5 py-8 sm:px-8 lg:pl-[312px] lg:pr-12 lg:py-10 ${tocItems.length > 0 ? "xl:pr-[278px]" : ""}`}>
          <div className="mx-auto max-w-[760px]">
            {children}

            {/* Previous / Next Navigation */}
            {(adjacent.prev || adjacent.next) && (
              <nav
                aria-label="Page pagination"
                className="mt-14 grid grid-cols-1 gap-3 border-t border-[#E4E4E7] pt-6 sm:grid-cols-2 dark:border-[#262930]"
              >
                {adjacent.prev ? (
                  <Link
                    href={`/kode/guide/${adjacent.prev.slug}`}
                    className="group flex flex-col rounded-[6px] border border-[#E4E4E7] p-4 transition-colors hover:border-[#C2410C] dark:border-[#262930] dark:hover:border-[#F97316]"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#71717A] dark:text-[#8B949E]">
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Previous
                    </span>
                    <span className="mt-1 text-sm font-semibold text-[#09090B] group-hover:text-[#C2410C] dark:text-[#ECEEF2] dark:group-hover:text-[#FB923C]">
                      {adjacent.prev.number}. {adjacent.prev.title}
                    </span>
                  </Link>
                ) : (
                  <div />
                )}

                {adjacent.next ? (
                  <Link
                    href={`/kode/guide/${adjacent.next.slug}`}
                    className="group flex flex-col items-end rounded-[6px] border border-[#E4E4E7] p-4 text-right transition-colors hover:border-[#C2410C] dark:border-[#262930] dark:hover:border-[#F97316]"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#71717A] dark:text-[#8B949E]">
                      Next
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                    <span className="mt-1 text-sm font-semibold text-[#09090B] group-hover:text-[#C2410C] dark:text-[#ECEEF2] dark:group-hover:text-[#FB923C]">
                      {adjacent.next.number}. {adjacent.next.title}
                    </span>
                  </Link>
                ) : (
                  <div />
                )}
              </nav>
            )}

            {/* Edit on GitHub + Minimal Developer Footer */}
            <div className="mt-10 flex items-center justify-between text-xs text-[#52525B]">
              <a
                href={`${GITHUB_URL}/blob/main/${editPath}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 underline underline-offset-4 hover:text-[#1D4ED8]"
              >
                <span>Edit this page on GitHub</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <footer className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E4E7] pt-6 text-xs text-[#52525B]">
              <span>Kode v0.3.12 · Runtime ABI 0006 · Apache-2.0</span>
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
            </footer>
          </div>
        </main>

        {/* Right Sidebar (Table of Contents) */}
        {tocItems.length > 0 && (
          <aside className="fixed bottom-0 right-[max(0px,calc(50%-720px))] top-14 hidden w-[230px] overflow-y-auto px-5 py-10 xl:block">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A] dark:text-[#8B949E]">
              On this page
            </p>
            <ul className="mt-3 space-y-2 border-l border-[#E4E4E7] text-[13px] dark:border-[#262930]">
              {tocItems.map((item) => {
                const active = activeSectionId === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className={`-ml-px block border-l-2 pl-3 transition-colors ${
                        active
                          ? "border-[#C2410C] font-medium text-[#C2410C] dark:border-[#F97316] dark:text-[#FB923C]"
                          : "border-transparent text-[#52525B] hover:text-[#09090B] dark:text-[#A1A7B3] dark:hover:text-[#ECEEF2]"
                      }`}
                    >
                      {item.title}
                    </a>
                  </li>
                );
              })}
            </ul>
          </aside>
        )}
      </div>

      {/* Search Modal (Cmd+K / Ctrl+K) */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-20"
          onClick={() => setSearchOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search Kode documentation"
            className="w-full max-w-xl overflow-hidden rounded-[6px] border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#262930] dark:bg-[#16181C]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-[#E4E4E7] px-4 py-3 dark:border-[#262930]">
              <Search className="h-4 w-4 text-[#71717A] dark:text-[#8B949E]" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search syntax, types, CLI commands, errors..."
                className="w-full bg-transparent text-sm text-[#09090B] placeholder:text-[#71717A] focus:outline-none dark:text-[#ECEEF2] dark:placeholder:text-[#8B949E]"
              />
              <kbd className="rounded-[3px] border border-[#E4E4E7] px-1.5 py-0.5 font-mono text-[10px] text-[#71717A] dark:border-[#262930] dark:text-[#8B949E]">
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {searchResults.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-[#71717A] dark:text-[#8B949E]">
                  No documentation matches &ldquo;{searchQuery}&rdquo;.
                </p>
              ) : (
                <ul className="space-y-0.5">
                  {searchResults.map((res, idx) => {
                    const selected = idx === selectedIndex;
                    return (
                      <li key={`${res.href}-${idx}`}>
                        <Link
                          href={res.href}
                          onClick={() => setSearchOpen(false)}
                          onMouseEnter={() => setSelectedIndex(idx)}
                          className={`block rounded-[4px] px-3 py-2.5 transition-colors ${
                            selected
                              ? "bg-[#EFF6FF] text-[#1D4ED8]"
                              : "text-[#18181B] hover:bg-[#F4F4F5]"
                          }`}
                        >
                          <div className="text-sm font-medium">{res.title}</div>
                          <div className="mt-0.5 line-clamp-1 text-xs text-[#71717A]">
                            {res.subtitle}
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

