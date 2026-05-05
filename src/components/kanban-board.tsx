import { KANBAN_STATUSES, STATUS_LABEL } from "@/lib/labels";
import type { RoadmapItemWithCounts, RoadmapStatus } from "@/lib/supabase/types";
import { ItemCard } from "./item-card";

export function KanbanBoard({
  items,
  votedIds,
  isAuthenticated,
}: {
  items: RoadmapItemWithCounts[];
  votedIds: Set<string>;
  isAuthenticated: boolean;
}) {
  const grouped = new Map<RoadmapStatus, RoadmapItemWithCounts[]>();
  for (const status of KANBAN_STATUSES) grouped.set(status, []);

  for (const item of items) {
    if (item.status === "archived") continue;
    grouped.get(item.status)?.push(item);
  }

  // Sort each column by vote_count desc, then by title.
  grouped.forEach((list) => {
    list.sort((a: RoadmapItemWithCounts, b: RoadmapItemWithCounts) => {
      if (b.vote_count !== a.vote_count) return b.vote_count - a.vote_count;
      return a.title.localeCompare(b.title);
    });
  });

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
      {KANBAN_STATUSES.map((status) => {
        const list = grouped.get(status) ?? [];
        return (
          <section key={status} aria-label={STATUS_LABEL[status]}>
            <header className="mb-4 flex items-baseline justify-between border-b border-rule pb-2">
              <h2 className="nav-label">{STATUS_LABEL[status]}</h2>
              <span className="meta text-mid">{list.length}</span>
            </header>
            <div className="flex flex-col gap-3">
              {list.length === 0 ? (
                <p className="meta text-mid">Nothing here yet.</p>
              ) : (
                list.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    voted={votedIds.has(item.id)}
                    isAuthenticated={isAuthenticated}
                  />
                ))
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
