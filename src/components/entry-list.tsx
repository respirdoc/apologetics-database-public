import { useId } from "react";
import { Link } from "@tanstack/react-router";
import { StrengthBadge } from "@/components/strength-badge";
import { entryAnchor } from "@/components/collection-nav";
import type { CategoryDoc, Entry } from "@/lib/content";
import { cn } from "@/lib/utils";

export type EntryListItem = {
  doc: CategoryDoc;
  entry: Entry;
  index: number;
};

function EntryRow({
  doc,
  entry,
  index,
  showCollection,
}: EntryListItem & { showCollection: boolean }) {
  const titleId = useId();
  const descId = useId();
  const emerging = entry.status?.kind === "emerging";
  const description = [
    showCollection ? doc.meta.navLabel : "",
    emerging ? `Emerging, added ${entry.status?.added}` : "",
    entry.strength ? `Strength ${entry.strength.label}` : "",
    entry.summary,
  ]
    .filter(Boolean)
    .join(". ");

  return (
    <li id={entryAnchor(doc.meta.slug, entry.slug)} className="scroll-mt-28">
      <Link
        to="/c/$slug/$entry"
        params={{ slug: doc.meta.slug, entry: entry.slug }}
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className="group grid grid-cols-[1.5rem_minmax(0,1fr)] items-start gap-x-3 py-2 no-underline outline-offset-[-2px] transition-colors duration-150 hover:bg-bg-warm/70 focus-visible:bg-accent-soft/60 sm:py-2.5"
      >
        <span
          className="pt-0.5 text-right text-[0.75rem] tabular-nums leading-snug text-subtle group-hover:text-accent"
          aria-hidden="true"
        >
          {index}
        </span>
        <span className="min-w-0">
          <span
            id={titleId}
            className="block font-display text-[1.02rem] font-semibold leading-snug tracking-[-0.02em] text-ink text-balance group-hover:text-accent"
          >
            {entry.displayTitle}
          </span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5" aria-hidden="true">
            {showCollection ? (
              <span className="text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-accent">
                {doc.meta.navLabel}
              </span>
            ) : null}
            {emerging ? (
              <span className="inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-subtle">
                <span>Emerging</span>
                {entry.status?.added ? <span>{entry.status.added}</span> : null}
              </span>
            ) : null}
            <StrengthBadge strength={entry.strength} />
          </span>
          {entry.summary ? (
            <span
              className="mt-0.5 block truncate text-[0.86rem] leading-snug text-muted"
              aria-hidden="true"
            >
              {entry.summary}
            </span>
          ) : null}
          {description ? (
            <span id={descId} className="sr-only">
              {description}
            </span>
          ) : null}
        </span>
      </Link>
    </li>
  );
}

export function EntryList({
  items,
  showCollection = false,
  label = "Entries",
  className,
}: {
  items: EntryListItem[];
  showCollection?: boolean;
  label?: string;
  className?: string;
}) {
  if (items.length === 0) return null;
  return (
    <ol
      aria-label={label}
      className={cn("m-0 list-none divide-y divide-border border-y border-border p-0", className)}
    >
      {items.map((item) => (
        <EntryRow
          key={`${item.doc.meta.slug}-${item.entry.slug}`}
          {...item}
          showCollection={showCollection}
        />
      ))}
    </ol>
  );
}
