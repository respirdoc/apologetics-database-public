import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { CATEGORY_BY_SLUG, categoriesInSection, sectionForCategory } from "@/lib/categories";
import { getCategoryDoc } from "@/lib/content";
import { legacyCategoryRedirect } from "@/lib/redirects";
import { EntryList } from "@/components/entry-list";
import { CollectionNav } from "@/components/collection-nav";
import { ScrollFade } from "@/components/scroll-fade";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/c/$slug/")({
  loader: ({ params }) => {
    if (CATEGORY_BY_SLUG[params.slug] && getCategoryDoc(params.slug)) return;
    const legacy = legacyCategoryRedirect(params.slug);
    if (legacy) throw redirect(legacy);
    throw notFound();
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const meta = CATEGORY_BY_SLUG[slug];
  const doc = getCategoryDoc(slug);
  if (!meta || !doc) throw notFound();
  const section = sectionForCategory(slug);
  const siblings = section ? categoriesInSection(section.id) : [];
  const order = new Map(doc.entries.map((entry, index) => [entry.slug, index]));

  return (
    <main>
      {section ? (
        <nav className="border-b border-border" aria-label="Related collections">
          <ScrollFade className="mx-auto flex w-full max-w-[80rem] items-center gap-1 px-4 py-2 sm:px-6">
            <Link
              to="/browse"
              hash={section.anchor}
              className="shrink-0 px-2 text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-subtle no-underline hover:text-accent"
            >
              <span className="inline-flex items-baseline gap-2">
                <span>{section.roman}</span>
                <span>{section.title}</span>
              </span>
            </Link>
            {siblings.map((c) => (
              <Link
                key={c.slug}
                to="/c/$slug"
                params={{ slug: c.slug }}
                className={cn(
                  "pressable shrink-0 rounded-full px-3 py-1.5 text-[0.82rem] font-medium text-muted no-underline transition-colors duration-150 hover:text-ink",
                  c.slug === slug && "bg-accent-soft text-accent",
                )}
              >
                {c.navLabel}
              </Link>
            ))}
          </ScrollFade>
        </nav>
      ) : null}
      <div className="mx-auto w-full max-w-[80rem] px-4 pb-16 pt-8 sm:px-6 sm:pt-10 lg:grid lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start lg:gap-x-12 lg:pt-12">
        <header className="min-w-0 lg:col-start-1 lg:row-start-1">
          <p className="inline-flex items-baseline gap-2 text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-accent">
            <span>{meta.number}</span>
            <span>{meta.accentWord}</span>
          </p>
          <h1 className="mt-2 max-w-3xl font-display text-4xl font-semibold tracking-[-0.04em] text-ink text-balance sm:text-5xl">
            {doc.title}
          </h1>
          {doc.lede ? (
            <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">{doc.lede}</p>
          ) : null}
          <p className="mt-3 text-[0.78rem] font-medium uppercase tracking-[0.08em] text-subtle">
            {doc.entries.length === 0
              ? "Notes, not yet split into entries"
              : `${doc.entries.length} ${doc.entries.length === 1 ? "entry" : "entries"}`}
          </p>
          {doc.entries.length >= 4 ? <CollectionNav doc={doc} placement="menu" /> : null}
        </header>
        {doc.entries.length >= 4 ? <CollectionNav doc={doc} placement="rail" /> : null}
        <div className="min-w-0 mt-8 lg:col-start-1 lg:row-start-2">
          {doc.introHtml ? (
            <div
              className="prose-article mb-8 max-w-[42rem]"
              dangerouslySetInnerHTML={{ __html: doc.introHtml }}
            />
          ) : null}

          {doc.blocks.map((block, index) =>
            block.kind === "prose" ? (
              <section key={`prose-${index}`} className="mb-10 max-w-[42rem]">
                <h2 className="mb-4 font-display text-2xl font-semibold tracking-[-0.03em] text-ink text-balance">
                  {block.title}
                </h2>
                <div className="prose-article" dangerouslySetInnerHTML={{ __html: block.html }} />
              </section>
            ) : (
              <section key={block.group || `entries-${index}`} className="mb-10">
                {block.group ? (
                  <h2 className="mb-3 font-display text-xl font-semibold tracking-[-0.03em] text-ink text-balance">
                    {block.group}
                  </h2>
                ) : null}
                {block.introHtml ? (
                  <div
                    className="prose-article mb-5 max-w-[42rem]"
                    dangerouslySetInnerHTML={{ __html: block.introHtml }}
                  />
                ) : null}
                {block.entries.length > 0 ? (
                  <EntryList
                    label={block.group ? `${block.group} entries` : "Entries"}
                    items={block.entries.map((entry) => ({
                      doc,
                      entry,
                      index: (order.get(entry.slug) ?? 0) + 1,
                    }))}
                  />
                ) : null}
              </section>
            ),
          )}

          {doc.appendixHtml ? (
            <section className="mt-8 max-w-[42rem]">
              <div
                className="prose-article"
                dangerouslySetInnerHTML={{ __html: doc.appendixHtml }}
              />
            </section>
          ) : null}
        </div>
      </div>
    </main>
  );
}
