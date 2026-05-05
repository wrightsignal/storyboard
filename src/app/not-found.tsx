import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-prose px-6 py-section">
      <p className="meta mb-3 text-mid">404</p>
      <h1 className="mb-4">Not found.</h1>
      <p className="mb-8 text-ink-2">
        That page doesn&apos;t exist. It may have moved or been archived.
      </p>
      <Link
        href="/"
        className="no-underline nav-label inline-block border border-ink bg-ink px-4 py-2 text-bg transition-colors hover:bg-bg hover:text-ink"
      >
        Back to the roadmap
      </Link>
    </div>
  );
}
