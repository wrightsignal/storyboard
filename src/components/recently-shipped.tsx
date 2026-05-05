import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import type { RoadmapItemWithCounts } from "@/lib/supabase/types";
import { CATEGORY_LABEL } from "@/lib/labels";

function formatDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function RecentlyShipped({
  items,
}: {
  items: RoadmapItemWithCounts[];
}) {
  const shipped = items
    .filter((item) => item.status === "shipped")
    .sort((a, b) => {
      const aDate = a.shipped_at ?? a.updated_at;
      const bDate = b.shipped_at ?? b.updated_at;
      return new Date(bDate).getTime() - new Date(aDate).getTime();
    })
    .slice(0, 10);

  if (shipped.length === 0) return null;

  return (
    <section
      aria-label="Recently shipped"
      className="mb-block border border-rule bg-bg"
    >
      <header className="flex items-center gap-2 border-b border-rule px-4 py-3">
        <CheckCircle2 size={16} strokeWidth={1.5} className="text-success" />
        <h2 className="nav-label">Recently shipped</h2>
      </header>
      <ul className="divide-y divide-rule">
        {shipped.map((item) => (
          <li key={item.id}>
            <Link
              href={`/item/${item.slug}`}
              className="no-underline flex items-center justify-between gap-4 px-4 py-3 transition-colors duration-brand hover:bg-rule/40"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-mono text-sm">{item.title}</p>
                <p className="meta text-mid">
                  {CATEGORY_LABEL[item.category]}
                </p>
              </div>
              <span className="meta shrink-0 text-mid">
                {formatDate(item.shipped_at ?? item.updated_at)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
