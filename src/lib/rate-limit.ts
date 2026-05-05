import "server-only";
import { createClient } from "@/lib/supabase/server";

export const RATE_LIMITS = {
  comment: 12,
  vote: 60,
  feature_request: 4,
  watch: 60,
} as const;

export type RateLimitAction = keyof typeof RATE_LIMITS;

/**
 * Increments the per-user counter for `action` within the current minute.
 * Returns the new count or null if not authenticated.
 *
 * Caller compares against `RATE_LIMITS[action]`. If exceeded, fail the request
 * with a friendly message.
 */
export async function bumpRateLimit(
  action: RateLimitAction
): Promise<number | null> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("bump_rate_limit" as never, {
    p_action: action,
  } as never);
  if (error) {
    console.error("[bumpRateLimit]", error);
    return null;
  }
  return data as unknown as number;
}

/**
 * Convenience: bumps the counter, throws if exceeded.
 */
export async function enforceRateLimit(
  action: RateLimitAction
): Promise<{ ok: true } | { ok: false; message: string }> {
  const count = await bumpRateLimit(action);
  if (count == null) {
    return {
      ok: false,
      message: "You need to be signed in to perform this action.",
    };
  }
  if (count > RATE_LIMITS[action]) {
    return {
      ok: false,
      message:
        "You're going a bit fast. Wait a minute and try again — we cap actions to keep the roadmap healthy.",
    };
  }
  return { ok: true };
}
