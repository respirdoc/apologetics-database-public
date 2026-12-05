import { createFileRoute } from "@tanstack/react-router";
import { EntryList } from "@/components/entry-list";
import { getEmergingEntries, getResearchLogHtml } from "@/lib/content";

export const Route = createFileRoute("/discoveries")({ component: Discoveries });

function Discoveries() {
  const latest = getEmergingEntries();
  const logHtml = getResearchLogHtml();

  return (
    <main className="mx-auto w-full max-w-[80rem] px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-accent">
        Status, not a collection
      </p>
      <h1 className="mt-3 max-w-3xl font-display text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">
        Discoveries
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
        Emerging is a mark on an entry, not a room of its own. A new item is filed in the collection
        it belongs to, with a status line, and listed here newest first while that line remains.
      </p>

      <EntryList
        className="mt-8"
        showCollection
        label="Latest discoveries"
        items={latest.map((item, index) => ({ ...item, index: index + 1 }))}
      />

      <section className="prose-article mt-16 max-w-[42rem]">
        <div dangerouslySetInnerHTML={{ __html: logHtml }} />
      </section>
    </main>
  );
}
