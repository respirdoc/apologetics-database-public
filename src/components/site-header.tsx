import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { CATEGORY_BY_SLUG, SECTIONS, categoriesInSection, type SectionId } from "@/lib/categories";
import { cn, assetUrl } from "@/lib/utils";
import { SearchOverlay } from "@/components/search-overlay";

type NavItem = {
  id: string;
  label: string;
  to: "/browse" | "/discoveries" | "/sources" | "/method";
  hash?: string;
  section?: SectionId;
  match: (path: string, hash: string) => boolean;
};

function categorySection(path: string): SectionId | undefined {
  const slug = path.match(/^\/c\/([^/]+)/)?.[1];
  return slug ? CATEGORY_BY_SLUG[slug]?.section : undefined;
}

const NAV: NavItem[] = [
  ...SECTIONS.map((section) => ({
    id: section.id,
    label: section.roman === "I" ? "God" : section.roman === "II" ? "Bible" : section.roman === "III" ? "Jesus" : section.roman === "IV" ? "Objections" : "Worldviews",
    to: "/browse" as const,
    hash: section.anchor,
    section: section.id,
    match: (path: string, hash: string) =>
      categorySection(path) === section.id ||
      (path === "/browse" && (hash === section.anchor || hash === `#${section.anchor}`)),
  })),
  {
    id: "discoveries",
    label: "Discoveries",
    to: "/discoveries",
    match: (p) => p.startsWith("/discoveries"),
  },
  {
    id: "sources",
    label: "Sources",
    to: "/sources",
    match: (p) => p.startsWith("/sources"),
  },
  {
    id: "method",
    label: "Method",
    to: "/method",
    match: (p) => p === "/method",
  },
];

export function SiteHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const hash = useRouterState({ select: (s) => s.location.hash });
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [indicator, setIndicator] = useState({ x: 0, w: 0, o: 0 });
  const navRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === "/" && !e.metaKey && !e.ctrlKey) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen || searchOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen, searchOpen]);

  const moveIndicator = (el: HTMLElement | null, visible: boolean) => {
    const nav = navRef.current;
    if (!nav || !el) {
      setIndicator((s) => ({ ...s, o: 0 }));
      return;
    }
    const nr = nav.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    setIndicator({
      x: r.left - nr.left,
      w: r.width,
      o: visible ? 1 : 0,
    });
  };

  const activeId = NAV.find((n) => n.match(pathname, hash))?.id;

  useEffect(() => {
    if (!activeId) {
      setIndicator((s) => ({ ...s, o: 0 }));
      return;
    }
    moveIndicator(itemRefs.current[activeId] ?? null, true);
  }, [activeId, pathname]);

  return (
    <>
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <header
        className={cn("site-header", scrolled && "is-scrolled")}
        onMouseLeave={() => {
          setMegaOpen(false);
          const active = activeId ? itemRefs.current[activeId] : null;
          moveIndicator(active ?? null, Boolean(active));
        }}
      >
        <div className="mx-auto flex h-[4.25rem] w-full max-w-[80rem] items-center justify-between gap-4 px-4 sm:h-[4.75rem] sm:px-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 no-underline"
            aria-label="Apologetics Database home"
          >
            <img
              src={assetUrl("/images/brand/icon.png")}
              alt=""
              className="size-9 sm:size-10"
            />
            <span className="flex flex-col leading-none">
              <span className="font-display text-[1.02rem] font-semibold tracking-[-0.03em] text-ink">
                Apologetics
              </span>
              <span className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted">
                Database
              </span>
            </span>
          </Link>

          <nav
            ref={navRef}
            className="relative hidden items-center lg:flex"
            aria-label="Primary"
          >
            {NAV.map((item) => (
              <span
                key={item.id}
                ref={(el) => {
                  itemRefs.current[item.id] = el;
                }}
                className="relative"
                onMouseEnter={(e) => {
                  setMegaOpen(Boolean(item.section));
                  moveIndicator(e.currentTarget, true);
                }}
              >
                <Link
                  to={item.to}
                  hash={item.hash}
                  className={cn("nav-link", item.match(pathname, hash) && "is-active")}
                  onClick={() => setMegaOpen(false)}
                >
                  {item.label}
                </Link>
              </span>
            ))}
            <span
              className="nav-indicator"
              style={{
                transform: `translateX(${indicator.x}px)`,
                width: indicator.w,
                opacity: indicator.o,
              }}
            />
          </nav>

          <div className="flex items-center gap-1">
            <button
              type="button"
              className="pressable inline-flex h-11 min-h-11 items-center gap-2 rounded-full px-3 text-muted transition-colors duration-150 hover:bg-accent-soft hover:text-ink"
              onClick={() => {
                setMegaOpen(false);
                setSearchOpen(true);
              }}
              aria-label="Search"
            >
              <Search className="icon-optical size-4" />
              <span className="hidden text-sm font-medium sm:inline">Search</span>
              <kbd className="hidden rounded-md bg-bg-warm px-1.5 py-0.5 text-[0.65rem] font-medium text-subtle lg:inline">
                ⌘K
              </kbd>
            </button>
            <button
              type="button"
              className={cn("hamburger pressable lg:hidden", drawerOpen && "is-open")}
              aria-label={drawerOpen ? "Close menu" : "Open menu"}
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen((v) => !v)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
        <div
          className={cn("mega-panel hidden lg:block", megaOpen && "is-open")}
          onMouseEnter={() => setMegaOpen(true)}
        >
          <div className="mega-panel-inner">
            <div className="grid gap-4 p-3 lg:grid-cols-5">
              {SECTIONS.map((section) => (
                <div key={section.id}>
                  <Link
                    to="/browse"
                    hash={section.anchor}
                    className="block px-2 text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-accent no-underline"
                    onClick={() => setMegaOpen(false)}
                  >
                    <span className="inline-flex items-baseline gap-2">
                      <span>{section.roman}</span>
                      <span>{section.title}</span>
                    </span>
                  </Link>
                  <div className="mt-2 flex flex-col">
                    {categoriesInSection(section.id).map((c) => (
                      <Link
                        key={c.slug}
                        to="/c/$slug"
                        params={{ slug: c.slug }}
                        className="rounded-lg px-2 py-1.5 text-[0.9rem] font-medium text-ink no-underline hover:bg-accent-soft"
                        onClick={() => setMegaOpen(false)}
                      >
                        {c.navLabel}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className={cn("drawer lg:hidden", drawerOpen && "is-open")} aria-hidden={!drawerOpen}>
        <button
          className="drawer-backdrop"
          type="button"
          aria-label="Close menu"
          onClick={() => setDrawerOpen(false)}
        />
        <div className="drawer-panel">
          <p className="mb-4 text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-subtle">
            Navigate
          </p>
          <div className="flex flex-col gap-1">
            {NAV.filter((item) => !item.section).map((item) => (
              <Link
                key={item.id}
                to={item.to}
                className="rounded-lg px-2 py-3 font-display text-2xl font-medium tracking-[-0.03em] text-ink no-underline"
                onClick={() => setDrawerOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </div>
          {SECTIONS.map((section) => (
            <div key={section.id} className="mt-6">
              <Link
                to="/browse"
                hash={section.anchor}
                className="px-2 text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-subtle no-underline"
                onClick={() => setDrawerOpen(false)}
              >
                <span className="inline-flex items-baseline gap-2">
                  <span>{section.roman}</span>
                  <span>{section.title}</span>
                </span>
              </Link>
              <div className="mt-1 flex flex-col">
                {categoriesInSection(section.id).map((c) => (
                  <Link
                    key={c.slug}
                    to="/c/$slug"
                    params={{ slug: c.slug }}
                    className="rounded-md px-2 py-2 text-[0.95rem] text-fg no-underline hover:bg-accent-soft"
                    onClick={() => setDrawerOpen(false)}
                  >
                    {c.navLabel}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <SearchOverlay
        open={searchOpen}
        query={query}
        onQuery={setQuery}
        onClose={() => setSearchOpen(false)}
      />
    </>
  );
}
