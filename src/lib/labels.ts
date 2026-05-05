import type {
  ItemType,
  RoadmapCategory,
  RoadmapEffort,
  RoadmapPriority,
  RoadmapStatus,
} from "@/lib/supabase/types";

export const CATEGORY_LABEL: Record<RoadmapCategory, string> = {
  backend: "Backend",
  multi_tenancy: "Multi-Tenancy & Auth",
  processes: "Processes",
  experiments: "Experiments",
  frontend: "Frontend",
  org_people_tools: "Org, People & Tools",
  documentation: "Documentation",
  feedback_loops: "Feedback Loops",
};

export const STATUS_LABEL: Record<RoadmapStatus, string> = {
  under_consideration: "Under Consideration",
  planned: "Planned",
  in_progress: "In Progress",
  shipped: "Shipped",
  archived: "Archived",
};

/** Brand status color tokens (left-border accent on light chips) */
export const STATUS_TOKEN: Record<RoadmapStatus, string> = {
  under_consideration: "neutral",
  planned: "neutral",
  in_progress: "info",
  shipped: "success",
  archived: "neutral",
};

export const PRIORITY_LABEL: Record<RoadmapPriority, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

export const PRIORITY_TOKEN: Record<RoadmapPriority, string> = {
  critical: "error",
  high: "warning",
  medium: "neutral",
  low: "neutral",
};

export const EFFORT_LABEL: Record<RoadmapEffort, string> = {
  xs: "XS",
  s: "S",
  m: "M",
  l: "L",
  xl: "XL",
};

export const TYPE_LABEL: Record<ItemType, string> = {
  sprint: "Sprint",
  feature: "Feature",
  cleanup: "Cleanup",
};

/**
 * Display order for kanban columns. Archived is intentionally hidden from public view.
 */
export const KANBAN_STATUSES: RoadmapStatus[] = [
  "under_consideration",
  "planned",
  "in_progress",
  "shipped",
];
