/**
 * Slugify a title into a URL-safe identifier.
 * Strips diacritics, lowercases, replaces non-alphanumerics with hyphens,
 * collapses repeats, trims edges.
 */
export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/**
 * Append a short stable hash suffix when slugs collide.
 * Caller passes `existing` (the set of taken slugs) and `seed` (a stable disambiguator,
 * e.g. an external id or uuid).
 */
export function uniqueSlug(
  base: string,
  existing: Set<string>,
  seed: string | number
): string {
  if (!existing.has(base)) return base;
  const tail = String(seed)
    .replace(/[^a-z0-9]/gi, "")
    .slice(0, 4)
    .toLowerCase()
    .padStart(4, "0");
  return `${base}-${tail}`;
}
