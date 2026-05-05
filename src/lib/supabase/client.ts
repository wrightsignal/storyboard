"use client";

import { createBrowserClient } from "@supabase/ssr";
import { env } from "@/lib/env";
import type { Database } from "./types";

let _client: ReturnType<typeof createBrowserClient<Database>> | null = null;

/**
 * Browser-side Supabase client. Singleton per tab to share auth + realtime
 * subscriptions across components.
 */
export function createClient() {
  if (!_client) {
    _client = createBrowserClient<Database>(
      env.supabase.url,
      env.supabase.anonKey
    );
  }
  return _client;
}
