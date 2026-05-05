import Link from "next/link";
import { ArrowUp, ListChecks, MessageSquare } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { fetchRoadmapItems } from "@/lib/queries";
import { CATEGORY_LABEL, STATUS_LABEL } from "@/lib/labels";
import type {
  RoadmapCategory,
  RoadmapItemWithCounts,
  RoadmapStatus,
} from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

async function getRequestStats() {
  const supabase = createClient();

  const [pending, total, recent] = await Promise.all([
    supabase
      .from("feature_requests")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase.from("feature_requests").select("*", { count: "exact", head: true }),
    supabase
      .from("feature_requests")
      .select("created_at")
      .gte(
        "created_at",
        new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString()
      ),
  ]);

  type Row = { created_at: string };
  const recentRows = (recent.data ?? []) as Row[];

  // Bucket by week (last 4 weeks)
  const weeks: number[] = [0, 0, 0, 0];
  const now = Date.now();
  for (const row of recentRows) {
    const ageDays = Math.floor(
      (now - new Date(row.created_at).getTime()) / (24 * 60 * 60 * 1000)
    );
    const bucket = Math.min(3, Math.floor(ageDays / 7));
    weeks[bucket] += 1;
  }
  // Reverse so oldest is left, newest is right
  weeks.reverse();

  return {
    pending: pending.count ?? 0,
    total: total.count ?? 0,
    weeks,
  };
}

export default async function AdminDashboard() {
  const [items, requestStats] = await Promise.all([
    fetchRoadmapItems(),
    getRequestStats(),
  ]);

  const statusCounts = countBy<RoadmapStatus>(items, (i) => i.status);
  const categoryCounts = countBy<RoadmapCategory>(items, (i) => i.category);
  const totalVotes = items.reduce((sum, i) => sum + i.vote_count, 0);
  const totalComments = items.reduce((sum, i) => sum + i.comment_count, 0);

  const topVoted = [...items]
    .sort((a, b) => b.vote_count - a.vote_count)
    .slice(0, 8);

  return (
    <div className="space-y-block">
      <div>
        <h2 className="mb-2">Overview.</h2>
        <p className="text-mid">
          A quick read on the roadmap and the request pipeline.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Total items" value={items.length} />
        <Stat
          label="Total votes"
          value={totalVotes}
          icon={<ArrowUp size={14} strokeWidth={1.5} />}
        />
        <Stat
          label="Total comments"
          value={totalComments}
          icon={<MessageSquare size={14} strokeWidth={1.5} />}
        />
        <Stat
          label="Pending requests"
          value={requestStats.pending}
          icon={<ListChecks size={14} strokeWidth={1.5} />}
          link="/admin/requests"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Panel title="Items by status">
          <DistributionList
            entries={Object.entries(statusCounts) as Array<[RoadmapStatus, number]>}
            label={(s) => STATUS_LABEL[s]}
            total={items.length}
          />
        </Panel>
        <Panel title="Items by category">
          <DistributionList
            entries={
              Object.entries(categoryCounts) as Array<[RoadmapCategory, number]>
            }
            label={(c) => CATEGORY_LABEL[c]}
            total={items.length}
          />
        </Panel>
      </div>

      <Panel title="Requests over the last 4 weeks">
        <Sparkline values={requestStats.weeks} />
        <p className="meta mt-2 text-mid">
          Total in the last 28 days: {requestStats.weeks.reduce((s, n) => s + n, 0)}
        </p>
      </Panel>

      <Panel title="Top voted items">
        {topVoted.length === 0 ? (
          <p className="meta text-mid">No items yet.</p>
        ) : (
          <ul className="divide-y divide-rule">
            {topVoted.map((item: RoadmapItemWithCounts) => (
              <li
                key={item.id}
                className="flex items-center justify-between py-2"
              >
                <Link
                  href={`/item/${item.slug}`}
                  className="no-underline truncate font-mono text-sm"
                >
                  {item.title}
                </Link>
                <span className="meta inline-flex items-center gap-1 text-mid">
                  <ArrowUp size={13} strokeWidth={1.5} />
                  {item.vote_count}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

function countBy<K extends string>(
  items: RoadmapItemWithCounts[],
  key: (item: RoadmapItemWithCounts) => K
): Record<K, number> {
  const out = {} as Record<K, number>;
  for (const item of items) {
    const k = key(item);
    out[k] = (out[k] ?? 0) + 1;
  }
  return out;
}

function Stat({
  label,
  value,
  icon,
  link,
}: {
  label: string;
  value: number;
  icon?: React.ReactNode;
  link?: string;
}) {
  const inner = (
    <div className="border border-rule bg-bg p-4 transition-colors hover:border-ink">
      <p className="meta flex items-center gap-1 text-mid">
        {icon} {label}
      </p>
      <p className="mt-1 font-mono text-2xl">{value}</p>
    </div>
  );
  return link ? (
    <Link href={link} className="no-underline block">
      {inner}
    </Link>
  ) : (
    inner
  );
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border border-rule bg-bg">
      <header className="border-b border-rule px-4 py-3">
        <h3 className="nav-label">{title}</h3>
      </header>
      <div className="p-4">{children}</div>
    </section>
  );
}

function DistributionList<K extends string>({
  entries,
  label,
  total,
}: {
  entries: Array<[K, number]>;
  label: (k: K) => string;
  total: number;
}) {
  const sorted = entries.slice().sort((a, b) => b[1] - a[1]);
  return (
    <ul className="space-y-2">
      {sorted.map(([key, count]) => {
        const pct = total === 0 ? 0 : Math.round((count / total) * 100);
        return (
          <li key={key}>
            <div className="flex items-center justify-between meta">
              <span>{label(key)}</span>
              <span className="text-mid">
                {count} · {pct}%
              </span>
            </div>
            <div className="mt-1 h-1 bg-rule">
              <div
                className="h-full bg-ink"
                style={{ width: `${pct}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Sparkline({ values }: { values: number[] }) {
  const max = Math.max(1, ...values);
  return (
    <div className="flex items-end gap-2 h-16">
      {values.map((v, i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-1">
          <div
            className="w-full bg-ink"
            style={{ height: `${(v / max) * 100}%`, minHeight: 2 }}
            title={`${v} requests`}
          />
          <span className="meta text-mid">w{values.length - i}</span>
        </div>
      ))}
    </div>
  );
}
