/**
 * Public env reader. Returns a sentinel value rather than throwing at module-load
 * so server pages can degrade gracefully (render an empty state) when Supabase env
 * isn't configured yet — useful for the initial deploy and for `next build` in CI.
 */
export const env = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  },
};

export function isSupabaseConfigured(): boolean {
  return env.supabase.url.length > 0 && env.supabase.anonKey.length > 0;
}
