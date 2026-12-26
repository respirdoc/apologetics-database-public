import { Link } from "@tanstack/react-router";
import type { CategoryDoc } from "@/lib/content";
import { ArrowUpRight } from "lucide-react";

export function CategoryCard({ doc }: { doc: CategoryDoc }) {
  const image = doc.entries.find((e) => e.image)?.image;
  return (
    <Link
      to="/c/$slug"
      params={{ slug: doc.meta.slug }}
      className="group card-lift relative flex min-h-[13.5rem] flex-col overflow-hidden rounded-xl bg-surface p-5 text-fg no-underline"
    >
      {image ? (
        <img
          src={image}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.12] transition-opacity duration-300 group-hover:opacity-[0.2]"
        />
      ) : null}
      <div className="relative flex h-full flex-col">
        <div className="flex items-start justify-between gap-3">
          <span className="font-display text-2xl font-medium tracking-[-0.04em] text-accent/80">
            {doc.meta.number}
          </span>
          <ArrowUpRight className="icon-optical size-4 text-subtle transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
        <h3 className="mt-3 font-display text-[1.28rem] font-semibold leading-snug tracking-[-0.03em] text-ink text-balance">
          {doc.meta.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[0.92rem] leading-relaxed text-muted">
          {doc.meta.blurb}
        </p>
        <p className="mt-auto pt-4 text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-subtle">
          {doc.entries.length === 0
            ? "Notes, not yet entries"
            : `${doc.entries.length} ${doc.entries.length === 1 ? "entry" : "entries"}`}
        </p>
      </div>
    </Link>
  );
}
