import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CategoryCard } from "@/components/category-card";
import { EntryCard } from "@/components/entry-card";
import { EntryList } from "@/components/entry-list";
import { getAllDocs, getFeaturedEntries, getEmergingEntries, entryCount } from "@/lib/content";
import { SECTIONS, categoriesInSection } from "@/lib/categories";
import { assetUrl } from "@/lib/utils";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const docs = getAllDocs();
  const featured = getFeaturedEntries();
  const latest = getEmergingEntries().slice(0, 4);
  const total = entryCount();
  const lead = featured[0];
  const rest = featured.slice(1, 4);

  return (
    <main>
      <section className="relative overflow-hidden border-b border-border">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_60%_at_80%_0%,rgba(76,107,134,0.09),transparent_55%)]" />
        <div className="mx-auto grid w-full max-w-[80rem] gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:py-20">
          <div className="stagger-in max-w-[38rem]">
            <p className="text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-accent">
              Living evidence library
            </p>
            <h1 className="mt-4 font-display text-[2.35rem] font-semibold leading-[1.08] tracking-[-0.04em] text-ink sm:text-[3.35rem]">
              Evidence you can actually check.
            </h1>
            <p className="mt-5 text-[1.08rem] leading-relaxed text-muted">
              Manuscripts, excavations, extra-biblical historians, medical literature, and
              arguments — each entry states what the data support, how strong that support is,
              and where the scholarly debate remains.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/browse" className="no-underline">
                <Button className="pl-5 pr-4">
                  Browse collections
                  <ArrowRight className="size-4" />
                </Button>
              </Link>
              <Link to="/discoveries" className="no-underline">
                <Button variant="secondary">Latest discoveries</Button>
              </Link>
            </div>
          </div>
          <figure className="relative min-h-[18rem] overflow-hidden rounded-xl bg-bg-warm shadow-[var(--shadow-border)] lg:min-h-[26rem]">
            <img
              src={assetUrl("/images/jesus/holy-sepulchre-aedicule.jpg")}
              alt="The Aedicule in the Church of the Holy Sepulchre, Jerusalem"
              className="site-img absolute inset-0 h-full w-full object-cover"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent px-5 pb-4 pt-16 text-sm text-accent-fg">
              <Link
                to="/c/$slug/$entry"
                params={{
                  slug: "archaeology",
                  entry: "holy-sepulchre-landscape-quarry-garden-plots-and-rock-cut-tombs-john-19",
                }}
                className="text-accent-fg underline decoration-white/40 underline-offset-2 hover:decoration-white"
              >
                Holy Sepulchre, Jerusalem — the quarry, garden, and tombs in the archaeology
                entry, a published question about John 19, not a legend in the air.
              </Link>
            </figcaption>
          </figure>
        </div>
        <div className="mx-auto grid w-full max-w-[80rem] grid-cols-3 gap-px border-t border-border bg-border px-0">
          {[
            { k: String(docs.length), v: "Collections" },
            { k: String(total), v: "Structured entries" },
            { k: "1–5", v: "Strength ratings" },
          ].map((stat) => (
            <div key={stat.v} className="bg-bg px-4 py-5 sm:px-6">
              <p className="font-display text-2xl font-semibold tracking-[-0.03em] text-ink tabular-nums">
                {stat.k}
              </p>
              <p className="mt-1 text-[0.78rem] font-medium uppercase tracking-[0.08em] text-subtle">
                {stat.v}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[80rem] px-4 py-16 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-accent">
              Start here
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink">
              Anchors of the case
            </h2>
          </div>
          <Link
            to="/browse"
            className="hidden items-center gap-1 text-sm font-medium text-accent no-underline hover:text-accent-hover sm:inline-flex"
          >
            All collections
            <ArrowRight className="size-4" />
          </Link>
        </div>
        {lead ? (
          <div className="mt-8">
            <EntryCard doc={lead.doc} entry={lead.entry} featured />
          </div>
        ) : null}
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {rest.map(({ doc, entry }) => (
            <EntryCard key={entry.slug} doc={doc} entry={entry} />
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-surface/60">
        <div className="mx-auto w-full max-w-[80rem] px-4 py-16 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-accent">
              The library
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink">
              Five sections, one standard
            </h2>
            <p className="mt-3 text-muted">
              Read them in order if you are new to the case. Each section says what to open
              first and what that section is not claiming. Every entry still uses the same
              template: summary, context, relevance, sources, rating, and counterarguments.
            </p>
          </div>
          <div className="mt-10 flex flex-col gap-12">
            {SECTIONS.map((section) => {
              const sectionDocs = categoriesInSection(section.id)
                .map((meta) => docs.find((doc) => doc.meta.slug === meta.slug))
                .filter((doc) => doc !== undefined);
              return (
                <section key={section.id} id={section.anchor} className="scroll-mt-28">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-accent">
                    {section.roman}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.03em] text-ink">
                    {section.title}
                  </h3>
                  <p className="mt-3 text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-subtle">
                    How to read this
                  </p>
                  <p className="mt-2 max-w-2xl text-[0.95rem] leading-relaxed text-muted">
                    {section.intro}
                  </p>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {sectionDocs.map((doc) => (
                      <CategoryCard key={doc.meta.slug} doc={doc} />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-[80rem] gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:items-start">
        <div>
          <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-accent">
            Method
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink">
            Written to be used, not merely collected
          </h2>
          <p className="mt-4 leading-relaxed text-muted">
            A typical entry opens with a short summary, then the date and setting, then a
            section titled <span className="text-fg">Relevance / Why This Supports the Christian Worldview</span>.
            That last part is the point: it states what claim the evidence actually bears on.
          </p>
          <p className="mt-4 leading-relaxed text-muted">
            Strength ratings run from 1 to 5 after the scholarly debate is taken into account —
            not how inspiring the story feels. A 3 is not a failure. It usually means the data
            are real and relevant, but limited in scope or still contested.
          </p>
          <Link to="/method" className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-accent no-underline hover:text-accent-hover">
            How entries are written
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <ol className="grid gap-3">
          {[
            ["1", "Prefer primary and peer-reviewed sources"],
            ["2", "State consensus, including critical views"],
            ["3", "Distinguish direct confirmation from inference"],
            ["4", "Do not overclaim"],
          ].map(([n, t]) => (
            <li
              key={n}
              className="flex items-center gap-4 rounded-xl bg-surface px-4 py-4 shadow-[var(--shadow-border)]"
            >
              <span className="font-display text-2xl font-medium text-accent">{n}</span>
              <span className="text-[1.02rem] text-ink">{t}</span>
            </li>
          ))}
        </ol>
      </section>

      {latest.length > 0 ? (
        <section className="border-t border-border bg-bg-warm/50">
          <div className="mx-auto w-full max-w-[80rem] px-4 py-16 sm:px-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-accent">
                  Recently added
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink">
                  Latest discoveries
                </h2>
              </div>
              <Link
                to="/discoveries"
                className="inline-flex items-center gap-1 text-sm font-medium text-accent no-underline hover:text-accent-hover"
              >
                View all
                <ArrowRight className="size-4" />
              </Link>
            </div>
            <EntryList
              className="mt-8"
              showCollection
              label="Latest discoveries"
              items={latest.map((item, index) => ({ ...item, index: index + 1 }))}
            />
          </div>
        </section>
      ) : null}
    </main>
  );
}
