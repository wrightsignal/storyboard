"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { SessionUser } from "@/lib/auth";
import type { CommentWithAuthor } from "@/lib/queries";
import { createClient } from "@/lib/supabase/client";
import { CommentForm } from "./comment-form";
import { CommentItem } from "./comment-item";

export function CommentThread({
  itemId,
  initialComments,
  user,
}: {
  itemId: string;
  initialComments: CommentWithAuthor[];
  user: SessionUser | null;
}) {
  const supabase = createClient();
  const router = useRouter();
  const [comments] = useState(initialComments);
  const [, startTransition] = useTransition();

  // Subscribe to new comments and refresh from the server when changes hit.
  // We refresh rather than mutating local state directly so the author profile
  // join stays consistent with what SSR produced.
  useEffect(() => {
    const channel = supabase
      .channel(`comments:${itemId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "comments",
          filter: `item_id=eq.${itemId}`,
        },
        () => {
          startTransition(() => router.refresh());
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [itemId, router, supabase]);

  // Group comments into top-level + replies (one level deep)
  const topLevel = comments.filter((c) => !c.parent_id);
  const repliesByParent = new Map<string, CommentWithAuthor[]>();
  for (const c of comments) {
    if (c.parent_id) {
      const list = repliesByParent.get(c.parent_id) ?? [];
      list.push(c);
      repliesByParent.set(c.parent_id, list);
    }
  }

  // Sort: pinned first, then newest first
  topLevel.sort((a, b) => {
    if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
  for (const replies of repliesByParent.values()) {
    replies.sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
  }

  return (
    <section>
      <header className="mb-4 flex items-baseline justify-between">
        <h2 className="nav-label text-mid">
          Discussion
          {comments.length > 0 ? (
            <span className="ml-2 text-mid">({comments.length})</span>
          ) : null}
        </h2>
      </header>

      {user ? (
        <div className="mb-block">
          <CommentForm
            itemId={itemId}
            userId={user.id}
            isAdmin={user.isAdmin}
          />
        </div>
      ) : (
        <div className="mb-block border border-rule bg-bg p-4">
          <p className="text-ink-2">
            <Link href={`/login?next=${encodeURIComponent(`/item/${itemId}`)}`}>
              Sign in
            </Link>{" "}
            to vote, watch, and join the discussion.
          </p>
        </div>
      )}

      {topLevel.length === 0 ? (
        <p className="meta text-mid">
          No comments yet. Be the first to share your perspective.
        </p>
      ) : (
        <div>
          {topLevel.map((c) => (
            <CommentItem
              key={c.id}
              comment={c}
              replies={repliesByParent.get(c.id) ?? []}
              itemId={itemId}
              user={user}
            />
          ))}
        </div>
      )}
    </section>
  );
}
