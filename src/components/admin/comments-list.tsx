"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Pin, PinOff, Shield } from "lucide-react";
import { hideComment, pinComment } from "@/app/admin/actions";
import type { Database } from "@/lib/supabase/types";
import { Markdown } from "@/components/markdown";

type CommentRow = Database["public"]["Tables"]["comments"]["Row"] & {
  author: {
    id: string;
    display_name: string;
    avatar_url: string | null;
    is_admin: boolean;
  } | null;
  item: { id: string; slug: string; title: string } | null;
};

function timeAgo(iso: string): string {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const min = Math.floor(diff / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}d ago`;
  return `${Math.floor(day / 30)}mo ago`;
}

export function CommentModerationList({
  comments,
}: {
  comments: CommentRow[];
}) {
  const [filter, setFilter] = useState<"all" | "hidden" | "pinned">("all");

  const filtered = comments.filter((c) => {
    if (filter === "hidden") return c.is_hidden;
    if (filter === "pinned") return c.is_pinned;
    return true;
  });

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(["all", "pinned", "hidden"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={
              "nav-label border px-3 py-1.5 capitalize transition-colors " +
              (filter === f
                ? "border-ink bg-ink text-bg"
                : "border-rule text-mid hover:border-ink hover:text-ink")
            }
          >
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="meta text-mid">No comments in this view.</p>
      ) : (
        <ul className="space-y-3">
          {filtered.map((comment) => (
            <CommentCard key={comment.id} comment={comment} />
          ))}
        </ul>
      )}
    </div>
  );
}

function CommentCard({ comment }: { comment: CommentRow }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [, startTransition] = useTransition();

  async function withBusy(fn: () => Promise<{ ok: boolean; error?: string }>) {
    setBusy(true);
    const result = await fn();
    setBusy(false);
    if (!result.ok) {
      alert(result.error ?? "Action failed");
      return;
    }
    startTransition(() => router.refresh());
  }

  return (
    <li
      className={
        "border bg-bg p-4 " +
        (comment.is_hidden ? "border-error/40" : "border-rule")
      }
    >
      <header className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm text-ink">
            {comment.author?.display_name || "Anonymous"}
          </span>
          {(comment.is_admin || comment.author?.is_admin) ? (
            <span className="meta inline-flex items-center gap-1 border border-accent px-1.5 py-0.5 text-accent">
              <Shield size={11} strokeWidth={1.5} />
              Team
            </span>
          ) : null}
          {comment.is_pinned ? (
            <span className="meta inline-flex items-center gap-1 border border-warning px-1.5 py-0.5 text-warning">
              <Pin size={11} strokeWidth={1.5} />
              Pinned
            </span>
          ) : null}
          {comment.is_hidden ? (
            <span className="meta inline-flex items-center gap-1 border border-error px-1.5 py-0.5 text-error">
              <EyeOff size={11} strokeWidth={1.5} />
              Hidden
            </span>
          ) : null}
          <span className="meta text-mid">
            {timeAgo(comment.created_at)}
          </span>
        </div>
        {comment.item ? (
          <Link
            href={`/item/${comment.item.slug}`}
            className="no-underline meta text-mid hover:text-ink"
          >
            on {comment.item.title} →
          </Link>
        ) : null}
      </header>

      <div className="mb-3 text-sm">
        <Markdown>{comment.body}</Markdown>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() =>
            withBusy(async () => pinComment(comment.id, !comment.is_pinned))
          }
          disabled={busy}
          className="nav-label inline-flex items-center gap-1 border border-rule px-3 py-1.5 text-mid hover:border-warning hover:text-warning"
        >
          {comment.is_pinned ? (
            <>
              <PinOff size={11} strokeWidth={1.5} />
              Unpin
            </>
          ) : (
            <>
              <Pin size={11} strokeWidth={1.5} />
              Pin
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() =>
            withBusy(async () => hideComment(comment.id, !comment.is_hidden))
          }
          disabled={busy}
          className={
            "nav-label inline-flex items-center gap-1 border px-3 py-1.5 " +
            (comment.is_hidden
              ? "border-success text-success hover:bg-success hover:text-bg"
              : "border-rule text-mid hover:border-error hover:text-error")
          }
        >
          {comment.is_hidden ? (
            <>
              <Eye size={11} strokeWidth={1.5} />
              Unhide
            </>
          ) : (
            <>
              <EyeOff size={11} strokeWidth={1.5} />
              Hide
            </>
          )}
        </button>
      </div>
    </li>
  );
}
