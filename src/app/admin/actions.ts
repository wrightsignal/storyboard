"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { slugify, uniqueSlug } from "@/lib/slug";
import type {
  ItemType,
  RoadmapCategory,
  RoadmapEffort,
  RoadmapPriority,
  RoadmapStatus,
} from "@/lib/supabase/types";

async function requireAdmin() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required");
  const { data: profile } = await supabase
    .from("user_profiles")
    .select("is_admin")
    .eq("id", user.id)
    .maybeSingle();
  const isAdmin =
    (profile as { is_admin: boolean } | null)?.is_admin ?? false;
  if (!isAdmin) throw new Error("Admin required");
  return { supabase, userId: user.id };
}

// --------------------------------------------------------------------------
// Roadmap items
// --------------------------------------------------------------------------

export type ItemPayload = {
  id?: string;
  title: string;
  description: string;
  category: RoadmapCategory;
  type: ItemType | null;
  status: RoadmapStatus;
  priority: RoadmapPriority;
  effort: RoadmapEffort | null;
  target_quarter: string | null;
  admin_notes: string | null;
  dependency_notes: string | null;
};

export async function upsertItem(payload: ItemPayload): Promise<{
  ok: boolean;
  error?: string;
  slug?: string;
}> {
  try {
    const { supabase } = await requireAdmin();

    let slug: string;
    if (payload.id) {
      // existing item: keep its slug
      const { data: current } = await supabase
        .from("roadmap_items")
        .select("slug")
        .eq("id", payload.id)
        .maybeSingle();
      slug = (current as { slug: string } | null)?.slug ?? slugify(payload.title);
    } else {
      // new item: generate a unique slug
      const base = slugify(payload.title);
      const { data: existing } = await supabase
        .from("roadmap_items")
        .select("slug");
      const taken = new Set<string>(
        ((existing ?? []) as Array<{ slug: string }>).map((r) => r.slug)
      );
      slug = uniqueSlug(base, taken, Date.now());
    }

    const row = {
      title: payload.title,
      description: payload.description,
      category: payload.category,
      type: payload.type,
      status: payload.status,
      priority: payload.priority,
      effort: payload.effort,
      target_quarter: payload.target_quarter,
      admin_notes: payload.admin_notes,
      dependency_notes: payload.dependency_notes,
      slug,
    };

    if (payload.id) {
      const { error } = await supabase
        .from("roadmap_items")
        .update(row as never)
        .eq("id", payload.id);
      if (error) return { ok: false, error: error.message };
    } else {
      const { error } = await supabase
        .from("roadmap_items")
        .insert(row as never);
      if (error) return { ok: false, error: error.message };
    }

    revalidatePath("/");
    revalidatePath("/admin/items");
    revalidatePath(`/item/${slug}`);
    return { ok: true, slug };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function archiveItem(itemId: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase
      .from("roadmap_items")
      .update({ status: "archived" } as never)
      .eq("id", itemId);
    if (error) return { ok: false, error: error.message };
    revalidatePath("/");
    revalidatePath("/admin/items");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function bulkUpdateStatus(
  itemIds: string[],
  status: RoadmapStatus
): Promise<{ ok: boolean; error?: string }> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase
      .from("roadmap_items")
      .update({ status } as never)
      .in("id", itemIds);
    if (error) return { ok: false, error: error.message };
    revalidatePath("/");
    revalidatePath("/admin/items");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

// --------------------------------------------------------------------------
// Feature requests
// --------------------------------------------------------------------------

export async function approveRequest(requestId: string): Promise<{
  ok: boolean;
  error?: string;
  itemSlug?: string;
}> {
  try {
    const { supabase } = await requireAdmin();
    const { data: req } = await supabase
      .from("feature_requests")
      .select("id, title, description, category, status")
      .eq("id", requestId)
      .maybeSingle();

    type Req = {
      id: string;
      title: string;
      description: string;
      category: RoadmapCategory | null;
      status: string;
    };
    const r = req as Req | null;
    if (!r) return { ok: false, error: "Request not found" };
    if (r.status !== "pending")
      return { ok: false, error: "Request is not pending" };

    // Generate a unique slug for the new item
    const base = slugify(r.title);
    const { data: existing } = await supabase.from("roadmap_items").select("slug");
    const taken = new Set<string>(
      ((existing ?? []) as Array<{ slug: string }>).map((row) => row.slug)
    );
    const slug = uniqueSlug(base, taken, Date.now());

    const { data: created, error: insertError } = await supabase
      .from("roadmap_items")
      .insert({
        slug,
        title: r.title,
        description: r.description,
        category: r.category ?? "frontend",
        status: "under_consideration",
        priority: "medium",
      } as never)
      .select("id")
      .maybeSingle();
    if (insertError)
      return { ok: false, error: insertError.message };

    const itemId = (created as { id: string } | null)?.id;

    const { error: updateError } = await supabase
      .from("feature_requests")
      .update({
        status: "approved",
        merged_into_item_id: itemId ?? null,
      } as never)
      .eq("id", requestId);
    if (updateError) return { ok: false, error: updateError.message };

    revalidatePath("/");
    revalidatePath("/admin/requests");
    revalidatePath("/admin/items");
    return { ok: true, itemSlug: slug };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function mergeRequest(
  requestId: string,
  intoItemId: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase
      .from("feature_requests")
      .update({
        status: "merged",
        merged_into_item_id: intoItemId,
      } as never)
      .eq("id", requestId);
    if (error) return { ok: false, error: error.message };
    revalidatePath("/admin/requests");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function archiveRequest(
  requestId: string,
  response: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase
      .from("feature_requests")
      .update({
        status: "archived",
        admin_response: response.trim() || null,
      } as never)
      .eq("id", requestId);
    if (error) return { ok: false, error: error.message };
    revalidatePath("/admin/requests");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function respondToRequest(
  requestId: string,
  response: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase
      .from("feature_requests")
      .update({
        admin_response: response.trim() || null,
      } as never)
      .eq("id", requestId);
    if (error) return { ok: false, error: error.message };
    revalidatePath("/admin/requests");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

// --------------------------------------------------------------------------
// Comments
// --------------------------------------------------------------------------

export async function pinComment(
  commentId: string,
  pinned: boolean
): Promise<{ ok: boolean; error?: string }> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase
      .from("comments")
      .update({ is_pinned: pinned } as never)
      .eq("id", commentId);
    if (error) return { ok: false, error: error.message };
    revalidatePath("/admin/comments");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function hideComment(
  commentId: string,
  hidden: boolean
): Promise<{ ok: boolean; error?: string }> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase
      .from("comments")
      .update({ is_hidden: hidden } as never)
      .eq("id", commentId);
    if (error) return { ok: false, error: error.message };
    revalidatePath("/admin/comments");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
