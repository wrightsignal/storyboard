import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";
import type { Database } from "./types";

/**
 * Anonymous, cookie-free Supabase client for public reads.
 *
 * Use this for SSR/ISR pages that only need public RLS-allowed data
 * (e.g. the roadmap kanban). It avoids the dynamic-rendering penalty
 * that comes from touching `cookies()` via `@supabase/ssr`.
 */
export function createPublicClient() {
  return createClient<Database>(env.supabase.url, env.supabase.anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
