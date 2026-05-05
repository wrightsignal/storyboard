import Link from "next/link";
import { redirect } from "next/navigation";
import { Shield } from "lucide-react";
import { getSessionUser } from "@/lib/auth";

const NAV_LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/items", label: "Items" },
  { href: "/admin/requests", label: "Requests" },
  { href: "/admin/comments", label: "Comments" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/admin");
  if (!user.isAdmin) redirect("/");

  return (
    <div className="mx-auto max-w-shell px-6 py-8">
      <div className="mb-block flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-4">
        <div className="flex items-center gap-3">
          <Shield size={18} strokeWidth={1.5} className="text-accent" />
          <p className="meta text-mid">ProcessGraph / Admin</p>
        </div>
        <nav className="flex flex-wrap items-center gap-1 text-sm">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="no-underline nav-label border border-transparent px-3 py-1.5 text-mid transition-colors hover:bg-rule hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
      {children}
    </div>
  );
}
