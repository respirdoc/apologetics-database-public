/**
 * Old collection and entry URLs from before Phase 2.
 * GitHub Pages serves the SPA for unknown paths, so these run in the router.
 */
export type LegacyRedirect =
  | { to: "/discoveries"; hash?: string }
  | { to: "/sources"; hash?: string }
  | { to: "/method"; hash?: string }
  | { to: "/browse"; hash?: string }
  | { to: "/c/$slug"; params: { slug: string } }
  | { to: "/c/$slug/$entry"; params: { slug: string; entry: string } };

function entry(slug: string, entrySlug: string): LegacyRedirect {
  return { to: "/c/$slug/$entry", params: { slug, entry: entrySlug } };
}

/** Exact old `/c/<category>/<entry>` paths. */
const ENTRY_REDIRECTS: Record<string, LegacyRedirect> = {
  "emerging/items-checked-and-not-promoted": {
    to: "/discoveries",
    hash: "items-checked-and-not-promoted",
  },
  "emerging/kiryat-gat-carmei-gat-intact-second-temple-mikveh-iaa-2026": entry(
    "archaeology",
    "kiryat-gat-carmei-gat-intact-second-temple-mikveh-iaa-2026",
  ),
  "emerging/bayesian-reply-to-anti-design-readings-of-fine-tuning-donahue-synthese-2": entry(
    "philosophy",
    "bayesian-reply-to-anti-design-readings-of-fine-tuning-donahue-synthese-2",
  ),
  "emerging/how-narrow-is-astrophysical-fine-tuning-adams-arxiv-fqxi-review-2026": entry(
    "science",
    "how-narrow-is-astrophysical-fine-tuning-adams-arxiv-fqxi-review-2026",
  ),
  "emerging/pathophysiology-of-the-passion-canabal-berlanga-scientia-et-fides-2026": entry(
    "medical",
    "pathophysiology-of-the-passion-canabal-berlanga-scientia-et-fides-2026",
  ),
  "emerging/ophel-house-of-mikvehs-public-purification-complex-at-the-foot-of-the-te": entry(
    "archaeology",
    "ophel-house-of-mikvehs-public-purification-complex-at-the-foot-of-the-te",
  ),
  "emerging/fine-tunings-in-nucleosynthesis-and-the-emergence-of-life-epj-a-2025": entry(
    "science",
    "fine-tunings-in-nucleosynthesis-and-the-emergence-of-life-epj-a-2025",
  ),
  "emerging/informational-barriers-to-abiogenesis-endres-npj-syst-biol-appl-2026": entry(
    "science",
    "informational-barriers-to-abiogenesis-endres-npj-syst-biol-appl-2026",
  ),

  "philosophy/additional-arguments": entry("philosophy", "the-moral-argument"),

  "worldviews/christianity-vs-islam": { to: "/c/$slug", params: { slug: "islam" } },
  "worldviews/christianity-vs-mormonism-the-church-of-jesus-christ-of-latter-day-saint": {
    to: "/c/$slug",
    params: { slug: "latter-day-saints" },
  },
  "worldviews/christianity-vs-naturalism-atheism": {
    to: "/method",
    hash: "christianity-vs-naturalism-atheism",
  },
  "worldviews/brief-notes-on-other-worldviews": {
    to: "/c/$slug",
    params: { slug: "eastern" },
  },
  "worldviews/cumulative-case": { to: "/method", hash: "cumulative-case" },

  "worldviews/the-islamic-dilemma-and-why-the-bible-is-the-earlier-scripture": entry(
    "islam",
    "the-islamic-dilemma-and-why-the-bible-is-the-earlier-scripture",
  ),
  "worldviews/the-text-of-the-quran": entry("islam", "the-text-of-the-quran"),
  "worldviews/where-the-quran-may-have-come-from": entry(
    "islam",
    "where-the-quran-may-have-come-from",
  ),
  "worldviews/jewish-narrative-parallels-the-quran-beside-midrash": entry(
    "islam",
    "jewish-narrative-parallels-the-quran-beside-midrash",
  ),
  "worldviews/syriac-and-apocryphal-christian-parallels": entry(
    "islam",
    "syriac-and-apocryphal-christian-parallels",
  ),
  "worldviews/dhul-qarnayn-and-the-syriac-alexander-legend": entry(
    "islam",
    "dhul-qarnayn-and-the-syriac-alexander-legend",
  ),
  "worldviews/anachronisms-abrogation-and-the-limit-of-the-source-case": entry(
    "islam",
    "anachronisms-abrogation-and-the-limit-of-the-source-case",
  ),
  "worldviews/did-muhammad-exist": entry("islam", "did-muhammad-exist"),
  "worldviews/the-shared-god-and-the-real-dispute": entry(
    "judaism",
    "the-shared-god-and-the-real-dispute",
  ),
  "worldviews/isaiah-53-and-the-claim-that-the-servant-is-only-israel": entry(
    "judaism",
    "isaiah-53-and-the-claim-that-the-servant-is-only-israel",
  ),
  "worldviews/psalm-22-the-pierced-hands-and-the-passion-details": entry(
    "judaism",
    "psalm-22-the-pierced-hands-and-the-passion-details",
  ),
  "worldviews/bethlehem-the-virgin-and-the-child-called-mighty-god": entry(
    "judaism",
    "bethlehem-the-virgin-and-the-child-called-mighty-god",
  ),
  "worldviews/daniel-9-and-the-messiah-cut-off": entry(
    "judaism",
    "daniel-9-and-the-messiah-cut-off",
  ),
  "worldviews/psalm-110-the-son-of-david-and-a-priest-like-melchizedek": entry(
    "judaism",
    "psalm-110-the-son-of-david-and-a-priest-like-melchizedek",
  ),
  "worldviews/the-new-covenant-the-sacrifices-and-a-temple-that-ended": entry(
    "judaism",
    "the-new-covenant-the-sacrifices-and-a-temple-that-ended",
  ),
  "worldviews/what-the-replies-share": entry("judaism", "what-the-replies-share"),

  "prophecy/additional-notable-fulfillments": entry(
    "prophecy",
    "zechariah-9-9-the-king-on-a-donkey",
  ),
};

const BIBLIOGRAPHY_SECTIONS = [
  "how-to-use-this-page",
  "index-of-categories",
  "strength-snapshot",
  "primary-ancient-sources",
  "manuscripts-and-textual-criticism",
  "historical-jesus-and-the-resurrection",
  "archaeology",
  "medical-literature",
  "documented-modern-miracle-claims",
  "science-and-christian-theism",
  "prophetic-fulfillment",
  "philosophy",
  "emerging-discoveries",
  "criticisms-responses-and-other-worldviews",
  "digital-catalogues-and-editions",
];

for (const section of BIBLIOGRAPHY_SECTIONS) {
  ENTRY_REDIRECTS[`bibliography/${section}`] = { to: "/sources", hash: section };
}

const CATEGORY_REDIRECTS: Record<string, LegacyRedirect> = {
  emerging: { to: "/discoveries" },
  bibliography: { to: "/sources" },
  worldviews: { to: "/browse", hash: "other-worldviews" },
};

export function legacyCategoryRedirect(slug: string): LegacyRedirect | undefined {
  return CATEGORY_REDIRECTS[slug];
}

export function legacyEntryRedirect(slug: string, entrySlug: string): LegacyRedirect | undefined {
  return (
    ENTRY_REDIRECTS[`${slug}/${entrySlug}`] ??
    (slug === "emerging"
      ? { to: "/discoveries" }
      : slug === "bibliography"
        ? { to: "/sources" }
        : slug === "worldviews"
          ? { to: "/browse", hash: "other-worldviews" }
          : undefined)
  );
}
