import { createClient } from "@/lib/supabase/server";
import { RequestsList } from "@/components/admin/requests-list";
import type { Database } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export default async function AdminRequestsPage() {
  const supabase = createClient();

  const { data: requests } = await supabase
    .from("feature_requests")
    .select(
      `
      *,
      author:user_profiles!feature_requests_user_id_fkey(id, display_name, avatar_url),
      merged_into:roadmap_items!feature_requests_merged_into_item_id_fkey(id, slug, title)
    `
    )
    .order("created_at", { ascending: false });

  const { data: items } = await supabase
    .from("roadmap_items")
    .select("id, title, slug")
    .neq("status", "archived")
    .order("title");

  type Item = Pick<
    Database["public"]["Tables"]["roadmap_items"]["Row"],
    "id" | "title" | "slug"
  >;

  return (
    <div>
      <div className="mb-block">
        <h2 className="mb-1">Requests.</h2>
        <p className="text-mid">
          Triage feature requests as they come in. Approve to promote onto
          the public roadmap, merge into an existing item, or archive.
        </p>
      </div>

      <RequestsList
        requests={(requests ?? []) as never[]}
        items={(items ?? []) as Item[]}
      />
    </div>
  );
}
