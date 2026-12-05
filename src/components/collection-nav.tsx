import { useEffect, useState } from "react";
import type { CategoryDoc } from "@/lib/content";
import { JumpNav, type JumpSection } from "@/components/jump-nav";

export function entryAnchor(categorySlug: string, entrySlug: string) {
  return `e-${categorySlug}-${entrySlug}`;
}

export function CollectionNav({
  doc,
  placement,
}: {
  doc: CategoryDoc;
  placement: "rail" | "menu";
}) {
  const entries = doc.entries;
  const [active, setActive] = useState(entries[0]?.slug ?? "");

  useEffect(() => {
    const nodes = entries
      .map((entry) => ({
        slug: entry.slug,
        node: document.getElementById(entryAnchor(doc.meta.slug, entry.slug)),
      }))
      .filter((item): item is { slug: string; node: HTMLElement } => Boolean(item.node));
    if (nodes.length === 0) return;
    // Short rows sit several to a screen, so the active entry is the last one
    // that has reached the header, not the tallest intersecting card.
    const update = () => {
      const line = 132;
      let current = nodes[0].slug;
      for (const item of nodes) {
        if (item.node.getBoundingClientRect().top <= line) current = item.slug;
      }
      setActive((prev) => (prev === current ? prev : current));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [doc.meta.slug, entries]);

  const section: JumpSection = {
    id: "collection",
    title: "In this collection",
    tabLabel: "Collection",
    hint: "Jump to an entry",
    filterPlaceholder: "Find an entry",
    ariaLabel: "Entries in this collection",
    resumeLabel: "Back to current entry",
    unit: "entry",
    showIndex: true,
    activeKey: active,
    currentKind: "location",
    onSelect: setActive,
    items: entries.map((entry) => ({
      key: entry.slug,
      label: entry.displayTitle,
      group: entry.group,
      href: `#${entryAnchor(doc.meta.slug, entry.slug)}`,
    })),
  };

  return (
    <JumpNav
      sections={[section]}
      placement={placement}
      chrome="plain"
      menuClassName="mt-4 lg:hidden"
      railClassName="lg:col-start-2 lg:row-start-1 lg:row-span-2"
    />
  );
}
