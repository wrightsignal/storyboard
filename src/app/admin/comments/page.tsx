import { createClient } from "@/lib/supabase/server";
import { CommentModerationList } from "@/components/admin/comments-list";
import type { Database } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export default async function AdminCommentsPage() {
  const supabase = createClient();

  const { data } = await supabase
    .from("comments")
    .select(
      `
      *,
      author:user_profiles!comments_user_id_fkey(id, display_name, avatar_url, is_admin),
      item:roadmap_items!comments_item_id_fkey(id, slug, title)
    `
    )
    .order("created_at", { ascending: false })
    .limit(200);

  type Row = Database["public"]["Tables"]["comments"]["Row"] & {
    author: {
      id: string;
      display_name: string;
      avatar_url: string | null;
      is_admin: boolean;
    } | null;
    item: { id: string; slug: string; title: string } | null;
  };

  return (
    <div>
      <div className="mb-block">
        <h2 className="mb-1">Comments.</h2>
        <p className="text-mid">
          Pin, hide, or respond to comments. Hidden comments show as
          &ldquo;removed by moderator&rdquo; on the public site.
        </p>
      </div>

      <CommentModerationList comments={(data ?? []) as Row[]} />
    </div>
  );
}
