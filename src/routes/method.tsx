import { createFileRoute } from "@tanstack/react-router";
import { getMethodEssaysHtml, getTemplateHtml } from "@/lib/content";

export const Route = createFileRoute("/method")({ component: Method });

function Method() {
  const template = getTemplateHtml();
  const essays = getMethodEssaysHtml();
  return (
    <main className="mx-auto w-full max-w-[80rem] px-4 py-12 sm:px-6 sm:py-16">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <article className="max-w-[42rem]">
          <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-accent">
            Method
          </p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">
            How the entries are written
          </h1>
          <div className="prose-article mt-8">
            <p>
              Each item is meant to be used, not merely collected. A typical entry opens with a
              short summary of the find or argument, then the date and setting, then a section
              titled <strong>Relevance / Why This Supports the Christian Worldview</strong>. That
              last part is the point of the database: it states what claim the evidence actually
              bears on, instead of stopping at “this is interesting” or “this is consistent with
              the Bible.”
            </p>
            <p>
              Strength ratings run from 1 to 5. They measure how strongly the item supports the
              Christian claim after the scholarly debate is taken into account — not how
              inspiring the story feels. A 3 is not a failure. It usually means the data are
              real and relevant, but limited in scope or still contested.
            </p>
            <p>
              The same standard applies across categories. We prefer primary sources and
              peer-reviewed work. We state the scholarly consensus, including critical and
              skeptical views. We distinguish direct confirmation (the Pilate Stone names
              Pilate) from inference (fine-tuning is better explained by design). We do not
              overclaim.
            </p>
            <h2>Strength scale</h2>
            <ul>
              <li>
                <strong>5/5</strong> — Extremely strong, widely accepted primary evidence with
                high relevance to core Christian claims.
              </li>
              <li>
                <strong>4/5</strong> — Strong and significant, though some interpretive debate
                remains.
              </li>
              <li>
                <strong>3/5</strong> — Supportive and relevant, but more limited in scope or
                still developing.
              </li>
              <li>
                <strong>2/5</strong> — Mildly supportive or highly contested.
              </li>
              <li>
                <strong>1/5</strong> — Weak or only tangentially related.
              </li>
            </ul>
          </div>
        </article>
        <aside className="rounded-xl bg-surface p-6 shadow-[var(--shadow-border)] lg:sticky lg:top-24 lg:self-start">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-subtle">
            Required fields
          </p>
          <ol className="mt-4 space-y-3 text-sm text-fg">
            {[
              "Summary",
              "Discovery / date / context",
              "Relevance to the Christian claim",
              "Primary sources",
              "Scholarly assessment + rating",
              "Counterarguments & responses",
              "Further leads",
            ].map((item, i) => (
              <li key={item} className="flex gap-3">
                <span className="tabular-nums text-accent">{String(i + 1).padStart(2, "0")}</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </aside>
      </div>
      <section className="prose-article mt-16 max-w-[42rem]">
        <div dangerouslySetInnerHTML={{ __html: essays }} />
      </section>
      <section className="mt-16 max-w-[42rem]">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.03em] text-ink">
          Official template
        </h2>
        <div
          className="prose-article mt-6"
          dangerouslySetInnerHTML={{ __html: template }}
        />
      </section>
    </main>
  );
}
