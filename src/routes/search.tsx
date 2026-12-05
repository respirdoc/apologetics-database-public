import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Search } from "lucide-react";
import { searchEntries } from "@/lib/content";
import { StrengthBadge } from "@/components/strength-badge";

export const Route = createFileRoute("/search")({ component: SearchPage });

function SearchPage() {
  const [query, setQuery] = useState("");
  const hits = searchEntries(query);

  return (
    <main className="mx-auto w-full max-w-[48rem] px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-accent">
        Search
      </p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.04em] text-ink">
        Find an entry
      </h1>
      <label className="mt-8 flex items-center gap-3 rounded-xl bg-surface px-4 py-3 shadow-[var(--shadow-border)]">
        <Search className="size-4 text-subtle" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Pilate, P52, Lourdes, Kalam…"
          className="min-w-0 flex-1 bg-transparent text-lg text-fg outline-none placeholder:text-subtle"
          autoFocus
        />
      </label>
      <div className="mt-8">
        {query.trim().length < 2 ? (
          <p className="text-muted">Type at least two characters.</p>
        ) : hits.length === 0 ? (
          <p className="text-muted">No entries match “{query}”.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {hits.map((hit) => (
              <li key={`${hit.categorySlug}-${hit.entrySlug}`}>
                <Link
                  to="/c/$slug/$entry"
                  params={{ slug: hit.categorySlug, entry: hit.entrySlug }}
                  className="block rounded-xl bg-surface px-5 py-4 text-fg no-underline shadow-[var(--shadow-border)] transition-shadow duration-150 hover:shadow-[var(--shadow-border-hover)]"
                >
                  <span className="text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-accent">
                    {hit.categoryTitle}
                  </span>
                  <span className="mt-1 block font-display text-xl font-semibold tracking-[-0.03em] text-ink">
                    {hit.title}
                  </span>
                  {hit.summary ? (
                    <span className="mt-2 block line-clamp-2 text-sm text-muted">
                      {hit.summary}
                    </span>
                  ) : null}
                  <StrengthBadge strength={hit.strength} className="mt-3" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
