import { useEffect, useState } from "react";
import { JumpNav, type JumpItem, type JumpSection } from "@/components/jump-nav";

type Item = { id: string; text: string; level: number };

export type PageSibling = { slug: string; title: string; group?: string };

export function PageToc({
  html,
  placement = "rail",
  siblings = [],
  currentSlug,
  categorySlug,
}: {
  html: string;
  placement?: "rail" | "menu";
  siblings?: PageSibling[];
  currentSlug?: string;
  categorySlug?: string;
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [active, setActive] = useState("");
  const showSiblings = siblings.length >= 4 && Boolean(categorySlug);

  useEffect(() => {
    const root = document.getElementById("article-body");
    if (!root) {
      setItems([]);
      return;
    }
    const headings = Array.from(root.querySelectorAll("h2, h3")) as HTMLHeadingElement[];
    const next: Item[] = headings.map((h, i) => {
      if (!h.id) {
        h.id = `s-${i}-${(h.textContent ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}`;
      }
      return { id: h.id, text: h.textContent ?? "", level: h.tagName === "H3" ? 3 : 2 };
    });
    setItems(next);
    if (headings.length === 0) {
      setActive("");
      return;
    }

    // Headings are short, so a thin intersection band often misses them.
    // The section in view is the last heading that has reached the header.
    const update = () => {
      const line = 132;
      let current = headings[0]?.id ?? "";
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= line) current = heading.id;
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
  }, [html]);

  const sections: JumpSection[] = [];
  if (items.length >= 2) {
    const headingItems: JumpItem[] = items.map((item) => ({
      key: item.id,
      label: item.text,
      level: item.level,
      href: `#${item.id}`,
    }));
    sections.push({
      id: "page",
      title: "On this page",
      tabLabel: "This page",
      hint: "Jump to a section",
      filterPlaceholder: "Find a section",
      ariaLabel: "On this page",
      resumeLabel: "Back to current section",
      unit: "section",
      showIndex: false,
      items: headingItems,
      activeKey: active,
      currentKind: "location",
      onSelect: setActive,
    });
  }
  if (showSiblings && categorySlug) {
    sections.push({
      id: "collection",
      title: "In this collection",
      tabLabel: "Collection",
      hint: "Open another entry",
      filterPlaceholder: "Find an entry",
      ariaLabel: "In this collection",
      resumeLabel: "Back to this entry",
      unit: "entry",
      showIndex: true,
      activeKey: currentSlug ?? "",
      currentKind: "page",
      items: siblings.map((item) => ({
        key: item.slug,
        label: item.title,
        group: item.group,
        categorySlug,
        entrySlug: item.slug,
      })),
    });
  }

  if (sections.length === 0) return null;

  return <JumpNav sections={sections} placement={placement} menuClassName="mt-6 lg:hidden" />;
}
