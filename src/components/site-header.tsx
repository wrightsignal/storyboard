import Link from "next/link";
import { Moon } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { UserMenu } from "@/components/auth/user-menu";

export async function SiteHeader() {
  const user = await getSessionUser();

  return (
    <header className="border-b border-rule">
      <div className="mx-auto flex max-w-shell items-center justify-between gap-4 px-6 py-5">
        <Link href="/" className="no-underline flex items-center gap-3">
          <span
            aria-hidden
            className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-bg"
          >
            <Moon size={16} strokeWidth={1.5} />
          </span>
          <span className="nav-label">ProcessGraph Roadmap</span>
        </Link>

        <nav className="flex items-center gap-4 md:gap-6">
          <Link
            href="/"
            className="no-underline nav-label hidden text-ink-2 hover:text-ink md:inline"
          >
            Roadmap
          </Link>
          <Link
            href="/changelog"
            className="no-underline nav-label hidden text-ink-2 hover:text-ink md:inline"
          >
            Shipped
          </Link>
          <Link
            href="/request"
            className="no-underline nav-label rounded-sm border border-ink px-3 py-1.5 transition-colors hover:bg-ink hover:text-bg"
          >
            Submit Request
          </Link>
          {user ? (
            <UserMenu user={user} />
          ) : (
            <Link
              href="/login"
              className="no-underline nav-label text-ink-2 hover:text-ink"
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
