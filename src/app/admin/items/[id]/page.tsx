import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ItemForm } from "@/components/admin/item-form";
import type { Database } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export default async function EditItemPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();
  const { data } = await supabase
    .from("roadmap_items")
    .select("*")
    .eq("id", params.id)
    .maybeSingle();

  type Row = Database["public"]["Tables"]["roadmap_items"]["Row"];
  const item = data as Row | null;
  if (!item) notFound();

  return (
    <div>
      <Link
        href="/admin/items"
        className="no-underline meta mb-6 inline-flex items-center gap-1 text-mid hover:text-ink"
      >
        <ArrowLeft size={13} strokeWidth={1.5} />
        Back to items
      </Link>

      <h2 className="mb-block">Edit item.</h2>

      <ItemForm
        initial={{
          id: item.id,
          title: item.title,
          description: item.description,
          category: item.category,
          type: item.type,
          status: item.status,
          priority: item.priority,
          effort: item.effort,
          target_quarter: item.target_quarter,
          admin_notes: item.admin_notes,
          dependency_notes: item.dependency_notes,
        }}
      />
    </div>
  );
}
