"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Archive, Pencil } from "lucide-react";
import { CATEGORY_LABEL, STATUS_LABEL } from "@/lib/labels";
import type { RoadmapItemWithCounts, RoadmapStatus } from "@/lib/supabase/types";
import { archiveItem, bulkUpdateStatus } from "@/app/admin/actions";
import { StatusBadge } from "@/components/badges";

const STATUS_OPTIONS: RoadmapStatus[] = [
  "under_consideration",
  "planned",
  "in_progress",
  "shipped",
  "archived",
];

export function ItemsTable({ items }: { items: RoadmapItemWithCounts[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkStatus, setBulkStatus] = useState<RoadmapStatus>("planned");
  const [busy, setBusy] = useState(false);
  const [, startTransition] = useTransition();

  const sorted = useMemo(
    () =>
      items
        .slice()
        .sort((a, b) =>
          a.status === b.status
            ? a.title.localeCompare(b.title)
            : a.status.localeCompare(b.status)
        ),
    [items]
  );

  function toggle(id: string) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  }

  function toggleAll() {
    if (selected.size === sorted.length) setSelected(new Set());
    else setSelected(new Set(sorted.map((i) => i.id)));
  }

  async function applyBulk() {
    if (selected.size === 0) return;
    setBusy(true);
    const result = await bulkUpdateStatus(Array.from(selected), bulkStatus);
    setBusy(false);
    if (!result.ok) {
      alert(result.error ?? "Bulk update failed");
      return;
    }
    setSelected(new Set());
    startTransition(() => router.refresh());
  }

  async function onArchive(id: string) {
    if (!confirm("Archive this item? It will be hidden from the public roadmap.")) return;
    setBusy(true);
    const result = await archiveItem(id);
    setBusy(false);
    if (!result.ok) {
      alert(result.error ?? "Archive failed");
      return;
    }
    startTransition(() => router.refresh());
  }

  return (
    <div>
      {selected.size > 0 ? (
        <div className="mb-4 flex items-center gap-3 border border-rule bg-rule/40 p-3">
          <span className="meta">
            {selected.size} selected
          </span>
          <select
            value={bulkStatus}
            onChange={(e) => setBulkStatus(e.target.value as RoadmapStatus)}
            disabled={busy}
            className="border border-rule bg-bg px-2 py-1 font-mono text-sm focus:border-ink focus:outline-none"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                Move to {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={applyBulk}
            disabled={busy}
            className="nav-label border border-ink bg-ink px-3 py-1 text-bg hover:bg-bg hover:text-ink"
          >
            {busy ? "Applying..." : "Apply"}
          </button>
          <button
            type="button"
            onClick={() => setSelected(new Set())}
            disabled={busy}
            className="nav-label border border-rule px-3 py-1 text-mid hover:border-ink hover:text-ink"
          >
            Clear
          </button>
        </div>
      ) : null}

      <div className="overflow-x-auto border border-rule">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-rule bg-rule/30">
              <th className="w-10 px-3 py-2 text-left">
                <input
                  type="checkbox"
                  aria-label="Select all"
                  checked={
                    selected.size > 0 && selected.size === sorted.length
                  }
                  onChange={toggleAll}
                />
              </th>
              <th className="px-3 py-2 text-left meta text-mid">Title</th>
              <th className="px-3 py-2 text-left meta text-mid">Status</th>
              <th className="px-3 py-2 text-left meta text-mid">Category</th>
              <th className="px-3 py-2 text-right meta text-mid">Votes</th>
              <th className="px-3 py-2 text-right meta text-mid">Comments</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((item) => (
              <tr key={item.id} className="border-b border-rule last:border-b-0">
                <td className="px-3 py-2">
                  <input
                    type="checkbox"
                    aria-label={`Select ${item.title}`}
                    checked={selected.has(item.id)}
                    onChange={() => toggle(item.id)}
                  />
                </td>
                <td className="px-3 py-2">
                  <Link
                    href={`/item/${item.slug}`}
                    className="no-underline font-mono"
                  >
                    {item.title}
                  </Link>
                </td>
                <td className="px-3 py-2">
                  <StatusBadge status={item.status} />
                </td>
                <td className="px-3 py-2 meta text-mid">
                  {CATEGORY_LABEL[item.category]}
                </td>
                <td className="px-3 py-2 text-right meta text-mid">
                  {item.vote_count}
                </td>
                <td className="px-3 py-2 text-right meta text-mid">
                  {item.comment_count}
                </td>
                <td className="px-3 py-2">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/admin/items/${item.id}`}
                      className="no-underline meta inline-flex items-center gap-1 border border-rule px-2 py-1 text-mid hover:border-ink hover:text-ink"
                    >
                      <Pencil size={11} strokeWidth={1.5} />
                      Edit
                    </Link>
                    {item.status !== "archived" ? (
                      <button
                        type="button"
                        onClick={() => onArchive(item.id)}
                        disabled={busy}
                        className="meta inline-flex items-center gap-1 border border-rule px-2 py-1 text-mid hover:border-error hover:text-error"
                      >
                        <Archive size={11} strokeWidth={1.5} />
                        Archive
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
