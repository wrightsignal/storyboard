"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  approveRequest,
  archiveRequest,
  mergeRequest,
  respondToRequest,
} from "@/app/admin/actions";
import { CATEGORY_LABEL } from "@/lib/labels";
import type { Database, RoadmapCategory } from "@/lib/supabase/types";
import { Markdown } from "@/components/markdown";

type RequestRow = Database["public"]["Tables"]["feature_requests"]["Row"] & {
  author: { id: string; display_name: string; avatar_url: string | null } | null;
  merged_into: { id: string; slug: string; title: string } | null;
};

type ItemRef = { id: string; slug: string; title: string };

const STATUS_LABEL: Record<RequestRow["status"], string> = {
  pending: "Pending",
  approved: "Approved",
  merged: "Merged",
  archived: "Archived",
};

const STATUS_TOKEN: Record<RequestRow["status"], string> = {
  pending: "warning",
  approved: "success",
  merged: "info",
  archived: "neutral",
};

function statusChip(status: RequestRow["status"]) {
  return (
    <span
      className="meta inline-flex items-center bg-rule px-2 py-0.5 text-ink-2"
      style={{ borderLeft: `2px solid var(--color-${STATUS_TOKEN[status]})` }}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

function timeAgo(iso: string): string {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const day = Math.floor(diff / (24 * 60 * 60 * 1000));
  if (day < 1) return "today";
  if (day < 7) return `${day}d ago`;
  const wk = Math.floor(day / 7);
  if (wk < 5) return `${wk}w ago`;
  const mo = Math.floor(day / 30);
  if (mo < 12) return `${mo}mo ago`;
  return `${Math.floor(mo / 12)}y ago`;
}

export function RequestsList({
  requests,
  items,
}: {
  requests: RequestRow[];
  items: ItemRef[];
}) {
  const [filter, setFilter] = useState<RequestRow["status"] | "all">("pending");

  const filtered =
    filter === "all" ? requests : requests.filter((r) => r.status === filter);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(["pending", "approved", "merged", "archived", "all"] as const).map(
          (f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={
                "nav-label border px-3 py-1.5 transition-colors " +
                (filter === f
                  ? "border-ink bg-ink text-bg"
                  : "border-rule text-mid hover:border-ink hover:text-ink")
              }
            >
              {f === "all" ? "All" : STATUS_LABEL[f]} (
              {f === "all"
                ? requests.length
                : requests.filter((r) => r.status === f).length}
              )
            </button>
          )
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="meta text-mid">No requests in this view.</p>
      ) : (
        <ul className="space-y-4">
          {filtered.map((req) => (
            <RequestCard key={req.id} request={req} items={items} />
          ))}
        </ul>
      )}
    </div>
  );
}

function RequestCard({
  request,
  items,
}: {
  request: RequestRow;
  items: ItemRef[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<null | "merge" | "archive" | "respond">(null);
  const [mergeTarget, setMergeTarget] = useState<string>("");
  const [response, setResponse] = useState(request.admin_response ?? "");
  const [, startTransition] = useTransition();

  async function withBusy<T>(fn: () => Promise<{ ok: boolean; error?: string } & T>) {
    setBusy(true);
    setError(null);
    const result = await fn();
    setBusy(false);
    if (!result.ok) {
      setError(result.error ?? "Action failed");
      return;
    }
    setMode(null);
    startTransition(() => router.refresh());
  }

  return (
    <li className="border border-rule bg-bg p-4">
      <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {statusChip(request.status)}
          {request.category ? (
            <span className="meta border border-rule bg-bg px-2 py-0.5 text-mid">
              {CATEGORY_LABEL[request.category as RoadmapCategory]}
            </span>
          ) : null}
          <span className="meta text-mid">
            {request.author?.display_name || "Anonymous"} · {timeAgo(request.created_at)}
          </span>
        </div>
      </header>

      <h3 className="mb-2 font-mono text-base font-medium text-ink">
        {request.title}
      </h3>

      <div className="mb-4 text-sm">
        <Markdown>{request.description}</Markdown>
      </div>

      {request.merged_into ? (
        <p className="meta mb-3 border-l-2 border-info bg-rule/40 p-2">
          Merged into:{" "}
          <Link href={`/item/${request.merged_into.slug}`}>
            {request.merged_into.title}
          </Link>
        </p>
      ) : null}

      {request.admin_response ? (
        <div className="mb-3 border-l-2 border-accent bg-rule/40 p-3">
          <p className="meta mb-1 text-mid">Team response</p>
          <Markdown>{request.admin_response}</Markdown>
        </div>
      ) : null}

      {request.status === "pending" ? (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              withBusy(async () => {
                const r = await approveRequest(request.id);
                return { ok: r.ok, error: r.error };
              })
            }
            disabled={busy}
            className="nav-label border border-success px-3 py-1.5 text-success hover:bg-success hover:text-bg disabled:opacity-50"
          >
            Approve & promote
          </button>
          <button
            type="button"
            onClick={() => setMode(mode === "merge" ? null : "merge")}
            disabled={busy}
            className="nav-label border border-info px-3 py-1.5 text-info hover:bg-info hover:text-bg disabled:opacity-50"
          >
            Merge into item
          </button>
          <button
            type="button"
            onClick={() => setMode(mode === "respond" ? null : "respond")}
            disabled={busy}
            className="nav-label border border-rule px-3 py-1.5 text-mid hover:border-ink hover:text-ink disabled:opacity-50"
          >
            Respond
          </button>
          <button
            type="button"
            onClick={() => setMode(mode === "archive" ? null : "archive")}
            disabled={busy}
            className="nav-label border border-error px-3 py-1.5 text-error hover:bg-error hover:text-bg disabled:opacity-50"
          >
            Archive
          </button>
        </div>
      ) : null}

      {mode === "merge" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!mergeTarget) return;
            withBusy(async () => mergeRequest(request.id, mergeTarget));
          }}
          className="mt-3 flex flex-wrap items-center gap-2 border-t border-rule pt-3"
        >
          <select
            value={mergeTarget}
            onChange={(e) => setMergeTarget(e.target.value)}
            className="border border-rule bg-bg px-2 py-1 font-mono text-sm focus:border-ink focus:outline-none"
          >
            <option value="">Choose an existing item...</option>
            {items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={busy || !mergeTarget}
            className="nav-label border border-ink bg-ink px-3 py-1.5 text-bg hover:bg-bg hover:text-ink disabled:opacity-50"
          >
            Merge
          </button>
          <button
            type="button"
            onClick={() => setMode(null)}
            className="nav-label border border-rule px-3 py-1.5 text-mid"
          >
            Cancel
          </button>
        </form>
      ) : null}

      {mode === "respond" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            withBusy(async () => respondToRequest(request.id, response));
          }}
          className="mt-3 space-y-2 border-t border-rule pt-3"
        >
          <textarea
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            placeholder="Public response to the submitter..."
            rows={3}
            className="w-full border border-rule bg-bg p-2 font-mono text-sm focus:border-ink focus:outline-none"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busy}
              className="nav-label border border-ink bg-ink px-3 py-1.5 text-bg hover:bg-bg hover:text-ink"
            >
              Save response
            </button>
            <button
              type="button"
              onClick={() => setMode(null)}
              className="nav-label border border-rule px-3 py-1.5 text-mid"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {mode === "archive" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            withBusy(async () => archiveRequest(request.id, response));
          }}
          className="mt-3 space-y-2 border-t border-rule pt-3"
        >
          <textarea
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            placeholder="Optional explanation..."
            rows={3}
            className="w-full border border-rule bg-bg p-2 font-mono text-sm focus:border-ink focus:outline-none"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busy}
              className="nav-label border border-error bg-error px-3 py-1.5 text-bg hover:bg-bg hover:text-error"
            >
              Archive
            </button>
            <button
              type="button"
              onClick={() => setMode(null)}
              className="nav-label border border-rule px-3 py-1.5 text-mid"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {error ? (
        <p className="meta mt-3 border-l-2 border-error bg-rule/40 p-2 text-ink-2">
          {error}
        </p>
      ) : null}
    </li>
  );
}
