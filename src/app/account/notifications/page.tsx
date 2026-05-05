import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { NotificationPrefsForm } from "@/components/account/notification-prefs-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Notification settings · ProcessGraph Roadmap",
};

export default async function NotificationSettingsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/account/notifications");

  const supabase = createClient();
  const { data } = await supabase
    .from("user_profiles")
    .select("email_notifications_enabled")
    .eq("id", user.id)
    .maybeSingle();

  const enabled =
    (data as { email_notifications_enabled: boolean } | null)
      ?.email_notifications_enabled ?? true;

  return (
    <div className="mx-auto max-w-prose px-6 py-12">
      <Link
        href="/"
        className="no-underline meta mb-8 inline-flex items-center gap-1 text-mid hover:text-ink"
      >
        <ArrowLeft size={13} strokeWidth={1.5} />
        Back to roadmap
      </Link>

      <header className="mb-block">
        <p className="meta mb-3 text-mid">ProcessGraph / Notifications</p>
        <h1 className="mb-4">Notifications.</h1>
        <p className="text-lg text-ink-2">
          Email notifications fire when an item you watch changes status, the
          team posts a note on it, or someone replies to your comment.
        </p>
      </header>

      <NotificationPrefsForm userId={user.id} initialEnabled={enabled} />
    </div>
  );
}
