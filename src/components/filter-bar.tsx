"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { Search, X } from "lucide-react";
import {
  CATEGORY_LABEL,
  PRIORITY_LABEL,
  STATUS_LABEL,
  KANBAN_STATUSES,
} from "@/lib/labels";
import type {
  RoadmapCategory,
  RoadmapPriority,
  RoadmapStatus,
} from "@/lib/supabase/types";

type ChipOption<T extends string> = { value: T; label: string };

const CATEGORY_OPTIONS: ChipOption<RoadmapCategory>[] = (
  Object.keys(CATEGORY_LABEL) as RoadmapCategory[]
).map((value) => ({ value, label: CATEGORY_LABEL[value] }));

const STATUS_OPTIONS: ChipOption<RoadmapStatus>[] = KANBAN_STATUSES.map(
  (value) => ({ value, label: STATUS_LABEL[value] })
);

const PRIORITY_OPTIONS: ChipOption<RoadmapPriority>[] = (
  Object.keys(PRIORITY_LABEL) as RoadmapPriority[]
).map((value) => ({ value, label: PRIORITY_LABEL[value] }));

function parseCsv(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function FilterBar({
  initialQ,
  initialCategories,
  initialStatuses,
  initialPriorities,
}: {
  initialQ: string;
  initialCategories: RoadmapCategory[];
  initialStatuses: RoadmapStatus[];
  initialPriorities: RoadmapPriority[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const [q, setQ] = useState(initialQ);

  const selected = useMemo(
    () => ({
      cat: new Set(parseCsv(searchParams.get("cat")) as RoadmapCategory[]),
      status: new Set(parseCsv(searchParams.get("status")) as RoadmapStatus[]),
      priority: new Set(
        parseCsv(searchParams.get("priority")) as RoadmapPriority[]
      ),
    }),
    [searchParams]
  );

  // Re-sync q if the URL changes externally (e.g. clear-all)
  useEffect(() => {
    const next = searchParams.get("q") ?? "";
    setQ(next);
  }, [searchParams]);

  function pushParams(mutate: (p: URLSearchParams) => void) {
    const params = new URLSearchParams(searchParams.toString());
    mutate(params);
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/?${qs}` : "/", { scroll: false });
    });
  }

  function toggle(key: "cat" | "status" | "priority", value: string) {
    pushParams((params) => {
      const current = parseCsv(params.get(key));
      const set = new Set(current);
      if (set.has(value)) set.delete(value);
      else set.add(value);
      if (set.size === 0) params.delete(key);
      else params.set(key, Array.from(set).join(","));
    });
  }

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    pushParams((params) => {
      const trimmed = q.trim();
      if (trimmed.length === 0) params.delete("q");
      else params.set("q", trimmed);
    });
  }

  function clearAll() {
    pushParams((params) => {
      params.delete("q");
      params.delete("cat");
      params.delete("status");
      params.delete("priority");
    });
    setQ("");
  }

  const hasActive =
    initialQ.length > 0 ||
    initialCategories.length > 0 ||
    initialStatuses.length > 0 ||
    initialPriorities.length > 0;

  return (
    <div className="space-y-4">
      <form onSubmit={submitSearch} className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search
            size={14}
            strokeWidth={1.5}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mid"
          />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search title and description..."
            className="w-full border border-rule bg-bg py-2 pl-9 pr-3 font-mono text-sm placeholder:text-mid focus:border-ink focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="nav-label border border-ink bg-ink px-4 py-2 text-bg transition-colors hover:bg-bg hover:text-ink"
        >
          Search
        </button>
        {hasActive ? (
          <button
            type="button"
            onClick={clearAll}
            className="nav-label flex items-center gap-1 border border-rule px-3 py-2 text-mid transition-colors hover:border-ink hover:text-ink"
          >
            <X size={12} strokeWidth={1.5} />
            Clear
          </button>
        ) : null}
      </form>

      <ChipRow
        label="Category"
        options={CATEGORY_OPTIONS}
        selected={selected.cat}
        onToggle={(v) => toggle("cat", v)}
      />
      <ChipRow
        label="Status"
        options={STATUS_OPTIONS}
        selected={selected.status}
        onToggle={(v) => toggle("status", v)}
      />
      <ChipRow
        label="Priority"
        options={PRIORITY_OPTIONS}
        selected={selected.priority}
        onToggle={(v) => toggle("priority", v)}
      />
    </div>
  );
}

function ChipRow<T extends string>({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string;
  options: ChipOption<T>[];
  selected: Set<T>;
  onToggle: (value: T) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="meta w-20 shrink-0 text-mid">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {options.map(({ value, label: optLabel }) => {
          const on = selected.has(value);
          return (
            <button
              key={value}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(value)}
              className={
                "meta border px-2 py-0.5 transition-colors duration-brand " +
                (on
                  ? "border-ink bg-ink text-bg"
                  : "border-rule bg-bg text-mid hover:border-ink hover:text-ink")
              }
            >
              {optLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}
