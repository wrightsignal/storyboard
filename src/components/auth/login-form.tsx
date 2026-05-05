"use client";

import { useState } from "react";
import { Github, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const GoogleIcon = ({ size = 16 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden
  >
    <path
      d="M22.5 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="currentColor"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.99.66-2.25 1.05-3.72 1.05-2.86 0-5.29-1.93-6.15-4.53H2.18v2.84A11 11 0 0 0 12 23z"
      fill="currentColor"
      opacity="0.8"
    />
    <path
      d="M5.85 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.35-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.78.43 3.46 1.18 4.94l3.67-2.84z"
      fill="currentColor"
      opacity="0.6"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.67 2.84C6.71 7.31 9.14 5.38 12 5.38z"
      fill="currentColor"
      opacity="0.4"
    />
  </svg>
);

export function LoginForm({ next }: { next: string }) {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState<null | "email" | "google" | "github">(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const redirectTo =
    typeof window !== "undefined"
      ? `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`
      : undefined;

  async function signInWithEmail(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting("email");
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirectTo },
    });
    setSubmitting(null);
    if (error) {
      setError(error.message);
    } else {
      setMessage("Check your email for a magic link.");
    }
  }

  async function signInWithProvider(provider: "google" | "github") {
    setError(null);
    setSubmitting(provider);
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo },
    });
    if (error) {
      setError(error.message);
      setSubmitting(null);
    }
  }

  return (
    <div className="space-y-block">
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => signInWithProvider("google")}
          disabled={submitting !== null}
          className="nav-label flex w-full items-center justify-center gap-2 border border-rule bg-bg px-4 py-3 transition-colors hover:border-ink disabled:opacity-50"
        >
          <GoogleIcon />
          Continue with Google
        </button>
        <button
          type="button"
          onClick={() => signInWithProvider("github")}
          disabled={submitting !== null}
          className="nav-label flex w-full items-center justify-center gap-2 border border-rule bg-bg px-4 py-3 transition-colors hover:border-ink disabled:opacity-50"
        >
          <Github size={16} strokeWidth={1.5} />
          Continue with GitHub
        </button>
      </div>

      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-rule" />
        <span className="meta text-mid">or</span>
        <span className="h-px flex-1 bg-rule" />
      </div>

      <form onSubmit={signInWithEmail} className="space-y-3">
        <label className="block">
          <span className="meta mb-1 block text-mid">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            disabled={submitting !== null}
            className="w-full border border-rule bg-bg px-3 py-2 font-mono text-sm focus:border-ink focus:outline-none disabled:opacity-50"
          />
        </label>
        <button
          type="submit"
          disabled={submitting !== null || email.length === 0}
          className="nav-label flex w-full items-center justify-center gap-2 border border-ink bg-ink px-4 py-3 text-bg transition-colors hover:bg-bg hover:text-ink disabled:opacity-50"
        >
          <Mail size={16} strokeWidth={1.5} />
          {submitting === "email" ? "Sending..." : "Email me a magic link"}
        </button>
      </form>

      {message ? (
        <p className="meta border-l-2 border-success bg-rule/40 p-3 text-ink-2">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="meta border-l-2 border-error bg-rule/40 p-3 text-ink-2">
          {error}
        </p>
      ) : null}
    </div>
  );
}
