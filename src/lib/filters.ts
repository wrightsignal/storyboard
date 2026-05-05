import type {
  RoadmapCategory,
  RoadmapItemWithCounts,
  RoadmapPriority,
  RoadmapStatus,
} from "@/lib/supabase/types";
import { CATEGORY_LABEL, PRIORITY_LABEL, STATUS_LABEL } from "@/lib/labels";

export type RoadmapView = "kanban" | "timeline" | "list";
export const VIEW_LABEL: Record<RoadmapView, string> = {
  kanban: "Board",
  timeline: "Timeline",
  list: "List",
};

const ALL_CATEGORIES = Object.keys(CATEGORY_LABEL) as RoadmapCategory[];
const ALL_STATUSES = Object.keys(STATUS_LABEL) as RoadmapStatus[];
const ALL_PRIORITIES = Object.keys(PRIORITY_LABEL) as RoadmapPriority[];

export type Filters = {
  view: RoadmapView;
  categories: RoadmapCategory[];
  statuses: RoadmapStatus[];
  priorities: RoadmapPriority[];
  q: string;
};

export type RawSearchParams = Record<string, string | string[] | undefined>;

function parseList<T extends string>(
  raw: string | string[] | undefined,
  allowed: readonly T[]
): T[] {
  if (!raw) return [];
  const flat = Array.isArray(raw) ? raw.join(",") : raw;
  const set = new Set<T>();
  for (const part of flat.split(",")) {
    const value = part.trim().toLowerCase();
    if (allowed.includes(value as T)) set.add(value as T);
  }
  return Array.from(set);
}

function parseView(raw: string | string[] | undefined): RoadmapView {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (value === "timeline" || value === "list") return value;
  return "kanban";
}

export function parseFilters(searchParams: RawSearchParams): Filters {
  const q = (Array.isArray(searchParams.q) ? searchParams.q[0] : searchParams.q) ?? "";
  return {
    view: parseView(searchParams.view),
    categories: parseList(searchParams.cat, ALL_CATEGORIES),
    statuses: parseList(searchParams.status, ALL_STATUSES),
    priorities: parseList(searchParams.priority, ALL_PRIORITIES),
    q: q.trim(),
  };
}

export function applyFilters(
  items: RoadmapItemWithCounts[],
  filters: Filters
): RoadmapItemWithCounts[] {
  const q = filters.q.toLowerCase();
  return items.filter((item) => {
    if (filters.categories.length && !filters.categories.includes(item.category))
      return false;
    if (filters.statuses.length && !filters.statuses.includes(item.status))
      return false;
    if (filters.priorities.length && !filters.priorities.includes(item.priority))
      return false;
    if (q.length > 0) {
      const haystack = `${item.title}\n${item.description}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

/**
 * Serialize active filters into a query string. View is omitted when default.
 * Used by the view toggle to preserve filters when switching views.
 */
export function buildQueryString(filters: Filters): string {
  const params = new URLSearchParams();
  if (filters.view !== "kanban") params.set("view", filters.view);
  if (filters.categories.length) params.set("cat", filters.categories.join(","));
  if (filters.statuses.length) params.set("status", filters.statuses.join(","));
  if (filters.priorities.length)
    params.set("priority", filters.priorities.join(","));
  if (filters.q.length) params.set("q", filters.q);
  const s = params.toString();
  return s ? `?${s}` : "";
}

export function hasActiveFilters(filters: Filters): boolean {
  return (
    filters.categories.length > 0 ||
    filters.statuses.length > 0 ||
    filters.priorities.length > 0 ||
    filters.q.length > 0
  );
}
