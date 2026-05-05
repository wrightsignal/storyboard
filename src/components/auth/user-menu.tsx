"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, Shield, User } from "lucide-react";
import type { SessionUser } from "@/lib/auth";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function Avatar({ user, size = 24 }: { user: SessionUser; size?: number }) {
  if (user.avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.avatarUrl}
        alt={user.displayName}
        width={size}
        height={size}
        className="rounded-full border border-rule"
      />
    );
  }
  return (
    <span
      className="flex items-center justify-center rounded-full bg-ink text-bg meta"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.45) }}
      aria-hidden
    >
      {initials(user.displayName) || "?"}
    </span>
  );
}

export function UserMenu({ user }: { user: SessionUser }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 border border-rule bg-bg px-2 py-1 transition-colors hover:border-ink"
      >
        <Avatar user={user} />
        <span className="hidden font-mono text-sm text-ink-2 md:inline">
          {user.displayName}
        </span>
        <ChevronDown size={14} strokeWidth={1.5} className="text-mid" />
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-30 mt-2 w-56 border border-rule bg-bg shadow-sm"
        >
          <div className="border-b border-rule p-3">
            <p className="font-mono text-sm">{user.displayName}</p>
            {user.email ? (
              <p className="meta truncate text-mid">{user.email}</p>
            ) : null}
          </div>
          <ul className="py-1">
            {user.isAdmin ? (
              <li>
                <Link
                  href="/admin"
                  className="no-underline meta flex items-center gap-2 px-3 py-2 text-ink-2 hover:bg-rule"
                  onClick={() => setOpen(false)}
                >
                  <Shield size={13} strokeWidth={1.5} />
                  Admin
                </Link>
              </li>
            ) : null}
            <li>
              <Link
                href="/account/notifications"
                className="no-underline meta flex items-center gap-2 px-3 py-2 text-ink-2 hover:bg-rule"
                onClick={() => setOpen(false)}
              >
                <User size={13} strokeWidth={1.5} />
                Notifications
              </Link>
            </li>
            <li>
              <form action="/auth/signout" method="post">
                <button
                  type="submit"
                  className="meta flex w-full items-center gap-2 px-3 py-2 text-left text-ink-2 hover:bg-rule"
                >
                  <LogOut size={13} strokeWidth={1.5} />
                  Sign out
                </button>
              </form>
            </li>
          </ul>
        </div>
      ) : null}
    </div>
  );
}
