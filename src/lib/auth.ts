import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";

export type SessionUser = {
  id: string;
  email: string | null;
  displayName: string;
  avatarUrl: string | null;
  isAdmin: boolean;
};

/**
 * Look up the current authenticated user along with their profile flags.
 * Returns null when no session is present.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("user_profiles")
    .select("display_name, avatar_url, is_admin")
    .eq("id", user.id)
    .maybeSingle();

  type Profile = Pick<
    Database["public"]["Tables"]["user_profiles"]["Row"],
    "display_name" | "avatar_url" | "is_admin"
  >;
  const p = profile as Profile | null;

  return {
    id: user.id,
    email: user.email ?? null,
    displayName:
      p?.display_name ||
      (user.email ? user.email.split("@")[0] : "Anonymous"),
    avatarUrl: p?.avatar_url ?? null,
    isAdmin: p?.is_admin ?? false,
  };
}
