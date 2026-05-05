import type { RoadmapItemWithCounts } from "@/lib/supabase/types";
import { ItemCard } from "./item-card";

const FUTURE_BUCKET = "Future";

function compareQuarters(a: string, b: string): number {
  if (a === FUTURE_BUCKET) return 1;
  if (b === FUTURE_BUCKET) return -1;
  const reA = /Q(\d)\s+(\d{4})/.exec(a);
  const reB = /Q(\d)\s+(\d{4})/.exec(b);
  if (!reA || !reB) return a.localeCompare(b);
  const yearDiff = parseInt(reA[2], 10) - parseInt(reB[2], 10);
  if (yearDiff !== 0) return yearDiff;
  return parseInt(reA[1], 10) - parseInt(reB[1], 10);
}

export function TimelineView({
  items,
  votedIds,
  isAuthenticated,
}: {
  items: RoadmapItemWithCounts[];
  votedIds: Set<string>;
  isAuthenticated: boolean;
}) {
  const grouped = new Map<string, RoadmapItemWithCounts[]>();
  for (const item of items) {
    const key = item.target_quarter?.trim() || FUTURE_BUCKET;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(item);
  }

  const buckets = Array.from(grouped.keys()).sort(compareQuarters);

  if (buckets.length === 0) {
    return <p className="meta text-mid">No items match the current filters.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <div className="flex min-w-max gap-6">
        {buckets.map((bucket) => {
          const list = (grouped.get(bucket) ?? []).slice().sort((a, b) => {
            if (b.vote_count !== a.vote_count)
              return b.vote_count - a.vote_count;
            return a.title.localeCompare(b.title);
          });
          return (
            <section
              key={bucket}
              aria-label={bucket}
              className="w-[300px] shrink-0"
            >
              <header className="mb-4 flex items-baseline justify-between border-b border-rule pb-2">
                <h2 className="nav-label">{bucket}</h2>
                <span className="meta text-mid">{list.length}</span>
              </header>
              <div className="flex flex-col gap-3">
                {list.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    voted={votedIds.has(item.id)}
                    isAuthenticated={isAuthenticated}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
