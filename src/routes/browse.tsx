import { createFileRoute } from "@tanstack/react-router";
import { CategoryCard } from "@/components/category-card";
import { SECTIONS, categoriesInSection } from "@/lib/categories";
import { getCategoryDoc } from "@/lib/content";

export const Route = createFileRoute("/browse")({ component: Browse });

function Browse() {
  return (
    <main className="mx-auto w-full max-w-[80rem] px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-accent">
        The case
      </p>
      <h1 className="mt-3 max-w-3xl font-display text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">
        Five questions, one standard
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        Follow the sections in order if you are new here. Each one says what to open first and
        what it is not claiming. An entry still states what the evidence supports, how strong
        that support is, and where the debate remains.
      </p>

      {SECTIONS.map((section) => {
        const docs = categoriesInSection(section.id)
          .map((meta) => getCategoryDoc(meta.slug))
          .filter((doc) => doc !== undefined);
        return (
          <section key={section.id} id={section.anchor} className="mt-14 scroll-mt-28">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-accent">
              {section.roman}
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink">
              {section.title}
            </h2>
            <p className="mt-3 text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-subtle">
              How to read this
            </p>
            <p className="mt-2 max-w-2xl text-[0.98rem] leading-relaxed text-muted">
              {section.intro}
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {docs.map((doc) => (
                <CategoryCard key={doc.meta.slug} doc={doc} />
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}
