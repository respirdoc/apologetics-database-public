import { Link } from "@tanstack/react-router";
import { StrengthBadge } from "@/components/strength-badge";
import type { CategoryDoc, Entry } from "@/lib/content";
import { cn } from "@/lib/utils";

export function EntryCard({
  doc,
  entry,
  featured = false,
}: {
  doc: CategoryDoc;
  entry: Entry;
  featured?: boolean;
}) {
  return (
    <Link
      to="/c/$slug/$entry"
      params={{ slug: doc.meta.slug, entry: entry.slug }}
      id={`e-${doc.meta.slug}-${entry.slug}`}
      className={cn(
        "group card-lift flex scroll-mt-28 flex-col overflow-hidden rounded-xl bg-surface text-fg no-underline",
        featured && "sm:flex-row",
      )}
    >
      {entry.image ? (
        <div
          className={cn(
            "relative overflow-hidden bg-bg-warm",
            featured ? "sm:w-[46%] sm:min-h-[16rem]" : "aspect-[16/10]",
          )}
        >
          <img
            src={entry.image}
            alt={entry.imageAlt || entry.displayTitle}
            className="site-img h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>
      ) : null}
      <div className={cn("flex flex-1 flex-col gap-2 p-5", featured && "sm:p-7")}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-accent">
            {doc.meta.navLabel}
          </span>
          {entry.status?.kind === "emerging" ? (
            <span className="inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-subtle">
              <span>Emerging</span>
              <span>{entry.status.added}</span>
            </span>
          ) : null}
          {entry.group ? (
            <span className="text-[0.72rem] text-subtle">{entry.group}</span>
          ) : null}
        </div>
        <h3
          className={cn(
            "font-display font-semibold tracking-[-0.03em] text-ink text-balance",
            featured ? "text-[1.45rem] leading-snug" : "text-[1.15rem] leading-snug",
          )}
        >
          {entry.displayTitle}
        </h3>
        {entry.summary ? (
          <p className="text-[0.95rem] leading-relaxed text-muted line-clamp-3">
            {entry.summary}
          </p>
        ) : null}
        <div className="mt-auto pt-1">
          <StrengthBadge strength={entry.strength} />
        </div>
      </div>
    </Link>
  );
}
