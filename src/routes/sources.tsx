import { createFileRoute } from "@tanstack/react-router";
import { getSourcesHtml } from "@/lib/content";

export const Route = createFileRoute("/sources")({ component: Sources });

function Sources() {
  const html = getSourcesHtml();
  return (
    <main className="mx-auto w-full max-w-[46rem] px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-accent">
        Reference
      </p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">
        Sources
      </h1>
      <p className="mt-4 text-lg leading-relaxed text-muted">
        The bibliography for the collections. Arguments stay on the collection pages. This page
        is the citation list.
      </p>
      <article
        className="prose-article mt-10"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </main>
  );
}
