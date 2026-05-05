import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in · ProcessGraph Roadmap",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: { next?: string; error?: string };
}) {
  const user = await getSessionUser();
  const next = searchParams.next ?? "/";

  if (user) {
    redirect(next);
  }

  return (
    <div className="mx-auto max-w-prose px-6 py-section">
      <Link
        href="/"
        className="no-underline meta mb-8 inline-flex items-center gap-1 text-mid hover:text-ink"
      >
        <ArrowLeft size={13} strokeWidth={1.5} />
        Back to roadmap
      </Link>

      <header className="mb-block">
        <p className="meta mb-3 text-mid">ProcessGraph / Sign in</p>
        <h1 className="mb-4">Sign in.</h1>
        <p className="text-lg text-ink-2">
          Sign in to vote, comment, and watch the items you care about.
        </p>
      </header>

      {searchParams.error ? (
        <p className="meta mb-block border-l-2 border-error bg-rule/40 p-3 text-ink-2">
          We couldn&apos;t complete sign-in. Please try again.
        </p>
      ) : null}

      <LoginForm next={next} />

      <p className="meta mt-block text-mid">
        We never share your email. By signing in you agree to be a thoughtful
        neighbor on this roadmap.
      </p>
    </div>
  );
}
