"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function VoteButton({
  itemId,
  initialCount,
  initialVoted,
  isAuthenticated,
  variant = "card",
}: {
  itemId: string;
  initialCount: number;
  initialVoted: boolean;
  isAuthenticated: boolean;
  variant?: "card" | "detail";
}) {
  const supabase = createClient();
  const router = useRouter();
  const [count, setCount] = useState(initialCount);
  const [voted, setVoted] = useState(initialVoted);
  const [, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);

  // Live updates: subscribe to votes for this item
  useEffect(() => {
    const channel = supabase
      .channel(`votes:${itemId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "votes", filter: `item_id=eq.${itemId}` },
        async () => {
          const { count: nextCount } = await supabase
            .from("votes")
            .select("*", { count: "exact", head: true })
            .eq("item_id", itemId);
          if (typeof nextCount === "number") setCount(nextCount);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [itemId, supabase]);

  async function onClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    if (busy) return;
    setBusy(true);
    const next = !voted;
    setVoted(next);
    setCount((c) => c + (next ? 1 : -1));

    const { data, error } = await supabase.rpc(
      "toggle_vote" as never,
      { p_item_id: itemId } as never
    );
    if (error) {
      // revert on error
      setVoted(!next);
      setCount((c) => c + (next ? -1 : 1));
    } else if (typeof data === "number") {
      setCount(data);
    }
    setBusy(false);
    startTransition(() => router.refresh());
  }

  if (variant === "detail") {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={busy}
        aria-pressed={voted}
        className={
          "nav-label inline-flex items-center gap-2 border px-4 py-2 transition-colors duration-brand " +
          (voted
            ? "border-ink bg-ink text-bg"
            : "border-ink bg-bg text-ink hover:bg-ink hover:text-bg")
        }
      >
        <ArrowUp size={14} strokeWidth={1.5} />
        <span>{count}</span>
        <span>{voted ? "Voted" : "Upvote"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      aria-pressed={voted}
      aria-label={voted ? "Remove vote" : "Upvote"}
      className={
        "meta inline-flex items-center gap-1 border px-1.5 py-0.5 transition-colors duration-brand " +
        (voted
          ? "border-ink bg-ink text-bg"
          : "border-rule text-mid hover:border-ink hover:text-ink")
      }
    >
      <ArrowUp size={13} strokeWidth={1.5} />
      <span>{count}</span>
    </button>
  );
}
