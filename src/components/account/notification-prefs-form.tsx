"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function NotificationPrefsForm({
  userId,
  initialEnabled,
}: {
  userId: string;
  initialEnabled: boolean;
}) {
  const supabase = createClient();
  const router = useRouter();
  const [enabled, setEnabled] = useState(initialEnabled);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [, startTransition] = useTransition();

  async function onChange(next: boolean) {
    setBusy(true);
    setSaved(false);
    setEnabled(next);

    const { error } = await supabase
      .from("user_profiles")
      .update({ email_notifications_enabled: next } as never)
      .eq("id", userId);

    setBusy(false);
    if (error) {
      setEnabled(!next);
      alert(error.message);
      return;
    }
    setSaved(true);
    startTransition(() => router.refresh());
  }

  return (
    <div className="space-y-block">
      <label className="flex items-start gap-3 border border-rule bg-bg p-4">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => onChange(e.target.checked)}
          disabled={busy}
          className="mt-1"
        />
        <div className="flex-1">
          <p className="font-mono text-sm">Email notifications</p>
          <p className="meta mt-1 text-mid">
            Receive emails for status changes, team notes, and comment replies
            on items you watch.
          </p>
        </div>
      </label>

      {saved ? (
        <p className="meta border-l-2 border-success bg-rule/40 p-3 text-ink-2">
          Saved.
        </p>
      ) : null}
    </div>
  );
}
