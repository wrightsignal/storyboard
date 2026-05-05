import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { fetchRoadmapItems } from "@/lib/queries";
import { CATEGORY_LABEL } from "@/lib/labels";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Shipped · ProcessGraph Roadmap",
  description: "Everything ProcessGraph has shipped, in reverse-chronological order.",
};

function formatDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function ChangelogPage() {
  const items = await fetchRoadmapItems();
  const shipped = items
    .filter((item) => item.status === "shipped")
    .sort((a, b) => {
      const aDate = a.shipped_at ?? a.updated_at;
      const bDate = b.shipped_at ?? b.updated_at;
      return new Date(bDate).getTime() - new Date(aDate).getTime();
    });

  return (
    <div className="mx-auto max-w-prose px-6 py-12 md:py-16">
      <header className="mb-block">
        <p className="meta mb-3 text-mid">ProcessGraph / Shipped</p>
        <h1 className="mb-4">Shipped.</h1>
        <p className="text-lg text-ink-2">
          Every roadmap item that&apos;s gone live, newest first.
        </p>
      </header>

      {shipped.length === 0 ? (
        <p className="meta text-mid">
          Nothing has shipped yet. Check back soon.
        </p>
      ) : (
        <ul className="divide-y divide-rule">
          {shipped.map((item) => (
            <li key={item.id} className="py-5">
              <Link
                href={`/item/${item.slug}`}
                className="no-underline group"
              >
                <div className="mb-1 flex items-center gap-2">
                  <CheckCircle2
                    size={14}
                    strokeWidth={1.5}
                    className="text-success"
                  />
                  <span className="meta text-mid">
                    {formatDate(item.shipped_at ?? item.updated_at)} ·{" "}
                    {CATEGORY_LABEL[item.category]}
                  </span>
                </div>
                <h2 className="font-mono text-base font-medium text-ink transition-colors group-hover:text-ink-2">
                  {item.title}
                </h2>
                {item.admin_notes ? (
                  <p className="mt-2 text-sm text-ink-2 line-clamp-2">
                    {item.admin_notes}
                  </p>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
