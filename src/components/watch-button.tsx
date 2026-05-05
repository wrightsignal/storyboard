"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bell, BellOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function WatchButton({
  itemId,
  userId,
  initialWatching,
  isAuthenticated,
}: {
  itemId: string;
  userId: string | null;
  initialWatching: boolean;
  isAuthenticated: boolean;
}) {
  const supabase = createClient();
  const router = useRouter();
  const [watching, setWatching] = useState(initialWatching);
  const [busy, setBusy] = useState(false);
  const [, startTransition] = useTransition();

  async function onClick() {
    if (!isAuthenticated || !userId) {
      router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    if (busy) return;
    setBusy(true);
    const next = !watching;
    setWatching(next);

    if (next) {
      const { error } = await supabase
        .from("item_watchers")
        .insert({ item_id: itemId, user_id: userId } as never);
      if (error) setWatching(false);
    } else {
      const { error } = await supabase
        .from("item_watchers")
        .delete()
        .eq("item_id", itemId)
        .eq("user_id", userId);
      if (error) setWatching(true);
    }

    setBusy(false);
    startTransition(() => router.refresh());
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      aria-pressed={watching}
      className={
        "nav-label inline-flex items-center gap-2 border px-4 py-2 transition-colors duration-brand " +
        (watching
          ? "border-rule bg-rule text-ink-2 hover:border-ink"
          : "border-rule bg-bg text-ink-2 hover:border-ink")
      }
    >
      {watching ? (
        <>
          <BellOff size={14} strokeWidth={1.5} />
          Watching
        </>
      ) : (
        <>
          <Bell size={14} strokeWidth={1.5} />
          Watch
        </>
      )}
    </button>
  );
}
