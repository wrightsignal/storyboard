import "server-only";
import { createPublicClient } from "@/lib/supabase/public";
import { createClient as createServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import type {
  Database,
  RoadmapItem,
  RoadmapItemWithCounts,
} from "@/lib/supabase/types";

export type DependencyLink = Pick<RoadmapItem, "id" | "slug" | "title" | "status">;

export type CommentRow = Database["public"]["Tables"]["comments"]["Row"];

export type CommentWithAuthor = CommentRow & {
  author: {
    id: string;
    display_name: string;
    avatar_url: string | null;
    is_admin: boolean;
  } | null;
};

/**
 * Fetch all non-archived roadmap items with vote/comment counts joined in.
 * Wraps the `get_items_with_counts` SQL function.
 *
 * Uses the anon client (no cookies) so the calling page can be ISR-eligible.
 * Returns an empty array (not an exception) if Supabase isn't configured yet
 * or the call fails — the UI shows an empty state in that case.
 */
export async function fetchRoadmapItems(): Promise<RoadmapItemWithCounts[]> {
  if (!isSupabaseConfigured()) return [];

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase.rpc("get_items_with_counts");

    if (error) {
      console.error("[fetchRoadmapItems]", error);
      return [];
    }

    return (data ?? []) as RoadmapItemWithCounts[];
  } catch (err) {
    console.error("[fetchRoadmapItems]", err);
    return [];
  }
}

/**
 * Look up a single roadmap item by slug along with vote/comment counts.
 * Returns null if not found.
 */
export async function fetchRoadmapItemBySlug(
  slug: string
): Promise<RoadmapItemWithCounts | null> {
  if (!isSupabaseConfigured()) return null;
  const items = await fetchRoadmapItems();
  return items.find((item) => item.slug === slug) ?? null;
}

/**
 * Fetch the dependencies and dependents for a given item id.
 * Returns two lists of lightweight item references.
 */
export async function fetchItemDependencies(itemId: string): Promise<{
  dependsOn: DependencyLink[];
  blockedBy: DependencyLink[];
  blocks: DependencyLink[];
}> {
  if (!isSupabaseConfigured()) {
    return { dependsOn: [], blockedBy: [], blocks: [] };
  }

  try {
    const supabase = createPublicClient();

    const [{ data: outgoing }, { data: incoming }] = await Promise.all([
      supabase
        .from("item_dependencies")
        .select(
          "depends_on:roadmap_items!item_dependencies_depends_on_id_fkey(id, slug, title, status)"
        )
        .eq("item_id", itemId),
      supabase
        .from("item_dependencies")
        .select(
          "item:roadmap_items!item_dependencies_item_id_fkey(id, slug, title, status)"
        )
        .eq("depends_on_id", itemId),
    ]);

    type Outgoing = { depends_on: DependencyLink | DependencyLink[] | null };
    type Incoming = { item: DependencyLink | DependencyLink[] | null };

    const flatten = <K extends string>(
      rows: unknown[] | null | undefined,
      key: K
    ): DependencyLink[] => {
      if (!rows) return [];
      const out: DependencyLink[] = [];
      for (const row of rows as Array<Record<string, unknown>>) {
        const value = row[key];
        if (Array.isArray(value)) {
          out.push(...(value as DependencyLink[]));
        } else if (value) {
          out.push(value as DependencyLink);
        }
      }
      return out;
    };

    const dependsOn = flatten(outgoing as Outgoing[] | null, "depends_on");
    const blocks = flatten(incoming as Incoming[] | null, "item");

    return {
      dependsOn,
      blockedBy: dependsOn.filter((d) => d.status !== "shipped"),
      blocks,
    };
  } catch (err) {
    console.error("[fetchItemDependencies]", err);
    return { dependsOn: [], blockedBy: [], blocks: [] };
  }
}

/**
 * Fetch all (non-hidden) comments for an item along with author profiles.
 */
export async function fetchCommentsForItem(
  itemId: string
): Promise<CommentWithAuthor[]> {
  if (!isSupabaseConfigured()) return [];

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("comments")
      .select(
        `
        *,
        author:user_profiles!comments_user_id_fkey(id, display_name, avatar_url, is_admin)
      `
      )
      .eq("item_id", itemId)
      .eq("is_hidden", false)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("[fetchCommentsForItem]", error);
      return [];
    }

    return (data ?? []) as unknown as CommentWithAuthor[];
  } catch (err) {
    console.error("[fetchCommentsForItem]", err);
    return [];
  }
}

/**
 * Returns the set of item ids that the current user has voted on.
 * Empty set if not authenticated or Supabase isn't configured.
 */
export async function fetchUserVotedItemIds(): Promise<Set<string>> {
  if (!isSupabaseConfigured()) return new Set();

  try {
    const supabase = createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return new Set();

    const { data } = await supabase
      .from("votes")
      .select("item_id")
      .eq("user_id", user.id);

    const set = new Set<string>();
    for (const row of (data ?? []) as Array<{ item_id: string }>) {
      set.add(row.item_id);
    }
    return set;
  } catch (err) {
    console.error("[fetchUserVotedItemIds]", err);
    return new Set();
  }
}

/**
 * Returns whether the current authenticated user has voted on the item
 * and whether they're watching it. Used to hydrate vote/watch buttons on SSR.
 */
export async function fetchUserItemState(
  itemId: string
): Promise<{ voted: boolean; watching: boolean }> {
  if (!isSupabaseConfigured()) return { voted: false, watching: false };

  try {
    const supabase = createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { voted: false, watching: false };

    const [{ data: vote }, { data: watch }] = await Promise.all([
      supabase
        .from("votes")
        .select("id")
        .eq("item_id", itemId)
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("item_watchers")
        .select("id")
        .eq("item_id", itemId)
        .eq("user_id", user.id)
        .maybeSingle(),
    ]);

    return { voted: vote != null, watching: watch != null };
  } catch (err) {
    console.error("[fetchUserItemState]", err);
    return { voted: false, watching: false };
  }
}
