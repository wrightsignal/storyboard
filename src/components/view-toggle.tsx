"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Columns3, GitBranch, List } from "lucide-react";
import type { RoadmapView } from "@/lib/filters";

const ITEMS: Array<{ id: RoadmapView; label: string; Icon: typeof List }> = [
  { id: "kanban", label: "Board", Icon: Columns3 },
  { id: "timeline", label: "Timeline", Icon: GitBranch },
  { id: "list", label: "List", Icon: List },
];

export function ViewToggle({ active }: { active: RoadmapView }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  function setView(view: RoadmapView) {
    const params = new URLSearchParams(searchParams.toString());
    if (view === "kanban") params.delete("view");
    else params.set("view", view);
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/?${qs}` : "/", { scroll: false });
    });
  }

  return (
    <div
      role="tablist"
      aria-label="View"
      className="inline-flex items-center border border-rule bg-bg"
    >
      {ITEMS.map(({ id, label, Icon }) => {
        const selected = active === id;
        return (
          <button
            key={id}
            role="tab"
            aria-selected={selected}
            onClick={() => setView(id)}
            className={
              "nav-label flex items-center gap-2 px-3 py-2 transition-colors duration-brand " +
              (selected ? "bg-ink text-bg" : "text-ink-2 hover:bg-rule")
            }
          >
            <Icon size={14} strokeWidth={1.5} />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
