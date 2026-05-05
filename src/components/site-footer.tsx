export function SiteFooter() {
  return (
    <footer className="mt-section border-t border-rule">
      <div className="mx-auto flex max-w-shell flex-col gap-2 px-6 py-10 text-mid meta md:flex-row md:items-center md:justify-between">
        <p>
          Items on this roadmap are intentions, not commitments. Quarters are
          directional.
        </p>
        <p>
          Built by{" "}
          <a href="https://frew.works" target="_blank" rel="noreferrer">
            Frew Works
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
