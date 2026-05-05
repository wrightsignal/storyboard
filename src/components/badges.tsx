import {
  CATEGORY_LABEL,
  EFFORT_LABEL,
  PRIORITY_LABEL,
  PRIORITY_TOKEN,
  STATUS_LABEL,
  STATUS_TOKEN,
} from "@/lib/labels";
import type {
  RoadmapCategory,
  RoadmapEffort,
  RoadmapPriority,
  RoadmapStatus,
} from "@/lib/supabase/types";

/**
 * Brand chip — light-gray background with a left-border accent of a status color.
 * Per Frew Works rules: never use status colors as filled backgrounds.
 */
function Chip({
  token,
  children,
  title,
}: {
  token: string;
  children: React.ReactNode;
  title?: string;
}) {
  return (
    <span
      className="meta inline-flex items-center gap-1.5 bg-rule pl-2 pr-2.5 py-0.5 text-ink-2"
      style={{ borderLeft: `2px solid var(--color-${token})` }}
      title={title}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: RoadmapStatus }) {
  return (
    <Chip token={STATUS_TOKEN[status]} title={`Status: ${STATUS_LABEL[status]}`}>
      {STATUS_LABEL[status]}
    </Chip>
  );
}

export function PriorityBadge({ priority }: { priority: RoadmapPriority }) {
  return (
    <Chip
      token={PRIORITY_TOKEN[priority]}
      title={`Priority: ${PRIORITY_LABEL[priority]}`}
    >
      {PRIORITY_LABEL[priority]}
    </Chip>
  );
}

export function CategoryBadge({ category }: { category: RoadmapCategory }) {
  return (
    <span
      className="meta inline-flex items-center bg-bg border border-rule px-2 py-0.5 text-mid"
      title={`Category: ${CATEGORY_LABEL[category]}`}
    >
      {CATEGORY_LABEL[category]}
    </span>
  );
}

export function EffortBadge({ effort }: { effort: RoadmapEffort | null }) {
  return (
    <span
      className="meta inline-flex items-center bg-bg border border-rule px-2 py-0.5 text-mid"
      title={effort ? `Effort: ${EFFORT_LABEL[effort]}` : "Effort: TBD"}
    >
      {effort ? EFFORT_LABEL[effort] : "TBD"}
    </span>
  );
}
