"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CATEGORY_LABEL,
  EFFORT_LABEL,
  PRIORITY_LABEL,
  STATUS_LABEL,
  TYPE_LABEL,
} from "@/lib/labels";
import type {
  ItemType,
  RoadmapCategory,
  RoadmapEffort,
  RoadmapPriority,
  RoadmapStatus,
} from "@/lib/supabase/types";
import { upsertItem, type ItemPayload } from "@/app/admin/actions";

const CATEGORY_OPTIONS = Object.keys(CATEGORY_LABEL) as RoadmapCategory[];
const STATUS_OPTIONS = Object.keys(STATUS_LABEL) as RoadmapStatus[];
const PRIORITY_OPTIONS = Object.keys(PRIORITY_LABEL) as RoadmapPriority[];
const EFFORT_OPTIONS = Object.keys(EFFORT_LABEL) as RoadmapEffort[];
const TYPE_OPTIONS = Object.keys(TYPE_LABEL) as ItemType[];

type Initial = ItemPayload;

export function ItemForm({ initial }: { initial?: Initial }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const [form, setForm] = useState<ItemPayload>({
    id: initial?.id,
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    category: initial?.category ?? "frontend",
    type: initial?.type ?? null,
    status: initial?.status ?? "under_consideration",
    priority: initial?.priority ?? "medium",
    effort: initial?.effort ?? null,
    target_quarter: initial?.target_quarter ?? null,
    admin_notes: initial?.admin_notes ?? null,
    dependency_notes: initial?.dependency_notes ?? null,
  });

  function update<K extends keyof ItemPayload>(key: K, value: ItemPayload[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (form.title.trim().length === 0) {
      setError("Title is required.");
      return;
    }
    setBusy(true);
    const result = await upsertItem({
      ...form,
      title: form.title.trim(),
      description: form.description,
      target_quarter: form.target_quarter?.trim() || null,
      admin_notes: form.admin_notes?.trim() || null,
      dependency_notes: form.dependency_notes?.trim() || null,
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.error ?? "Save failed");
      return;
    }
    startTransition(() => {
      router.push("/admin/items");
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-block max-w-prose">
      <Field label="Title" required>
        <input
          type="text"
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
          required
          disabled={busy}
          className={inputCls}
        />
      </Field>

      <Field label="Description (markdown)">
        <textarea
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          rows={6}
          disabled={busy}
          className={inputCls + " font-mono text-sm"}
        />
      </Field>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field label="Status">
          <select
            value={form.status}
            onChange={(e) => update("status", e.target.value as RoadmapStatus)}
            disabled={busy}
            className={inputCls}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Category">
          <select
            value={form.category}
            onChange={(e) =>
              update("category", e.target.value as RoadmapCategory)
            }
            disabled={busy}
            className={inputCls}
          >
            {CATEGORY_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Priority">
          <select
            value={form.priority}
            onChange={(e) =>
              update("priority", e.target.value as RoadmapPriority)
            }
            disabled={busy}
            className={inputCls}
          >
            {PRIORITY_OPTIONS.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABEL[p]}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Effort">
          <select
            value={form.effort ?? ""}
            onChange={(e) =>
              update(
                "effort",
                e.target.value === "" ? null : (e.target.value as RoadmapEffort)
              )
            }
            disabled={busy}
            className={inputCls}
          >
            <option value="">TBD</option>
            {EFFORT_OPTIONS.map((eff) => (
              <option key={eff} value={eff}>
                {EFFORT_LABEL[eff]}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Type">
          <select
            value={form.type ?? ""}
            onChange={(e) =>
              update(
                "type",
                e.target.value === "" ? null : (e.target.value as ItemType)
              )
            }
            disabled={busy}
            className={inputCls}
          >
            <option value="">None</option>
            {TYPE_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {TYPE_LABEL[t]}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Target quarter (e.g. Q3 2026)">
          <input
            type="text"
            value={form.target_quarter ?? ""}
            onChange={(e) => update("target_quarter", e.target.value)}
            placeholder="Q3 2026"
            disabled={busy}
            className={inputCls}
          />
        </Field>
      </div>

      <Field label="Admin notes (markdown)">
        <textarea
          value={form.admin_notes ?? ""}
          onChange={(e) => update("admin_notes", e.target.value)}
          rows={4}
          placeholder="Public-facing update from the team..."
          disabled={busy}
          className={inputCls + " font-mono text-sm"}
        />
      </Field>

      <Field label="Dependency notes">
        <textarea
          value={form.dependency_notes ?? ""}
          onChange={(e) => update("dependency_notes", e.target.value)}
          rows={2}
          placeholder="Free-form notes on what this depends on..."
          disabled={busy}
          className={inputCls + " font-mono text-sm"}
        />
      </Field>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={busy}
          className="nav-label border border-ink bg-ink px-6 py-2 text-bg hover:bg-bg hover:text-ink disabled:opacity-50"
        >
          {busy ? "Saving..." : initial?.id ? "Save changes" : "Create item"}
        </button>
        <a
          href="/admin/items"
          className="nav-label border border-rule px-4 py-2 text-mid no-underline hover:border-ink hover:text-ink"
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

const inputCls =
  "w-full border border-rule bg-bg px-3 py-2 text-sm focus:border-ink focus:outline-none disabled:opacity-50";

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="meta mb-1 block text-mid">
        {label}
        {required ? " *" : ""}
      </span>
      {children}
    </label>
  );
}
