import { Link } from "@tanstack/react-router";
import { SECTIONS, categoriesInSection } from "@/lib/categories";
import { assetUrl } from "@/lib/utils";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-bg-warm">
      <div className="mx-auto grid w-full max-w-[80rem] gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.2fr_2fr]">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 no-underline"
            aria-label="Apologetics Database home"
          >
            <img src={assetUrl("/images/brand/icon.png")} alt="" className="size-9 sm:size-10" />
            <span className="flex flex-col leading-none">
              <span className="font-display text-[1.02rem] font-semibold tracking-[-0.03em] text-ink">
                Apologetics
              </span>
              <span className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted">
                Database
              </span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-[0.95rem] leading-relaxed text-muted">
            A living library of manuscript, historical, archaeological, scientific, and
            philosophical evidence for the Christian faith — written with sources, ratings,
            and the critical literature in view.
          </p>
          <div className="mt-4 flex flex-col gap-1.5">
            <Link to="/discoveries" className="text-[0.92rem] text-muted no-underline hover:text-accent">
              Discoveries
            </Link>
            <Link to="/sources" className="text-[0.92rem] text-muted no-underline hover:text-accent">
              Sources
            </Link>
            <Link to="/method" className="text-[0.92rem] text-muted no-underline hover:text-accent">
              How entries are written
            </Link>
          </div>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {SECTIONS.map((section) => (
            <div key={section.id}>
              <Link
                to="/browse"
                hash={section.anchor}
                className="text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-subtle no-underline hover:text-accent"
              >
                <span className="inline-flex items-baseline gap-2">
                  <span>{section.roman}</span>
                  <span>{section.title}</span>
                </span>
              </Link>
              <div className="mt-3 flex flex-col gap-1.5">
                {categoriesInSection(section.id).map((c) => (
                  <Link
                    key={c.slug}
                    to="/c/$slug"
                    params={{ slug: c.slug }}
                    className="text-[0.92rem] text-muted no-underline hover:text-accent"
                  >
                    {c.navLabel}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <p
        className="mx-auto w-full max-w-[80rem] border-t border-border px-4 py-5 text-[0.8rem] text-subtle sm:px-6"
        suppressHydrationWarning
      >
        © {new Date().getFullYear()} Apologetics Database. Ratings measure evidential force, not devotion.
      </p>
    </footer>
  );
}
