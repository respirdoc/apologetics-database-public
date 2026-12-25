import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { searchEntries } from "@/lib/content";
import { StrengthBadge } from "@/components/strength-badge";

type SearchQuery = {
  q?: string;
};

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>): SearchQuery => {
    const raw = search.q;
    if (typeof raw !== "string") return {};
    return raw.length > 0 ? { q: raw } : {};
  },
  component: SearchPage,
});

function SearchPage() {
  const { q: urlQuery = "" } = Route.useSearch();
  const navigate = useNavigate({ from: "/search" });
  // GitHub Pages prerenders /search with an empty query. Keep the first client
  // render identical, then apply ?q= so a shared URL survives refresh.
  const [query, setQuery] = useState("");
  const hits = searchEntries(query);

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  const setQueryAndUrl = (value: string) => {
    setQuery(value);
    void navigate({
      search: value ? { q: value } : {},
      replace: true,
    });
  };

  return (
    <main className="mx-auto w-full max-w-[48rem] px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-display text-4xl font-semibold tracking-[-0.04em] text-ink">
        Find an entry
      </h1>
      <label className="mt-8 flex items-center gap-3 rounded-xl bg-surface px-4 py-3 shadow-[var(--shadow-border)]">
        <Search className="size-4 text-subtle" />
        <input
          value={query}
          onChange={(e) => setQueryAndUrl(e.target.value)}
          placeholder="Pilate, P52, Lourdes, Kalam…"
          className="min-w-0 flex-1 bg-transparent text-lg text-fg outline-none placeholder:text-subtle"
          autoFocus
          aria-label="Search entries"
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
