import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  buildEmail,
  getFromAddress,
  getResend,
  type OutboxRow,
} from "@/lib/notifications";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const BATCH_SIZE = 25;
const MAX_ATTEMPTS = 3;

/**
 * Drains the notification outbox: fetches up to BATCH_SIZE unsent rows,
 * sends each via Resend, and marks them sent (or records the error).
 *
 * Trigger this from a Vercel Cron (every minute) or hit it manually.
 *
 * Auth: requires the `Authorization: Bearer <NOTIFICATIONS_DISPATCH_SECRET>` header.
 * Set NOTIFICATIONS_DISPATCH_SECRET in env. Vercel Cron passes
 * `Authorization: Bearer <CRON_SECRET>` automatically when configured.
 */
export async function POST(request: NextRequest) {
  return dispatch(request);
}

export async function GET(request: NextRequest) {
  return dispatch(request);
}

async function dispatch(request: NextRequest): Promise<NextResponse> {
  const secret =
    process.env.NOTIFICATIONS_DISPATCH_SECRET || process.env.CRON_SECRET;
  if (secret) {
    const auth = request.headers.get("authorization") ?? "";
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
  }

  const resend = getResend();
  if (!resend) {
    return NextResponse.json(
      {
        error: "resend_not_configured",
        message: "RESEND_API_KEY is not set",
      },
      { status: 503 }
    );
  }

  const supabase = createAdminClient();

  const { data: rows, error } = await supabase
    .from("notifications_outbox")
    .select("*")
    .is("sent_at", null)
    .lt("attempt_count", MAX_ATTEMPTS)
    .order("created_at")
    .limit(BATCH_SIZE);

  if (error) {
    return NextResponse.json(
      { error: "fetch_failed", message: error.message },
      { status: 500 }
    );
  }

  const outboxRows = (rows ?? []) as unknown as OutboxRow[];
  if (outboxRows.length === 0) {
    return NextResponse.json({ ok: true, sent: 0, skipped: 0 });
  }

  // Look up recipients
  const userIds = Array.from(
    new Set(outboxRows.map((r) => r.recipient_user_id))
  );

  const [{ data: profiles }, { data: authUsers }] = await Promise.all([
    supabase
      .from("user_profiles")
      .select("id, display_name, email_notifications_enabled")
      .in("id", userIds),
    supabase.auth.admin.listUsers({ perPage: 200 }),
  ]);

  type Profile = {
    id: string;
    display_name: string;
    email_notifications_enabled: boolean;
  };

  const profileMap = new Map<string, Profile>();
  for (const p of (profiles ?? []) as Profile[]) profileMap.set(p.id, p);

  const emailMap = new Map<string, string | null>();
  for (const u of authUsers?.users ?? []) emailMap.set(u.id, u.email ?? null);

  const fromAddress = getFromAddress();
  let sent = 0;
  let skipped = 0;

  for (const row of outboxRows) {
    const profile = profileMap.get(row.recipient_user_id);
    const email = emailMap.get(row.recipient_user_id) ?? null;

    if (!profile || !profile.email_notifications_enabled || !email) {
      // Mark as skipped/sent so we don't retry forever
      await supabase
        .from("notifications_outbox")
        .update({
          sent_at: new Date().toISOString(),
          error: "no_email_or_unsubscribed",
        } as never)
        .eq("id", row.id);
      skipped += 1;
      continue;
    }

    const built = buildEmail(row, {
      email,
      display_name: profile.display_name,
    });
    if (!built) {
      skipped += 1;
      continue;
    }

    try {
      const { error: sendError } = await resend.emails.send({
        from: fromAddress,
        to: email,
        subject: built.subject,
        html: built.html,
        text: built.text,
      });

      if (sendError) {
        await supabase
          .from("notifications_outbox")
          .update({
            attempt_count: row.attempt_count + 1,
            error: sendError.message,
          } as never)
          .eq("id", row.id);
        continue;
      }

      await supabase
        .from("notifications_outbox")
        .update({
          sent_at: new Date().toISOString(),
          error: null,
        } as never)
        .eq("id", row.id);
      sent += 1;
    } catch (err) {
      await supabase
        .from("notifications_outbox")
        .update({
          attempt_count: row.attempt_count + 1,
          error: err instanceof Error ? err.message : String(err),
        } as never)
        .eq("id", row.id);
    }
  }

  return NextResponse.json({ ok: true, sent, skipped });
}
