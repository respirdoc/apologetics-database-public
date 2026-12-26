import { useEffect, useState } from "react";
import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getEntry } from "@/lib/content";
import { legacyEntryRedirect } from "@/lib/redirects";
import { CopyLink } from "@/components/copy-link";
import { PageToc } from "@/components/page-toc";
import { StrengthBadge } from "@/components/strength-badge";

export const Route = createFileRoute("/c/$slug/$entry")({
  loader: ({ params }) => {
    const found = getEntry(params.slug, params.entry);
    if (found) return { slug: params.slug, entry: params.entry };
    const legacy = legacyEntryRedirect(params.slug, params.entry);
    if (legacy) throw redirect(legacy);
    throw notFound();
  },
  component: EntryPage,
});

function ReadingProgress({ resetKey }: { resetKey: string }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      setProgress(max > 0 ? el.scrollTop / max : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [resetKey]);

  return (
    <div
      className="progress-bar"
      style={{ ["--progress" as string]: String(progress) }}
      aria-hidden="true"
    />
  );
}

function EntryPage() {
  const { slug, entry: entrySlug } = Route.useParams();
  const found = getEntry(slug, entrySlug);
  if (!found) throw notFound();
  const { doc, entry } = found;
  const idx = doc.entries.findIndex((e) => e.slug === entry.slug);
  const prev = idx > 0 ? doc.entries[idx - 1] : undefined;
  const next = idx >= 0 && idx < doc.entries.length - 1 ? doc.entries[idx + 1] : undefined;
  const related = doc.entries.filter((e) => e.slug !== entry.slug).slice(0, 3);

  return (
    <main>
      <ReadingProgress resetKey={entry.slug} />
      <div className="mx-auto w-full max-w-[80rem] px-4 py-8 sm:px-6 sm:py-12">
        <p className="text-[0.86rem] text-muted">
          <Link to="/" className="text-muted no-underline hover:text-accent">
            Home
          </Link>
          <span aria-hidden="true"> / </span>
          <Link
            to="/c/$slug"
            params={{ slug: doc.meta.slug }}
            className="text-muted no-underline hover:text-accent"
          >
            {doc.meta.navLabel}
          </Link>
        </p>

        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <article className="max-w-[46rem]">
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-accent">
              <span>{doc.meta.navLabel}</span>
              {entry.group ? <span>{entry.group}</span> : null}
              {entry.status?.kind === "emerging" ? (
                <>
                  <span>Emerging</span>
                  <span>added {entry.status.added}</span>
                </>
              ) : null}
            </p>
            <h1 className="mt-2.5 font-display text-[2.15rem] font-semibold leading-[1.12] tracking-[-0.04em] text-ink text-balance sm:text-[2.75rem]">
              {entry.displayTitle}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
              <StrengthBadge strength={entry.strength} />
              <CopyLink />
            </div>
            <PageToc
              html={entry.html}
              placement="menu"
              siblings={doc.entries.map((item) => ({
                slug: item.slug,
                title: item.displayTitle,
                group: item.group,
              }))}
              currentSlug={entry.slug}
              categorySlug={doc.meta.slug}
            />

            {entry.image && !entry.html.includes(entry.image) ? (
              <figure className="mt-8 overflow-hidden rounded-xl bg-bg-warm shadow-[var(--shadow-border)]">
                <img
                  src={entry.image}
                  alt={entry.imageAlt || entry.displayTitle}
                  className="site-img max-h-[28rem] w-full object-cover"
                />
                {entry.imageAlt ? (
                  <figcaption className="px-4 py-3 text-sm text-muted">{entry.imageAlt}</figcaption>
                ) : null}
              </figure>
            ) : null}

            <div
              id="article-body"
              className="prose-article mt-10"
              dangerouslySetInnerHTML={{ __html: entry.html }}
            />

            <nav className="mt-16 grid gap-3 border-t border-border pt-8 sm:grid-cols-2">
              {prev ? (
                <Link
                  to="/c/$slug/$entry"
                  params={{ slug: doc.meta.slug, entry: prev.slug }}
                  className="card-lift rounded-xl bg-surface px-4 py-4 text-fg no-underline"
                >
                  <span className="inline-flex items-center gap-1 text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-subtle">
                    <ArrowLeft className="icon-optical size-3.5" /> Previous
                  </span>
                  <span className="mt-1 block font-medium text-ink text-balance">{prev.displayTitle}</span>
                </Link>
              ) : (
                <span />
              )}
              {next ? (
                <Link
                  to="/c/$slug/$entry"
                  params={{ slug: doc.meta.slug, entry: next.slug }}
                  className="card-lift rounded-xl bg-surface px-4 py-4 text-right text-fg no-underline"
                >
                  <span className="inline-flex items-center justify-end gap-1 text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-subtle">
                    Next <ArrowRight className="icon-optical size-3.5" />
                  </span>
                  <span className="mt-1 block font-medium text-ink text-balance">{next.displayTitle}</span>
                </Link>
              ) : null}
            </nav>
          </article>
          <PageToc
            html={entry.html}
            siblings={doc.entries.map((item) => ({
              slug: item.slug,
              title: item.displayTitle,
              group: item.group,
            }))}
            currentSlug={entry.slug}
            categorySlug={doc.meta.slug}
          />
        </div>

        {related.length > 0 ? (
          <section className="mt-16 border-t border-border pt-10">
            <h2 className="font-display text-2xl font-semibold tracking-[-0.03em] text-ink text-balance">
              More in {doc.meta.navLabel}
            </h2>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  to="/c/$slug/$entry"
                  params={{ slug: doc.meta.slug, entry: item.slug }}
                  className="card-lift rounded-xl bg-surface px-4 py-4 text-fg no-underline"
                >
                  <span className="block font-medium text-ink text-balance">{item.displayTitle}</span>
                  {item.summary ? (
                    <span className="mt-1.5 block line-clamp-2 text-sm text-muted">
                      {item.summary}
                    </span>
                  ) : null}
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
