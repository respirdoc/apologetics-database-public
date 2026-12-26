import { useEffect, useId, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, ChevronUp, Search, X } from "lucide-react";
import { isSearchableQuery, matchesSearch, normalizeSearchText } from "@/lib/search-normalize";
import { cn } from "@/lib/utils";

export type JumpItem = {
  key: string;
  label: string;
  group?: string;
  level?: number;
  href?: string;
  categorySlug?: string;
  entrySlug?: string;
};

export type JumpSection = {
  id: string;
  title: string;
  tabLabel: string;
  hint: string;
  filterPlaceholder: string;
  ariaLabel: string;
  resumeLabel: string;
  /** Used in the paging buttons: "Earlier entries" or "Earlier sections". */
  unit: "entry" | "section";
  /** Collection entries are numbered here. Headings often already include their own numbers. */
  showIndex?: boolean;
  items: JumpItem[];
  activeKey: string;
  currentKind: "location" | "page";
  onSelect?: (key: string) => void;
};

const STICKY_TOP = 96;
const VIEWPORT_GAP = 16;
const MIN_WINDOW = 4;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/**
 * How many rows fit in the sticky rail. Long lists page with buttons instead of
 * scrolling inside the column.
 */
function railCapacity(viewportHeight: number, itemCount: number, withTabs: boolean) {
  const maxHeight = Math.max(280, viewportHeight - STICKY_TOP - VIEWPORT_GAP);
  const chrome = 36 + (withTabs ? 92 : 76);
  const row = 58;
  if (itemCount <= 0) return MIN_WINDOW;
  if (itemCount * row <= maxHeight - chrome) return itemCount;
  const controls = 44 + 72 + 28;
  return Math.max(
    MIN_WINDOW,
    Math.min(itemCount, Math.floor((maxHeight - chrome - controls) / row)),
  );
}

function followOffset(count: number, activeIndex: number, windowSize: number) {
  if (count <= windowSize) return 0;
  const index = activeIndex < 0 ? 0 : activeIndex;
  return clamp(index - Math.floor((windowSize - 1) / 2), 0, count - windowSize);
}

function closeOnAnchorClick(event: React.MouseEvent<HTMLDetailsElement>) {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const link = target.closest("a");
  if (!link) return;
  const details = event.currentTarget;
  const href = link.getAttribute("href") ?? "";
  // Closing the disclosure in the same click cancels the browser's hash scroll.
  // Collapse first, then move to the target once the layout has settled.
  if (href.startsWith("#")) {
    event.preventDefault();
    const id = decodeURIComponent(href.slice(1));
    details.open = false;
    requestAnimationFrame(() => {
      const node = document.getElementById(id);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      node?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      if (location.hash !== `#${id}`) history.pushState(null, "", `#${id}`);
    });
    return;
  }
  details.open = false;
}

function plural(unit: JumpSection["unit"]) {
  return unit === "entry" ? "entries" : "sections";
}

export function JumpNav({
  sections,
  placement,
  menuClassName,
  railClassName,
  chrome = "panel",
}: {
  sections: JumpSection[];
  placement: "rail" | "menu";
  menuClassName?: string;
  railClassName?: string;
  /** Collection pages use a flat rail. Entry pages keep the bordered panel. */
  chrome?: "panel" | "plain";
}) {
  const [override, setOverride] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [pinnedOffset, setPinnedOffset] = useState<number | null>(null);
  const [cap, setCap] = useState(MIN_WINDOW);
  const cardRef = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const listId = useId();
  const tabPrefix = useId();

  const preferred = sections.find((section) => section.id === "page") ?? sections[0];
  const selected =
    (override ? sections.find((section) => section.id === override) : undefined) ?? preferred;
  const withTabs = sections.length > 1;
  const itemCount = selected?.items.length ?? 0;
  const signature = selected
    ? `${selected.id}:${selected.items.map((item) => item.key).join("|")}`
    : "";

  useEffect(() => {
    setQuery("");
    setPinnedOffset(null);
  }, [signature]);

  useEffect(() => {
    if (placement !== "rail") return;
    const apply = () => setCap(railCapacity(window.innerHeight, itemCount, withTabs));
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, [placement, itemCount, withTabs]);

  useEffect(() => {
    if (placement !== "rail") return;
    const el = cardRef.current;
    if (!el || el.offsetHeight === 0 || cap <= MIN_WINDOW) return;
    const maxHeight = window.innerHeight - STICKY_TOP - VIEWPORT_GAP;
    if (el.offsetHeight <= maxHeight + 8) return;
    const drop = Math.max(1, Math.ceil((el.offsetHeight - maxHeight) / 56));
    setCap((current) => Math.max(MIN_WINDOW, current - drop));
  }, [cap, placement, signature, query, pinnedOffset, withTabs]);

  if (!selected || sections.length === 0) return null;

  const filtering = query.trim().length > 0;
  const windowSize = placement === "rail" ? cap : selected.items.length;
  const activeIndex = selected.items.findIndex((item) => item.key === selected.activeKey);
  const activeItem = activeIndex >= 0 ? selected.items[activeIndex] : undefined;
  const needle = normalizeSearchText(query);
  const matched = filtering
    ? selected.items.filter((item) => {
        const hay = `${item.label} ${item.group ?? ""}`;
        if (!isSearchableQuery(query)) return normalizeSearchText(hay).includes(needle);
        return matchesSearch(hay, query);
      })
    : selected.items;
  const paged = placement === "rail" && !filtering && selected.items.length > windowSize;
  const maxOffset = Math.max(0, selected.items.length - windowSize);
  const offset = paged
    ? clamp(
        pinnedOffset ?? followOffset(selected.items.length, activeIndex, windowSize),
        0,
        maxOffset,
      )
    : 0;
  const visible = filtering
    ? matched.slice(0, placement === "rail" ? windowSize : matched.length)
    : selected.items.slice(offset, offset + (paged ? windowSize : selected.items.length));
  const earlier = paged ? offset : 0;
  const later = paged ? selected.items.length - (offset + visible.length) : 0;
  const showFilter = selected.items.length > (placement === "rail" ? windowSize : 8);
  const hiddenMatches = filtering ? Math.max(0, matched.length - visible.length) : 0;
  const activeVisible = visible.some((item) => item.key === selected.activeKey);
  const numbers = new Map(selected.items.map((item, index) => [item.key, index + 1]));
  const unitLabel = plural(selected.unit);

  const move = (direction: -1 | 1) => {
    const current = pinnedOffset ?? followOffset(selected.items.length, activeIndex, windowSize);
    setPinnedOffset(clamp(current + direction * windowSize, 0, maxOffset));
  };

  const onNavKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>("a[href]"));
    if (target instanceof HTMLInputElement) {
      if (event.key === "ArrowDown" && links[0]) {
        event.preventDefault();
        links[0].focus();
      }
      if (event.key === "Escape" && query) {
        event.preventDefault();
        setQuery("");
      }
      return;
    }
    const index = links.indexOf(target as HTMLAnchorElement);
    if (index === -1) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      links[Math.min(links.length - 1, index + 1)]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (index === 0) event.currentTarget.querySelector("input")?.focus();
      else links[index - 1]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      links[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      links[links.length - 1]?.focus();
    }
  };

  const body = (
    <div>
      {withTabs ? (
        <div
          role="tablist"
          aria-label="Page sections"
          className="grid grid-cols-2 gap-1 rounded-lg bg-bg p-1"
        >
          {sections.map((section, index) => {
            const selectedTab = section.id === selected.id;
            return (
              <button
                key={section.id}
                type="button"
                role="tab"
                id={`${tabPrefix}-tab-${section.id}`}
                aria-selected={selectedTab}
                aria-controls={`${tabPrefix}-panel`}
                tabIndex={selectedTab ? 0 : -1}
                className={cn(
                  "pressable rounded-md px-2 py-1.5 text-[0.78rem] font-semibold tracking-[-0.01em] transition-colors duration-150",
                  selectedTab
                    ? "bg-surface text-ink shadow-[var(--shadow-border)]"
                    : "text-muted hover:text-ink",
                )}
                onClick={() => setOverride(section.id)}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
                  event.preventDefault();
                  const delta = event.key === "ArrowRight" ? 1 : -1;
                  const next = sections[(index + delta + sections.length) % sections.length];
                  setOverride(next.id);
                  requestAnimationFrame(() => {
                    document.getElementById(`${tabPrefix}-tab-${next.id}`)?.focus();
                  });
                }}
              >
                {section.tabLabel}
                <span className="ml-1 tabular-nums text-subtle">{section.items.length}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      <div
        role={withTabs ? "tabpanel" : undefined}
        id={withTabs ? `${tabPrefix}-panel` : undefined}
        aria-labelledby={withTabs ? `${tabPrefix}-tab-${selected.id}` : undefined}
        className={withTabs ? "mt-3" : undefined}
        onKeyDown={onNavKeyDown}
      >
        {placement === "rail" && !withTabs ? (
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-subtle">
              {selected.title}
            </p>
            <p className="text-[0.68rem] font-medium tabular-nums text-subtle">
              {selected.items.length}
            </p>
          </div>
        ) : null}
        {placement === "rail" || withTabs ? (
          <p
            className={cn(
              "text-[0.84rem] leading-snug text-muted",
              placement === "rail" && !withTabs && "mt-1",
            )}
          >
            {selected.hint}
          </p>
        ) : null}

        {showFilter ? (
          <div className="mt-3">
            <label htmlFor={inputId} className="sr-only">
              {selected.filterPlaceholder}
            </label>
            <div
              className={cn(
                "flex items-center gap-2 rounded-lg px-2.5 py-2",
                chrome === "plain" ? "border border-border bg-surface/70" : "bg-bg",
              )}
            >
              <Search className="icon-optical size-3.5 shrink-0 text-subtle" aria-hidden="true" />
              <input
                id={inputId}
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPinnedOffset(null);
                }}
                placeholder={selected.filterPlaceholder}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                aria-controls={listId}
                className="min-w-0 flex-1 bg-transparent text-[0.86rem] text-ink outline-none placeholder:text-subtle [&::-webkit-search-cancel-button]:hidden"
              />
              {query ? (
                <button
                  type="button"
                  className="pressable rounded-md p-0.5 text-subtle hover:text-ink"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery("");
                    document.getElementById(inputId)?.focus();
                  }}
                >
                  <X className="icon-optical size-3.5" />
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        <p className="sr-only" aria-live="polite">
          {filtering
            ? matched.length === 0
              ? "No matches"
              : `${matched.length} ${matched.length === 1 ? "match" : "matches"}`
            : ""}
        </p>

        {!activeVisible && activeItem && (filtering || paged) ? (
          <button
            type="button"
            className="pressable mt-3 w-full rounded-lg bg-accent-soft px-2.5 py-2 text-left"
            onClick={() => {
              setQuery("");
              setPinnedOffset(null);
            }}
          >
            <span className="block text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-accent">
              {selected.resumeLabel}
            </span>
            <span className="mt-0.5 block text-[0.84rem] font-medium leading-snug text-ink">
              {activeItem.label}
            </span>
          </button>
        ) : null}

        <nav className="mt-3" aria-label={selected.ariaLabel}>
          {paged ? (
            <button
              type="button"
              className="pressable mb-1 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[0.8rem] font-medium text-accent transition-colors duration-150 hover:bg-accent-soft disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent"
              disabled={earlier === 0}
              onClick={() => move(-1)}
              aria-label={
                earlier === 0 ? `No earlier ${unitLabel}` : `Show ${earlier} earlier ${unitLabel}`
              }
            >
              <ChevronUp className="icon-optical size-3.5" aria-hidden="true" />
              Earlier {unitLabel}
              <span className="ml-auto tabular-nums text-subtle">{earlier > 0 ? earlier : ""}</span>
            </button>
          ) : null}

          {visible.length === 0 ? (
            <p className="px-2 py-3 text-[0.84rem] leading-snug text-muted">
              No matches for “{query.trim()}”.
            </p>
          ) : (
            <ul id={listId} className="flex flex-col gap-0.5">
              {visible.map((item, index) => {
                const current = item.key === selected.activeKey;
                const showGroup = Boolean(item.group) && item.group !== visible[index - 1]?.group;
                const className = cn(
                  "flex w-full items-start gap-2 rounded-lg px-2 py-2 text-left text-[0.88rem] leading-snug text-muted no-underline transition-colors duration-150 hover:bg-bg-warm hover:text-ink",
                  item.level === 3 && "py-1.5 pl-4 text-[0.82rem]",
                  current &&
                    "bg-accent-soft text-ink shadow-[inset_3px_0_0_var(--color-accent)]",
                );
                const label = (
                  <>
                    {selected.showIndex !== false ? (
                      <span
                        className={cn(
                          "mt-0.5 w-5 shrink-0 text-right text-[0.72rem] tabular-nums",
                          current ? "text-accent" : "text-subtle",
                        )}
                        aria-hidden="true"
                      >
                        {numbers.get(item.key)}
                      </span>
                    ) : null}
                    <span className="min-w-0 flex-1">{item.label}</span>
                  </>
                );
                const onClick = () => {
                  selected.onSelect?.(item.key);
                  setPinnedOffset(null);
                };
                return (
                  <li key={item.key}>
                    {showGroup ? (
                      <p className="mb-1 mt-2 px-2 text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-subtle">
                        {item.group}
                      </p>
                    ) : null}
                    {item.href ? (
                      <a
                        href={item.href}
                        className={className}
                        aria-current={current ? selected.currentKind : undefined}
                        onClick={onClick}
                      >
                        {label}
                      </a>
                    ) : item.categorySlug && item.entrySlug ? (
                      <Link
                        to="/c/$slug/$entry"
                        params={{ slug: item.categorySlug, entry: item.entrySlug }}
                        className={className}
                        aria-current={current ? selected.currentKind : undefined}
                        onClick={onClick}
                      >
                        {label}
                      </Link>
                    ) : (
                      <span className={className}>{label}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {paged ? (
            <button
              type="button"
              className="pressable mt-1 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[0.8rem] font-medium text-accent transition-colors duration-150 hover:bg-accent-soft disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent"
              disabled={later === 0}
              onClick={() => move(1)}
              aria-label={
                later === 0 ? `No later ${unitLabel}` : `Show ${later} later ${unitLabel}`
              }
            >
              <ChevronDown className="icon-optical size-3.5" aria-hidden="true" />
              Later {unitLabel}
              <span className="ml-auto tabular-nums text-subtle">{later > 0 ? later : ""}</span>
            </button>
          ) : null}
        </nav>

        {filtering && hiddenMatches > 0 ? (
          <p className="px-2 pt-2 text-[0.72rem] leading-snug text-subtle">
            {visible.length} of {matched.length} matches. Keep typing to narrow.
          </p>
        ) : filtering && matched.length > 0 ? (
          <p className="px-2 pt-2 text-[0.72rem] tabular-nums text-subtle">
            {matched.length} {matched.length === 1 ? "match" : "matches"}
          </p>
        ) : paged ? (
          <p className="px-2 pt-2 text-[0.72rem] tabular-nums text-subtle">
            {offset + 1}–{offset + visible.length} of {selected.items.length}
          </p>
        ) : null}
      </div>
    </div>
  );

  if (placement === "menu") {
    const menuTitle = withTabs ? "Contents" : selected.title;
    const menuHint = withTabs ? "Jump to a section, or open another entry" : selected.hint;
    if (chrome === "plain") {
      return (
        <details
          className={cn("group border-y border-border", menuClassName)}
          onClick={closeOnAnchorClick}
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-2.5 text-[0.92rem] font-medium text-ink marker:content-none [&::-webkit-details-marker]:hidden">
            <span>{withTabs ? menuTitle : selected.hint}</span>
            <span className="ml-auto inline-flex items-center gap-2 text-subtle">
              <span className="text-[0.75rem] tabular-nums">{selected.items.length}</span>
              <ChevronDown
                className="jump-chevron icon-optical size-4 shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-180"
                aria-hidden="true"
              />
            </span>
          </summary>
          <div className="max-h-[min(26rem,62vh)] overflow-y-auto overscroll-contain border-t border-border pb-2">
            {body}
          </div>
        </details>
      );
    }
    return (
      <details
        className={cn("group rounded-xl bg-surface shadow-[var(--shadow-border)]", menuClassName)}
        onClick={closeOnAnchorClick}
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 marker:content-none [&::-webkit-details-marker]:hidden">
          <span>
            <span className="block text-[0.92rem] font-medium text-ink">{menuTitle}</span>
            <span className="mt-0.5 block text-[0.78rem] text-muted">{menuHint}</span>
          </span>
          <ChevronDown
            className="jump-chevron icon-optical size-4 shrink-0 text-subtle transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <div className="border-t border-border px-3 py-3">{body}</div>
      </details>
    );
  }

  if (chrome === "plain") {
    return (
      <aside
        className={cn(
          "sidebar-scroll sticky top-24 z-10 hidden max-h-[calc(100dvh-6.75rem)] min-h-0 min-w-0 self-start overflow-y-auto overscroll-contain lg:block",
          railClassName,
        )}
      >
        <div ref={cardRef} className="border-l border-border py-0.5 pl-4">
          {body}
        </div>
      </aside>
    );
  }

  return (
    <aside className="sticky top-24 hidden min-w-0 lg:block">
      <div ref={cardRef} className="rounded-xl bg-surface p-3.5 shadow-[var(--shadow-border)]">
        {body}
      </div>
    </aside>
  );
}
