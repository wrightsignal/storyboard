import Link from "next/link";
import { Plus } from "lucide-react";
import { fetchRoadmapItems } from "@/lib/queries";
import { ItemsTable } from "@/components/admin/items-table";

export const dynamic = "force-dynamic";

export default async function AdminItemsPage() {
  const items = await fetchRoadmapItems();

  return (
    <div>
      <div className="mb-block flex items-center justify-between">
        <div>
          <h2 className="mb-1">Items.</h2>
          <p className="text-mid">
            Manage the {items.length} item{items.length === 1 ? "" : "s"} on
            the public roadmap.
          </p>
        </div>
        <Link
          href="/admin/items/new"
          className="no-underline nav-label inline-flex items-center gap-2 border border-ink bg-ink px-4 py-2 text-bg transition-colors hover:bg-bg hover:text-ink"
        >
          <Plus size={14} strokeWidth={1.5} />
          New item
        </Link>
      </div>

      <ItemsTable items={items} />
    </div>
  );
}
