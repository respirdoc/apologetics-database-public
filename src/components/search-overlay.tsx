import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { searchEntries, type SearchHit } from "@/lib/content";
import { isSearchableQuery } from "@/lib/search-normalize";
import { StrengthBadge } from "@/components/strength-badge";

export function SearchOverlay({
  open,
  query,
  onQuery,
  onClose,
}: {
  open: boolean;
  query: string;
  onQuery: (value: string) => void;
  onClose: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const hits: SearchHit[] = searchEntries(query);
  return (
    <div
      className="search-shell is-open"
      role="dialog"
      aria-modal="true"
      aria-label="Search the database"
    >
      <button className="search-backdrop" type="button" aria-label="Close search" onClick={onClose} />
      <div className="search-panel">
        <label className="flex items-center gap-3 rounded-[18px] bg-bg px-4 py-3">
          <Search className="icon-optical size-4 shrink-0 text-subtle" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search manuscripts, Pilate, Isaiah 53…"
            className="min-w-0 flex-1 bg-transparent text-[1.02rem] text-fg outline-none placeholder:text-subtle"
          />
          <kbd className="hidden rounded-md bg-surface px-1.5 py-0.5 text-[0.68rem] font-medium text-subtle sm:inline">
            ESC
          </kbd>
        </label>
        <div className="mt-2 max-h-[min(28rem,55vh)] overflow-auto px-1 py-1">
          {!isSearchableQuery(query) ? (
            <p className="px-3 py-6 text-sm text-muted">
              Type at least two characters. Try “P52”, “Tacitus”, or “fine-tuning”.
            </p>
          ) : hits.length === 0 ? (
            <p className="px-3 py-6 text-sm text-muted">No entries match “{query}”.</p>
          ) : (
            <ul className="flex flex-col">
              {hits.map((hit) => (
                <li key={`${hit.categorySlug}-${hit.entrySlug}`}>
                  <Link
                    to="/c/$slug/$entry"
                    params={{ slug: hit.categorySlug, entry: hit.entrySlug }}
                    onClick={onClose}
                    className="flex gap-3 rounded-lg px-3 py-3 text-fg no-underline transition-colors duration-150 hover:bg-accent-soft"
                  >
                    {hit.image ? (
                      <img
                        src={hit.image}
                        alt=""
                        className="site-img size-14 shrink-0 rounded-md object-cover"
                      />
                    ) : (
                      <span className="size-14 shrink-0 rounded-md bg-bg-warm" />
                    )}
                    <span className="min-w-0">
                      <span className="block text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-accent">
                        {hit.categoryTitle}
                      </span>
                      <span className="mt-0.5 block font-medium leading-snug text-ink text-balance">
                        {hit.title}
                      </span>
                      {hit.summary ? (
                        <span className="mt-1 block line-clamp-2 text-[0.82rem] text-muted">
                          {hit.summary}
                        </span>
                      ) : null}
                      <StrengthBadge strength={hit.strength} className="mt-2" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
