import Link from "next/link";
import { MessageSquare } from "lucide-react";
import type { RoadmapItemWithCounts } from "@/lib/supabase/types";
import { CategoryBadge, EffortBadge, PriorityBadge } from "./badges";
import { VoteButton } from "./vote-button";

export function ItemCard({
  item,
  voted,
  isAuthenticated,
}: {
  item: RoadmapItemWithCounts;
  voted: boolean;
  isAuthenticated: boolean;
}) {
  return (
    <div className="bg-bg border border-rule p-4 transition-colors duration-brand hover:border-ink">
      <div className="flex items-start justify-between gap-3">
        <Link
          href={`/item/${item.slug}`}
          className="no-underline flex-1 min-w-0"
        >
          <h3 className="text-base font-medium leading-snug font-mono">
            {item.title}
          </h3>
        </Link>
        <VoteButton
          itemId={item.id}
          initialCount={item.vote_count}
          initialVoted={voted}
          isAuthenticated={isAuthenticated}
        />
      </div>
      <Link
        href={`/item/${item.slug}`}
        className="no-underline block mt-3"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <CategoryBadge category={item.category} />
          <PriorityBadge priority={item.priority} />
          <EffortBadge effort={item.effort} />
        </div>
        {item.comment_count > 0 ? (
          <div className="mt-3 flex items-center gap-1 meta text-mid">
            <MessageSquare size={13} strokeWidth={1.5} />
            <span>
              {item.comment_count}{" "}
              {item.comment_count === 1 ? "comment" : "comments"}
            </span>
          </div>
        ) : null}
      </Link>
    </div>
  );
}
