/**
 * Seed script for ProcessGraph Roadmap.
 *
 * Reads `seed/items.ts` and upserts rows into `public.roadmap_items` keyed on slug.
 * Idempotent: running it again updates fields by slug match without duplicating.
 *
 * Usage:
 *   npm run seed
 *
 * Requires:
 *   - NEXT_PUBLIC_SUPABASE_URL
 *   - SUPABASE_SERVICE_ROLE_KEY
 *
 * Loads .env.local automatically.
 */
import { config as loadEnv } from "dotenv";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { SEED_ITEMS, type SeedItem } from "../seed/items";
import { slugify, uniqueSlug } from "../src/lib/slug";
import type { Database } from "../src/lib/supabase/types";

loadEnv({ path: path.resolve(process.cwd(), ".env.local") });
loadEnv();

function abort(message: string): never {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
  abort(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Copy .env.example to .env.local and fill it in."
  );
}

const supabase = createClient<Database>(url, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function buildDescription(item: SeedItem): string {
  return item.notes;
}

function initialStatus(
  item: SeedItem
): Database["public"]["Enums"]["roadmap_status"] {
  return item.priority === "critical" ? "under_consideration" : "planned";
}

async function main() {
  console.log(`\nSeeding ${SEED_ITEMS.length} roadmap items...\n`);

  const taken = new Set<string>();
  const rows = SEED_ITEMS.map((item) => {
    const base = slugify(item.title);
    const slug = uniqueSlug(base, taken, item.externalId);
    taken.add(slug);

    return {
      slug,
      title: item.title,
      description: buildDescription(item),
      category: item.category,
      type: item.type,
      status: initialStatus(item),
      priority: item.priority,
      effort: item.effort,
      target_quarter: null as string | null,
      sort_order: item.externalId,
      admin_notes: null as string | null,
      dependency_notes: item.dependencyNotes,
    };
  });

  // Upsert in a single round trip on the unique `slug` constraint.
  const { error, count } = await supabase
    .from("roadmap_items")
    .upsert(rows, { onConflict: "slug", count: "exact" });

  if (error) {
    abort(`Seed failed: ${error.message}`);
  }

  console.log(`✓ Upserted ${count ?? rows.length} items.\n`);

  // Sanity print: counts by status / category
  const { data: all } = await supabase
    .from("roadmap_items")
    .select("status, category");

  if (all) {
    const byStatus = new Map<string, number>();
    const byCategory = new Map<string, number>();
    for (const row of all) {
      byStatus.set(row.status, (byStatus.get(row.status) ?? 0) + 1);
      byCategory.set(row.category, (byCategory.get(row.category) ?? 0) + 1);
    }
    console.log("By status:", Object.fromEntries(byStatus));
    console.log("By category:", Object.fromEntries(byCategory));
  }
}

main().catch((err) => abort(err instanceof Error ? err.message : String(err)));
