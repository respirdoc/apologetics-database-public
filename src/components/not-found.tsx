import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-[40rem] flex-col items-start justify-center px-4 py-20 sm:px-6">
      <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-accent">
        404
      </p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.04em] text-ink">
        This page is not in the library.
      </h1>
      <p className="mt-4 text-muted">
        The entry may have moved, or the link is incomplete. Browse the collections or search
        by name — Pilate, P52, Isaiah 53.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/" className="no-underline">
          <Button>Back to overview</Button>
        </Link>
        <Link to="/browse" className="no-underline">
          <Button variant="secondary">Browse collections</Button>
        </Link>
      </div>
    </main>
  );
}
