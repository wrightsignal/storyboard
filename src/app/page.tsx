import {
  fetchRoadmapItems,
  fetchUserVotedItemIds,
} from "@/lib/queries";
import { getSessionUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { applyFilters, parseFilters, type RawSearchParams } from "@/lib/filters";
import { KanbanBoard } from "@/components/kanban-board";
import { TimelineView } from "@/components/timeline-view";
import { ListView } from "@/components/list-view";
import { FilterBar } from "@/components/filter-bar";
import { ViewToggle } from "@/components/view-toggle";
import { RecentlyShipped } from "@/components/recently-shipped";

export default async function Home({
  searchParams,
}: {
  searchParams: RawSearchParams;
}) {
  const [allItems, user, votedIds] = await Promise.all([
    fetchRoadmapItems(),
    getSessionUser(),
    fetchUserVotedItemIds(),
  ]);
  const filters = parseFilters(searchParams);
  const visible = applyFilters(allItems, filters);
  const configured = isSupabaseConfigured();
  const isAuthed = user != null;

  return (
    <div className="mx-auto max-w-shell px-6 py-12 md:py-16">
      <header className="mb-block max-w-prose">
        <p className="meta mb-3 text-mid">ProcessGraph / Roadmap</p>
        <h1 className="mb-4 text-balance">See what we&apos;re building.</h1>
        <p className="text-lg text-ink-2">
          A living, interactive view of where ProcessGraph is, where it&apos;s
          going, and what your feedback is shaping.
        </p>
      </header>

      {!configured ? (
        <ConfigEmptyState />
      ) : allItems.length === 0 ? (
        <DataEmptyState />
      ) : (
        <>
          <RecentlyShipped items={allItems} />

          <div className="mb-block flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <h2 className="nav-label text-mid">
              {visible.length} of {allItems.length} items
            </h2>
            <ViewToggle active={filters.view} />
          </div>

          <div className="mb-block">
            <FilterBar
              initialQ={filters.q}
              initialCategories={filters.categories}
              initialStatuses={filters.statuses}
              initialPriorities={filters.priorities}
            />
          </div>

          {filters.view === "kanban" ? (
            <KanbanBoard
              items={visible}
              votedIds={votedIds}
              isAuthenticated={isAuthed}
            />
          ) : filters.view === "timeline" ? (
            <TimelineView
              items={visible}
              votedIds={votedIds}
              isAuthenticated={isAuthed}
            />
          ) : (
            <ListView
              items={visible}
              votedIds={votedIds}
              isAuthenticated={isAuthed}
            />
          )}
        </>
      )}
    </div>
  );
}

function ConfigEmptyState() {
  return (
    <section className="border border-rule bg-bg p-6">
      <h2 className="mb-3">Almost there.</h2>
      <p className="text-ink-2">
        Supabase isn&apos;t configured yet. Copy{" "}
        <code className="font-mono text-sm">.env.example</code> to{" "}
        <code className="font-mono text-sm">.env.local</code>, fill in your
        Supabase project URL and anon key, then run the migrations and seed
        script:
      </p>
      <pre className="mt-4 overflow-x-auto bg-rule p-4 text-sm font-mono">
        {"npm run db:push\nnpm run seed"}
      </pre>
    </section>
  );
}

function DataEmptyState() {
  return (
    <section className="border border-rule bg-bg p-6">
      <h2 className="mb-3">No items yet.</h2>
      <p className="text-ink-2">
        The database is reachable but empty. Run{" "}
        <code className="font-mono text-sm">npm run seed</code> to populate
        the backlog.
      </p>
    </section>
  );
}
