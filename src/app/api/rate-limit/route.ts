import { NextResponse, type NextRequest } from "next/server";
import {
  enforceRateLimit,
  RATE_LIMITS,
  type RateLimitAction,
} from "@/lib/rate-limit";

const ALLOWED = new Set<RateLimitAction>([
  "comment",
  "vote",
  "feature_request",
  "watch",
]);

/**
 * Lightweight client-callable rate limit check.
 * Posted before mutation actions; returns 429 on exceeded so the UI
 * can surface a friendly message.
 *
 * Body: { action: keyof RATE_LIMITS }
 */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as {
    action?: string;
  } | null;
  const action = body?.action as RateLimitAction | undefined;
  if (!action || !ALLOWED.has(action)) {
    return NextResponse.json(
      { ok: false, message: "Invalid action" },
      { status: 400 }
    );
  }

  const result = await enforceRateLimit(action);
  if (!result.ok) {
    return NextResponse.json(result, { status: 429 });
  }
  return NextResponse.json({ ok: true, cap: RATE_LIMITS[action] });
}
