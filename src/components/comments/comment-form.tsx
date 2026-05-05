"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const MAX_LEN = 4000;

export function CommentForm({
  itemId,
  parentId,
  userId,
  isAdmin,
  onCancel,
  placeholder = "Write a comment in markdown...",
}: {
  itemId: string;
  parentId?: string | null;
  userId: string;
  isAdmin: boolean;
  onCancel?: () => void;
  placeholder?: string;
}) {
  const supabase = createClient();
  const router = useRouter();
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = body.trim();
    if (trimmed.length === 0) return;
    if (trimmed.length > MAX_LEN) {
      setError(`Keep it under ${MAX_LEN} characters.`);
      return;
    }
    setBusy(true);
    setError(null);

    const { error: insertError } = await supabase.from("comments").insert({
      item_id: itemId,
      user_id: userId,
      parent_id: parentId ?? null,
      body: trimmed,
      is_admin: isAdmin,
    } as never);

    setBusy(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setBody("");
    onCancel?.();
    startTransition(() => router.refresh());
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2">
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={placeholder}
        rows={parentId ? 3 : 4}
        maxLength={MAX_LEN}
        disabled={busy}
        className="w-full border border-rule bg-bg p-3 font-mono text-sm focus:border-ink focus:outline-none disabled:opacity-50"
      />
      <div className="flex items-center justify-between gap-3">
        <span className="meta text-mid">
          {body.length}/{MAX_LEN} · markdown supported
        </span>
        <div className="flex items-center gap-2">
          {onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              disabled={busy}
              className="nav-label border border-rule px-3 py-1.5 text-mid hover:border-ink hover:text-ink"
            >
              Cancel
            </button>
          ) : null}
          <button
            type="submit"
            disabled={busy || body.trim().length === 0}
            className="nav-label border border-ink bg-ink px-4 py-1.5 text-bg transition-colors hover:bg-bg hover:text-ink disabled:opacity-50"
          >
            {busy ? "Posting..." : parentId ? "Reply" : "Post"}
          </button>
        </div>
      </div>
      {error ? (
        <p className="meta border-l-2 border-error bg-rule/40 p-2 text-ink-2">
          {error}
        </p>
      ) : null}
    </form>
  );
}
