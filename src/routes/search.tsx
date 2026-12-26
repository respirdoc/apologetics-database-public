import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { searchEntries } from "@/lib/content";
import { isSearchableQuery } from "@/lib/search-normalize";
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
  const inputRef = useRef<HTMLInputElement>(null);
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
      <h1 className="font-display text-4xl font-semibold tracking-[-0.04em] text-ink text-balance">
        Find an entry
      </h1>
      <label className="mt-8 flex items-center gap-3 rounded-xl bg-surface px-4 py-3 shadow-[var(--shadow-border)]">
        <Search className="icon-optical size-4 text-subtle" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQueryAndUrl(e.target.value)}
          placeholder="Pilate, P52, Lourdes, Kalam…"
          className="min-w-0 flex-1 bg-transparent text-lg text-fg outline-none placeholder:text-subtle"
          autoFocus
          aria-label="Search entries"
        />
        <button
          type="button"
          className={cnClear(query)}
          aria-label="Clear search"
          tabIndex={query ? 0 : -1}
          onClick={() => {
            setQueryAndUrl("");
            inputRef.current?.focus();
          }}
        >
          <X className="icon-optical size-4" />
        </button>
      </label>
      <div className="mt-8">
        {!isSearchableQuery(query) ? (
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
                  className="card-lift block rounded-xl bg-surface px-5 py-4 text-fg no-underline"
                >
                  <span className="text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-accent">
                    {hit.categoryTitle}
                  </span>
                  <span className="mt-1 block font-display text-xl font-semibold tracking-[-0.03em] text-ink text-balance">
                    {hit.title}
                  </span>
                  {hit.summary ? (
                    <span className="mt-1.5 block line-clamp-2 text-sm text-muted">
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

function cnClear(query: string) {
  return query
    ? "pressable rounded-md p-1 text-subtle hover:text-ink"
    : "pointer-events-none invisible rounded-md p-1";
}
