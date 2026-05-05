"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-prose px-6 py-section">
      <p className="meta mb-3 text-mid">Something went wrong</p>
      <h1 className="mb-4">Apologies — that didn&apos;t load.</h1>
      <p className="mb-8 text-ink-2">
        We logged the error. Try again, or head back to the roadmap.
      </p>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="nav-label border border-ink bg-ink px-4 py-2 text-bg hover:bg-bg hover:text-ink"
        >
          Try again
        </button>
        <a
          href="/"
          className="nav-label border border-rule px-4 py-2 text-mid no-underline hover:border-ink hover:text-ink"
        >
          Back to roadmap
        </a>
      </div>
    </div>
  );
}
