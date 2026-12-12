"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import type { KodeErrorEntry } from "../../../lib/kode-repo-types";

export function ErrorsFilterClient({
  errors,
  categories,
}: {
  errors: KodeErrorEntry[];
  categories: string[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return errors.filter((err) => {
      if (category !== "All" && err.category !== category) return false;
      if (!q) return true;
      return (
        err.code.toLowerCase().includes(q) ||
        err.meaning.toLowerCase().includes(q) ||
        err.category.toLowerCase().includes(q)
      );
    });
  }, [errors, query, category]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {["All", ...categories].map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[36px] rounded-[6px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]"
                    : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#D4D4D8] hover:text-[#09090B]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <label className="block sm:w-64">
          <span className="sr-only">Filter error codes</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by code or message..."
            className="min-h-[40px] w-full rounded-[6px] border border-[#E4E4E7] bg-white px-3 py-1.5 text-sm text-[#09090B] placeholder:text-[#71717A] focus:border-[#1D4ED8] focus:outline-none"
          />
        </label>
      </div>

      <p className="text-xs text-[#52525B]">
        Showing {filtered.length} of {errors.length} diagnostic codes.
      </p>

      <div className="overflow-x-auto rounded-[6px] border border-[#E4E4E7] bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-xs font-semibold uppercase tracking-wider text-[#52525B]">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Meaning</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E4E7]">
            {filtered.map((err) => (
              <tr key={err.code} className="hover:bg-[#FAFAFA]">
                <td className="px-4 py-3 font-mono font-medium whitespace-nowrap">
                  <Link
                    href={`/kode/errors/${err.code}`}
                    className="text-[#1D4ED8] underline decoration-[#BFDBFE] underline-offset-4 hover:decoration-[#1D4ED8]"
                  >
                    {err.code}
                  </Link>
                </td>
                <td className="px-4 py-3 text-xs font-medium text-[#52525B] whitespace-nowrap">
                  {err.category}
                </td>
                <td className="px-4 py-3 text-[#27272A]">{err.meaning}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

