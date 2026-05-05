import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { CATEGORY_LABEL } from "@/lib/labels";
import type {
  RoadmapCategory,
  RoadmapItemWithCounts,
  RoadmapStatus,
} from "@/lib/supabase/types";
import { EffortBadge, PriorityBadge, StatusBadge } from "./badges";
import { VoteButton } from "./vote-button";

const STATUS_ORDER: Record<RoadmapStatus, number> = {
  in_progress: 0,
  under_consideration: 1,
  planned: 2,
  shipped: 3,
  archived: 4,
};

export function ListView({
  items,
  votedIds,
  isAuthenticated,
}: {
  items: RoadmapItemWithCounts[];
  votedIds: Set<string>;
  isAuthenticated: boolean;
}) {
  const grouped = new Map<RoadmapCategory, RoadmapItemWithCounts[]>();
  for (const item of items) {
    if (!grouped.has(item.category)) grouped.set(item.category, []);
    grouped.get(item.category)!.push(item);
  }

  const categories = Array.from(grouped.keys()).sort((a, b) =>
    CATEGORY_LABEL[a].localeCompare(CATEGORY_LABEL[b])
  );

  if (categories.length === 0) {
    return <p className="meta text-mid">No items match the current filters.</p>;
  }

  return (
    <div className="space-y-block">
      {categories.map((category) => {
        const list = (grouped.get(category) ?? []).slice().sort((a, b) => {
          const so = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
          if (so !== 0) return so;
          if (b.vote_count !== a.vote_count)
            return b.vote_count - a.vote_count;
          return a.title.localeCompare(b.title);
        });

        return (
          <section key={category} aria-label={CATEGORY_LABEL[category]}>
            <header className="mb-3 flex items-baseline justify-between border-b border-rule pb-2">
              <h2 className="nav-label">{CATEGORY_LABEL[category]}</h2>
              <span className="meta text-mid">
                {list.length} {list.length === 1 ? "item" : "items"}
              </span>
            </header>
            <ul className="divide-y divide-rule">
              {list.map((item) => (
                <li
                  key={item.id}
                  className="grid grid-cols-12 items-center gap-3 py-3"
                >
                  <Link
                    href={`/item/${item.slug}`}
                    className="no-underline col-span-12 font-mono text-sm md:col-span-5"
                  >
                    {item.title}
                  </Link>
                  <span className="col-span-6 md:col-span-2">
                    <StatusBadge status={item.status} />
                  </span>
                  <span className="col-span-6 md:col-span-1">
                    <PriorityBadge priority={item.priority} />
                  </span>
                  <span className="col-span-4 md:col-span-1">
                    <EffortBadge effort={item.effort} />
                  </span>
                  <span className="col-span-4 md:col-span-1">
                    <VoteButton
                      itemId={item.id}
                      initialCount={item.vote_count}
                      initialVoted={votedIds.has(item.id)}
                      isAuthenticated={isAuthenticated}
                    />
                  </span>
                  <span className="col-span-4 flex items-center gap-1 md:col-span-2 meta text-mid">
                    <MessageSquare size={13} strokeWidth={1.5} />
                    {item.comment_count}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
