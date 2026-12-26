import { marked } from "marked";
import { CATEGORIES, CATEGORY_BY_SLUG, type CategoryMeta } from "./categories";
import {
  compactSearchText,
  isSearchableQuery,
  matchesSearch,
  normalizeSearchText,
  searchTerms,
} from "./search-normalize";
import { assetUrl } from "./utils";

marked.setOptions({ gfm: true, breaks: false });

export type Strength = {
  label: string;
  value: number;
};

/** An entry still new enough to list on Discoveries. See TEMPLATE.md. */
export type EntryStatus = {
  kind: "emerging";
  /** ISO date the entry was added, `YYYY-MM-DD`. */
  added: string;
};

export type Entry = {
  slug: string;
  title: string;
  displayTitle: string;
  group?: string;
  summary: string;
  strength?: Strength;
  status?: EntryStatus;
  image?: string;
  imageAlt?: string;
  html: string;
  searchText: string;
};

export type DocBlock =
  | { kind: "entries"; group?: string; introHtml?: string; entries: Entry[] }
  | { kind: "prose"; title: string; html: string };

export type CategoryDoc = {
  meta: CategoryMeta;
  title: string;
  introHtml: string;
  lede: string;
  entries: Entry[];
  /** Reading order, including group intros and framing prose that are not entries. */
  blocks: DocBlock[];
  appendixHtml?: string;
};

const markdownModules = import.meta.glob("../content/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const docModules = import.meta.glob("../../docs/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const FILE_BY_NAME: Record<string, string> = {};
for (const [path, src] of Object.entries(markdownModules)) {
  const name = path.split("/").pop() ?? path;
  FILE_BY_NAME[name] = src;
}

const SKIP_HEADING =
  /^(works cited|overall assessment|how to use this page|index of categories|strength snapshot|selected sources)/i;

const IMAGE_HINTS: Array<{ test: RegExp; src: string; alt: string }> = [
  {
    test: /𝔭?52|rylands/i,
    src: "/images/manuscripts/p52-recto.jpg",
    alt: "Papyrus 52, a fragment of John 18",
  },
  {
    test: /𝔭?46|chester beatty|pauline/i,
    src: "/images/manuscripts/p46-2cor.jpg",
    alt: "Papyrus 46, a folio of 2 Corinthians",
  },
  {
    test: /𝔭?66|bodmer ii/i,
    src: "/images/manuscripts/p66-john.jpg",
    alt: "Papyrus 66, a leaf of the Gospel of John",
  },
  {
    test: /sinaiticus/i,
    src: "/images/manuscripts/sinaiticus.jpg",
    alt: "A leaf of Codex Sinaiticus",
  },
  {
    test: /vaticanus/i,
    src: "/images/manuscripts/vaticanus.jpg",
    alt: "Codex Vaticanus",
  },
  {
    test: /alexandrinus/i,
    src: "/images/manuscripts/alexandrinus.png",
    alt: "Codex Alexandrinus, beginning of John",
  },
  {
    test: /isaiah scroll|1qisa/i,
    src: "/images/manuscripts/isaiah-scroll.jpg",
    alt: "The Great Isaiah Scroll from Qumran",
  },
  {
    test: /josephus/i,
    src: "/images/jesus/josephus-portrait.jpg",
    alt: "Engraved portrait of Flavius Josephus",
  },
  {
    test: /tacitus/i,
    src: "/images/jesus/tacitus-annals-15-44.jpg",
    alt: "Medicean manuscript of Tacitus, Annals 15.44",
  },
  {
    test: /pilate/i,
    src: "/images/jesus/pilate-stone.jpg",
    alt: "The Pilate Stone from Caesarea Maritima",
  },
  {
    test: /caiaphas/i,
    src: "/images/jesus/caiaphas-ossuary.jpg",
    alt: "Ossuary associated with the high priest Caiaphas",
  },
  {
    test: /yehohanan|heel/i,
    src: "/images/jesus/yehohanan-heel.jpg",
    alt: "Heel bone of Yehohanan pierced by a crucifixion nail",
  },
  {
    test: /sepulchre|aedicule|empty tomb|rolling.stone/i,
    src: "/images/jesus/holy-sepulchre-aedicule.jpg",
    alt: "The Aedicule in the Church of the Holy Sepulchre",
  },
];

const FILE_LINKS: Record<string, string> = {
  "04-Medical-Deepened": "/c/medical",
  "09-Emerging-Discoveries": "/discoveries",
  "10-Bibliography-Index": "/sources",
  "12-Christianity-vs-Other-Worldviews": "/browse#other-worldviews",
};

function rewriteSource(md: string): string {
  let s = md.replace(/^---[\s\S]*?---\n/, "");
  s = s.replace(
    /\{\{\s*'(\/assets\/images\/[^']+)'\s*\|\s*relative_url\s*\}\}/g,
    (_, p: string) => p.replace("/assets", ""),
  );
  s = s.replace(
    /\[([^\]]+)\]\((\d{2}-[A-Za-z0-9.-]+)\.md(?:#[^)]+)?\)/g,
    (_m, text: string, file: string) => {
      if (FILE_LINKS[file]) return `[${text}](${FILE_LINKS[file]})`;
      const cat = CATEGORIES.find((c) => c.file.startsWith(file.slice(0, 2)));
      return cat ? `[${text}](/c/${cat.slug})` : `[${text}](/browse)`;
    },
  );
  s = s.replace(/^◦\s*/gm, "");
  return s;
}

function slugify(title: string): string {
  return title
    .replace(/^[0-9]+\.\s*/, "")
    .replace(/𝔓/g, "p")
    .replace(/א/g, "aleph")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

function displayTitle(title: string): string {
  return title.replace(/^[0-9]+\.\s*/, "").replace(/\s+/g, " ").trim();
}

function stripTags(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&/g, "&")
    .replace(/"/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/</g, "<")
    .replace(/>/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function nextDecodedChar(raw: string, index: number): { ch: string; next: number } {
  if (raw.startsWith("&#39;", index)) return { ch: "'", next: index + 5 };
  if (raw.startsWith("&nbsp;", index)) return { ch: " ", next: index + 6 };
  return { ch: raw[index] ?? "", next: index + 1 };
}

/**
 * Drop the opening of the intro when it repeats the lede already shown under the title.
 * If the first paragraph is exactly the lede, remove that paragraph. If the paragraph
 * continues past the lede, keep the rest of the wording, including any later markup.
 */
function omitRepeatedLede(html: string, lede: string): string {
  const lead = stripTags(lede);
  if (!lead) return html;
  const match = html.match(/^(\s*)(<p\b[^>]*>)([\s\S]*?)(<\/p>)/i);
  if (!match) return html;
  const [, space, open, inner, close] = match;
  const innerText = stripTags(inner);
  if (!innerText.startsWith(lead)) return html;
  const restOfDoc = html.slice(match[0].length);
  if (innerText === lead) return `${space}${restOfDoc}`.trim();

  let norm = "";
  let i = 0;
  while (i < inner.length && norm.length < lead.length) {
    if (inner[i] === "<") {
      const end = inner.indexOf(">", i);
      if (end === -1) return html;
      i = end + 1;
      continue;
    }
    const decoded = nextDecodedChar(inner, i);
    i = decoded.next;
    if (/\s/.test(decoded.ch)) {
      if (norm.length === 0 || norm.endsWith(" ")) continue;
      if (lead[norm.length] !== " ") return html;
      norm += " ";
      continue;
    }
    if (lead[norm.length] !== decoded.ch) return html;
    norm += decoded.ch;
  }
  if (norm !== lead) return html;
  const restInner = inner.slice(i).replace(/^(?:\s|&nbsp;)+/, "");
  if (!stripTags(restInner)) return `${space}${restOfDoc}`.trim();
  return `${space}${open}${restInner}${close}${restOfDoc}`;
}

function extractSummary(body: string): string {
  const labeled = body.match(
    /\*\*Summary\*\*\s*:?\s*([\s\S]*?)(?=\n\s*\*\*[A-Z]|<figure|\n#{2,3}\s|$)/i,
  );
  let text = labeled?.[1] ?? "";
  if (!text) {
    const plain = body
      .replace(/<figure[\s\S]*?<\/figure>/g, "")
      .replace(/!\[.*?\]\(.*?\)/g, "")
      .split("\n")
      .map((l) => l.trim())
      .find((l) => l && !l.startsWith("#") && !l.startsWith("|") && !l.startsWith("<"));
    text = plain ?? "";
  }
  return stripTags(text.replace(/\*+/g, " ").replace(/\s+/g, " ")).slice(0, 280);
}

function extractStrength(body: string): Strength | undefined {
  const m = body.match(
    /Strength[^\n]{0,40}?\*{0,2}(\d(?:\.\d+)?(?:\s*[–-]\s*\d(?:\.\d+)?)?)\s*\/\s*5/i,
  );
  if (!m) return undefined;
  const label = `${m[1].replace(/\s+/g, "")}/5`;
  const nums = m[1].split(/[–-]/).map((n) => Number.parseFloat(n.trim()));
  const value = nums.filter((n) => Number.isFinite(n)).pop() ?? 0;
  return { label, value };
}

function extractImage(body: string, title: string): { src: string; alt: string } | undefined {
  const img = body.match(/<img[^>]+src="([^"]+)"[^>]*(?:alt="([^"]*)")?[^>]*\/?>/i);
  if (img) {
    return { src: assetUrl(img[1]), alt: img[2] || displayTitle(title) };
  }
  const mdImg = body.match(/!\[([^\]]*)\]\(([^)]+)\)/);
  if (mdImg) return { src: assetUrl(mdImg[2]), alt: mdImg[1] || displayTitle(title) };
  const hint = IMAGE_HINTS.find((h) => h.test.test(title));
  if (hint) return { src: assetUrl(hint.src), alt: hint.alt };
  return undefined;
}

/**
 * Bold that opens a paragraph is a label ("Summary", "Scholarly Assessment").
 * A bold rating later in the sentence, as in "Strength: **5/5**.", must stay inline.
 * `:first-child` cannot tell those apart: it ignores the text node before the tag.
 */
function toHtml(md: string): string {
  if (!md.trim()) return "";
  let html = marked.parse(md, { async: false }) as string;
  html = html.replace(/(<p>\s*<strong>[^<]+<\/strong>)\s*:/g, "$1");
  html = html.replace(/<p>\s*<strong>/g, '<p><strong class="kicker">');
  html = html.replace(/(src=")(\/(?:images|assets)\/[^"]+)/g, (_m, a: string, p: string) => {
    return `${a}${assetUrl(p)}`;
  });
  html = html.replace(
    /href="(\/(?:c\/|discoveries|sources|method|browse)[^"]*)"/g,
    (_m, p: string) => `href="${assetUrl(p)}"`,
  );
  return html;
}

/** First line of an entry body. Documented in TEMPLATE.md. */
function extractStatus(body: string): EntryStatus | undefined {
  const m = body.match(/\*\*Status\*\*:\s*Emerging,\s*added\s+(\d{4}-\d{2}-\d{2})/i);
  if (!m) return undefined;
  return { kind: "emerging", added: m[1] };
}

type Heading = {
  level: 2 | 3;
  title: string;
  body: string;
};

function splitHeadings(md: string): { title: string; intro: string; headings: Heading[] } {
  const h1 = md.match(/^#\s+(.+)$/m);
  const title = h1?.[1]?.trim() ?? "";
  const re = /^(#{2,3})\s+(.+)$/gm;
  const found: Array<{ level: 2 | 3; title: string; at: number; len: number }> = [];
  let match: RegExpExecArray | null;
  while ((match = re.exec(md))) {
    found.push({
      level: match[1].length === 2 ? 2 : 3,
      title: match[2].trim(),
      at: match.index,
      len: match[0].length,
    });
  }
  if (found.length === 0) {
    const intro = h1 ? md.slice((h1.index ?? 0) + h1[0].length) : md;
    return { title, intro, headings: [] };
  }
  const introStart = h1 ? (h1.index ?? 0) + h1[0].length : 0;
  const intro = md.slice(introStart, found[0].at);
  const headings: Heading[] = found.map((h, i) => {
    const bodyStart = h.at + h.len;
    const bodyEnd = i + 1 < found.length ? found[i + 1].at : md.length;
    return { level: h.level, title: h.title, body: md.slice(bodyStart, bodyEnd).trim() };
  });
  return { title, intro, headings };
}

function hasSummary(body: string): boolean {
  return /\*\*Summary\*\*/i.test(body);
}

/** A level-2 section can opt out of the entry list without losing its text. */
function stripSectionMarker(body: string): {
  kind: "entry" | "group-intro" | "framing";
  body: string;
} {
  const m = body.match(/^\s*<!--\s*(group-intro|framing)\s*-->\s*/);
  if (!m) return { kind: "entry", body };
  const kind = m[1] === "group-intro" ? "group-intro" : "framing";
  return { kind, body: body.slice(m[0].length) };
}

function isAppendixTitle(title: string): boolean {
  return SKIP_HEADING.test(title);
}

function makeEntry(title: string, body: string, group?: string): Entry {
  const html = toHtml(body);
  const image = extractImage(body, title);
  const summary = extractSummary(body);
  return {
    slug: slugify(title),
    title,
    displayTitle: displayTitle(title),
    group,
    summary,
    strength: extractStrength(body),
    status: extractStatus(body),
    image: image?.src,
    imageAlt: image?.alt,
    html,
    searchText: `${displayTitle(title)} ${group ?? ""} ${summary} ${stripTags(html)}`.toLowerCase(),
  };
}

function mergeChildren(body: string, children: Heading[]): string {
  if (children.length === 0) return body;
  return `${body}\n\n${children.map((c) => `### ${c.title}\n\n${c.body}`).join("\n\n")}`.trim();
}

function parseCategoryMarkdown(meta: CategoryMeta, raw: string): CategoryDoc {
  const md = rewriteSource(raw);
  const { title, intro, headings } = splitHeadings(md);
  const entries: Entry[] = [];
  const appendixParts: string[] = [];
  const blocks: DocBlock[] = [];
  let open: Extract<DocBlock, { kind: "entries" }> | null = null;
  let inheritGroup: string | undefined;

  const appendEntry = (entry: Entry) => {
    entries.push(entry);
    if (open && (open.group ?? "") === (entry.group ?? "")) {
      open.entries.push(entry);
      return;
    }
    open = { kind: "entries", group: entry.group, entries: [entry] };
    blocks.push(open);
  };

  let i = 0;
  while (i < headings.length) {
    const h = headings[i];
    if (isAppendixTitle(h.title)) {
      appendixParts.push(`## ${h.title}\n\n${h.body}`);
      open = null;
      inheritGroup = undefined;
      i += 1;
      continue;
    }

    const children: Heading[] = [];
    let j = i + 1;
    if (h.level === 2) {
      while (j < headings.length && headings[j].level === 3) {
        children.push(headings[j]);
        j += 1;
      }
    }

    const marker = h.level === 2 ? stripSectionMarker(h.body) : { kind: "entry" as const, body: h.body };
    const body = marker.body;
    const childEntries = children.filter(
      (c) => hasSummary(c.body) && !isAppendixTitle(c.title),
    );
    const groupingChildren = children.length > 0 && childEntries.length > 0 && !hasSummary(body);

    if (h.level === 2 && marker.kind === "framing") {
      blocks.push({
        kind: "prose",
        title: displayTitle(h.title),
        html: toHtml(mergeChildren(body, children)),
      });
      open = null;
      inheritGroup = undefined;
      i = j;
      continue;
    }

    if (h.level === 2 && marker.kind === "group-intro") {
      const group = displayTitle(h.title);
      open = {
        kind: "entries",
        group,
        introHtml: mergeChildren(body, children).trim()
          ? toHtml(mergeChildren(body, children))
          : undefined,
        entries: [],
      };
      blocks.push(open);
      inheritGroup = group;
      i = j;
      continue;
    }

    if (groupingChildren) {
      const group = displayTitle(h.title);
      const groupBlock: Extract<DocBlock, { kind: "entries" }> = {
        kind: "entries",
        group,
        introHtml: body.trim() ? toHtml(body.trim()) : undefined,
        entries: [],
      };
      open = groupBlock;
      blocks.push(groupBlock);
      inheritGroup = undefined;
      for (const child of children) {
        if (isAppendixTitle(child.title)) {
          appendixParts.push(`### ${child.title}\n\n${child.body}`);
        } else if (child.body.trim().length > 40) {
          const entry = makeEntry(child.title, child.body, group);
          entries.push(entry);
          groupBlock.entries.push(entry);
        }
      }
      i = j;
      continue;
    }

    if (body.trim().length > 40 || children.length === 0) {
      appendEntry(makeEntry(h.title, mergeChildren(body, children), inheritGroup));
      i = j;
      continue;
    }

    i += 1;
  }

  const introHtmlFull = toHtml(intro.trim());
  const lede =
    stripTags(introHtmlFull).split(/(?<=\.)\s+/)[0] ||
    meta.blurb;
  const introHtml = omitRepeatedLede(introHtmlFull, lede);

  return {
    meta,
    title: title || meta.title,
    introHtml,
    lede,
    entries,
    blocks,
    appendixHtml: appendixParts.length ? toHtml(appendixParts.join("\n\n")) : undefined,
  };
}

const cache = new Map<string, CategoryDoc>();

export function getCategoryDoc(slug: string): CategoryDoc | undefined {
  if (cache.has(slug)) return cache.get(slug);
  const meta = CATEGORY_BY_SLUG[slug];
  if (!meta) return undefined;
  const raw = FILE_BY_NAME[meta.file];
  if (!raw) return undefined;
  const doc = parseCategoryMarkdown(meta, raw);
  cache.set(slug, doc);
  return doc;
}

export function getAllDocs(): CategoryDoc[] {
  return CATEGORIES.map((c) => getCategoryDoc(c.slug)).filter(
    (d): d is CategoryDoc => Boolean(d),
  );
}

export function getEntry(slug: string, entrySlug: string): { doc: CategoryDoc; entry: Entry } | undefined {
  const doc = getCategoryDoc(slug);
  if (!doc) return undefined;
  const entry = doc.entries.find((e) => e.slug === entrySlug);
  if (!entry) return undefined;
  return { doc, entry };
}

export type SearchHit = {
  categorySlug: string;
  categoryTitle: string;
  entrySlug: string;
  title: string;
  summary: string;
  strength?: Strength;
  image?: string;
};

export function searchEntries(query: string, limit = 24): SearchHit[] {
  if (!isSearchableQuery(query)) return [];
  const phrase = normalizeSearchText(query);
  const phraseCompact = compactSearchText(query);
  const terms = searchTerms(query);
  const hits: Array<SearchHit & { score: number }> = [];
  for (const doc of getAllDocs()) {
    for (const entry of doc.entries) {
      const hay = `${entry.displayTitle} ${doc.meta.title} ${entry.searchText}`;
      if (!matchesSearch(hay, query)) continue;
      let score = 0;
      const titleHay = normalizeSearchText(entry.displayTitle);
      const titleCompact = compactSearchText(entry.displayTitle);
      const summaryHay = normalizeSearchText(entry.summary);
      if (titleHay.includes(phrase) || titleCompact.includes(phraseCompact)) score += 8;
      for (const t of terms) {
        if (titleHay.includes(t) || titleCompact.includes(t)) score += 4;
        if (summaryHay.includes(t) || compactSearchText(entry.summary).includes(t)) score += 2;
      }
      hits.push({
        categorySlug: doc.meta.slug,
        categoryTitle: doc.meta.navLabel,
        entrySlug: entry.slug,
        title: entry.displayTitle,
        summary: entry.summary,
        strength: entry.strength,
        image: entry.image,
        score,
      });
    }
  }
  hits.sort((a, b) => b.score - a.score);
  return hits.slice(0, limit);
}

export const FEATURED: Array<{ category: string; match: RegExp }> = [
  { category: "manuscripts", match: /p52|rylands/i },
  { category: "archaeology", match: /pilate/i },
  { category: "jesus", match: /tacitus/i },
  { category: "archaeology", match: /sepulchre/i },
  { category: "prophecy", match: /isaiah 53/i },
  { category: "science", match: /fine-tuning/i },
];

export function getFeaturedEntries(): Array<{ doc: CategoryDoc; entry: Entry }> {
  const out: Array<{ doc: CategoryDoc; entry: Entry }> = [];
  for (const f of FEATURED) {
    const doc = getCategoryDoc(f.category);
    const entry = doc?.entries.find(
      (e) => f.match.test(e.displayTitle) || f.match.test(e.title),
    );
    if (doc && entry) out.push({ doc, entry });
  }
  return out;
}

export function entryCount(): number {
  return getAllDocs().reduce((n, d) => n + d.entries.length, 0);
}

/** Entries carrying `**Status**: Emerging, added YYYY-MM-DD`, newest first. */
export function getEmergingEntries(): Array<{ doc: CategoryDoc; entry: Entry }> {
  const out: Array<{ doc: CategoryDoc; entry: Entry }> = [];
  for (const doc of getAllDocs()) {
    for (const entry of doc.entries) {
      if (entry.status?.kind === "emerging") out.push({ doc, entry });
    }
  }
  out.sort((a, b) => {
    const byDate = (b.entry.status?.added ?? "").localeCompare(a.entry.status?.added ?? "");
    if (byDate !== 0) return byDate;
    return a.entry.displayTitle.localeCompare(b.entry.displayTitle);
  });
  return out;
}

function withHeadingIds(html: string): string {
  return html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_m, level: string, inner: string) => {
    const id = slugify(stripTags(inner));
    return `<h${level} id="${id}">${inner}</h${level}>`;
  });
}

export function renderMarkdown(md: string): string {
  return withHeadingIds(toHtml(rewriteSource(md)));
}

export function getSourcesHtml(): string {
  const raw = FILE_BY_NAME["10-Bibliography-Index.md"] ?? "";
  return renderMarkdown(raw.replace(/^#\s+.+\n+/, ""));
}

export function getMethodEssaysHtml(): string {
  const raw = FILE_BY_NAME["method-essays.md"] ?? "";
  return renderMarkdown(raw.replace(/^#\s+[\s\S]*?(?=^## )/m, ""));
}

export function getResearchLogHtml(): string {
  const raw =
    Object.entries(docModules).find(([path]) => path.endsWith("research-log.md"))?.[1] ?? "";
  return renderMarkdown(raw.replace(/^#\s+.+\n+/, ""));
}

export function getTemplateHtml(): string {
  const raw = FILE_BY_NAME["TEMPLATE.md"];
  if (!raw) return "";
  return toHtml(rewriteSource(raw));
}
