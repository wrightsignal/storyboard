"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CATEGORY_LABEL } from "@/lib/labels";
import type { RoadmapCategory } from "@/lib/supabase/types";
import { createClient } from "@/lib/supabase/client";

const TITLE_MAX = 120;
const DESC_MAX = 2000;

const CATEGORIES = Object.entries(CATEGORY_LABEL) as Array<
  [RoadmapCategory, string]
>;

export function RequestForm({ userId }: { userId: string }) {
  const supabase = createClient();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<RoadmapCategory | "">("");
  const [honeypot, setHoneypot] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [, startTransition] = useTransition();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (honeypot.length > 0) return;

    const t = title.trim();
    const d = description.trim();
    if (t.length === 0 || d.length === 0) {
      setError("Please provide a title and description.");
      return;
    }
    if (t.length > TITLE_MAX) {
      setError(`Title must be under ${TITLE_MAX} characters.`);
      return;
    }
    if (d.length > DESC_MAX) {
      setError(`Description must be under ${DESC_MAX} characters.`);
      return;
    }

    setBusy(true);

    // Rate-limit check before insert
    const rl = await fetch("/api/rate-limit", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "feature_request" }),
    });
    if (!rl.ok) {
      setBusy(false);
      const data = (await rl.json().catch(() => null)) as
        | { message?: string }
        | null;
      setError(
        data?.message ??
          "We're getting a lot of requests right now. Try again in a minute."
      );
      return;
    }

    const { error: insertError } = await supabase.from("feature_requests").insert({
      user_id: userId,
      title: t,
      description: d,
      category: category === "" ? null : category,
    } as never);

    setBusy(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setSuccess(true);
    setTitle("");
    setDescription("");
    setCategory("");
    startTransition(() => router.refresh());
  }

  if (success) {
    return (
      <div className="border border-success bg-rule/40 p-6">
        <h2 className="mb-2">Got it. Thank you.</h2>
        <p className="mb-4 text-ink-2">
          Your request landed in our triage queue. We&apos;ll review and
          respond. If we promote it to the public roadmap, you&apos;ll see it
          there.
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSuccess(false)}
            className="nav-label border border-rule px-4 py-2 text-mid hover:border-ink hover:text-ink"
          >
            Submit another
          </button>
          <a
            href="/"
            className="nav-label border border-ink bg-ink px-4 py-2 text-bg no-underline hover:bg-bg hover:text-ink"
          >
            Back to roadmap
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-block">
      <div>
        <label className="block">
          <span className="meta mb-1 block text-mid">Title</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={TITLE_MAX}
            placeholder="Short, descriptive title"
            disabled={busy}
            required
            className="w-full border border-rule bg-bg px-3 py-2 font-mono text-sm focus:border-ink focus:outline-none disabled:opacity-50"
          />
        </label>
        <p className="meta mt-1 text-mid">
          {title.length}/{TITLE_MAX}
        </p>
      </div>

      <div>
        <label className="block">
          <span className="meta mb-1 block text-mid">Description</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={DESC_MAX}
            placeholder="What's the problem? What would you like to see?"
            rows={8}
            disabled={busy}
            required
            className="w-full border border-rule bg-bg p-3 font-mono text-sm focus:border-ink focus:outline-none disabled:opacity-50"
          />
        </label>
        <p className="meta mt-1 text-mid">
          {description.length}/{DESC_MAX} · markdown supported
        </p>
      </div>

      <div>
        <label className="block">
          <span className="meta mb-1 block text-mid">Category (optional)</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as RoadmapCategory | "")}
            disabled={busy}
            className="w-full border border-rule bg-bg px-3 py-2 font-mono text-sm focus:border-ink focus:outline-none disabled:opacity-50"
          >
            <option value="">No category</option>
            {CATEGORIES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Honeypot — bots fill this; humans don't see it */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="absolute left-[-9999px] top-[-9999px]"
        aria-hidden
      />

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={busy || title.trim().length === 0 || description.trim().length === 0}
          className="nav-label border border-ink bg-ink px-6 py-3 text-bg transition-colors hover:bg-bg hover:text-ink disabled:opacity-50"
        >
          {busy ? "Submitting..." : "Submit request"}
        </button>
        <a
          href="/"
          className="nav-label border border-rule px-4 py-3 text-mid no-underline hover:border-ink hover:text-ink"
        >
          Cancel
        </a>
      </div>

      {error ? (
        <p className="meta border-l-2 border-error bg-rule/40 p-3 text-ink-2">
          {error}
        </p>
      ) : null}
    </form>
  );
}
