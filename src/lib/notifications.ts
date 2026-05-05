import "server-only";
import { Resend } from "resend";
import { env } from "@/lib/env";
import { STATUS_LABEL } from "@/lib/labels";
import type { RoadmapStatus } from "@/lib/supabase/types";

type StatusChangePayload = {
  old_status: RoadmapStatus;
  new_status: RoadmapStatus;
  title: string;
  slug: string;
};

type AdminNotePayload = {
  title: string;
  slug: string;
  note: string;
};

type CommentReplyPayload = {
  item_title: string;
  item_slug: string;
  reply_body: string;
};

export type OutboxRow = {
  id: string;
  recipient_user_id: string;
  kind: "status_change" | "admin_note" | "comment_reply";
  item_id: string | null;
  comment_id: string | null;
  payload: StatusChangePayload | AdminNotePayload | CommentReplyPayload;
  attempt_count: number;
};

export type RecipientInfo = {
  email: string | null;
  display_name: string;
};

export function buildEmail(
  row: OutboxRow,
  recipient: RecipientInfo
): { subject: string; html: string; text: string; itemUrl: string } | null {
  if (!recipient.email) return null;

  const baseUrl = env.siteUrl;
  let itemUrl = baseUrl;
  let subject = "Update on the ProcessGraph roadmap";
  let intro = "";
  let body = "";

  if (row.kind === "status_change") {
    const p = row.payload as StatusChangePayload;
    itemUrl = `${baseUrl}/item/${p.slug}`;
    subject = `${p.title} → ${STATUS_LABEL[p.new_status]}`;
    intro = `An item you watch moved from "${STATUS_LABEL[p.old_status]}" to "${STATUS_LABEL[p.new_status]}".`;
    body = p.title;
  } else if (row.kind === "admin_note") {
    const p = row.payload as AdminNotePayload;
    itemUrl = `${baseUrl}/item/${p.slug}`;
    subject = `Update from the team: ${p.title}`;
    intro = "The team posted a note on an item you watch.";
    body = p.note;
  } else {
    const p = row.payload as CommentReplyPayload;
    itemUrl = `${baseUrl}/item/${p.item_slug}`;
    subject = `New reply on "${p.item_title}"`;
    intro = "Someone replied to your comment.";
    body = p.reply_body;
  }

  const html = renderHtml({
    recipientName: recipient.display_name,
    intro,
    body,
    itemUrl,
    unsubscribeUrl: `${baseUrl}/account/notifications`,
  });

  const text = `${intro}\n\n${body}\n\nView: ${itemUrl}\n\nManage notifications: ${baseUrl}/account/notifications\n`;

  return { subject, html, text, itemUrl };
}

function renderHtml(args: {
  recipientName: string;
  intro: string;
  body: string;
  itemUrl: string;
  unsubscribeUrl: string;
}): string {
  return `<!doctype html>
<html>
  <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background:#f5f5f4; color:#0b0b0b; padding:32px;">
    <div style="max-width:560px; margin:0 auto; background:#fff; border:1px solid #eaeaea; padding:32px;">
      <p style="font-family:ui-monospace, monospace; font-size:13px; color:#666; margin:0 0 24px;">PROCESSGRAPH / ROADMAP</p>
      <p style="margin:0 0 16px;">Hi ${escapeHtml(args.recipientName)},</p>
      <p style="margin:0 0 16px;">${escapeHtml(args.intro)}</p>
      <blockquote style="margin:24px 0; padding:12px 16px; border-left:2px solid #2f6fed; background:#f5f5f4; font-size:14px; white-space:pre-wrap;">${escapeHtml(args.body)}</blockquote>
      <a href="${args.itemUrl}" style="display:inline-block; background:#0b0b0b; color:#f5f5f4; padding:12px 20px; text-decoration:none; font-family:ui-monospace, monospace; font-size:13px; letter-spacing:0.05em; text-transform:uppercase;">View on roadmap</a>
      <hr style="border:none; border-top:1px solid #eaeaea; margin:32px 0 16px;" />
      <p style="font-size:12px; color:#666; margin:0;">
        You're receiving this because you watch this item.
        <a href="${args.unsubscribeUrl}" style="color:#666;">Manage notifications</a>.
      </p>
    </div>
  </body>
</html>`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

export function getFromAddress(): string {
  return process.env.RESEND_FROM_EMAIL || "Roadmap <noreply@example.com>";
}
