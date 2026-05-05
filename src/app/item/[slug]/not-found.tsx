import Link from "next/link";

export default function ItemNotFound() {
  return (
    <div className="mx-auto max-w-prose px-6 py-section">
      <p className="meta mb-3 text-mid">404</p>
      <h1 className="mb-4">Item not found.</h1>
      <p className="mb-8 text-ink-2">
        We couldn&apos;t find a roadmap item at that URL. It may have been
        archived or never existed.
      </p>
      <Link href="/" className="nav-label inline-block border border-ink bg-ink px-4 py-2 text-bg no-underline transition-colors hover:bg-bg hover:text-ink">
        Back to the roadmap
      </Link>
    </div>
  );
}
