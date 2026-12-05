export type SectionId = "god" | "bible" | "jesus" | "objections" | "worldviews";

export type CategoryGroup = "evidence" | "dialogue";

export type CategoryMeta = {
  slug: string;
  number: string;
  file: string;
  title: string;
  navLabel: string;
  blurb: string;
  group: CategoryGroup;
  section: SectionId;
  accentWord: string;
};

export type SectionMeta = {
  id: SectionId;
  roman: string;
  title: string;
  anchor: string;
  intro: string;
  slugs: string[];
};

export const SECTIONS: SectionMeta[] = [
  {
    id: "god",
    roman: "I",
    title: "Does God exist?",
    anchor: "does-god-exist",
    intro:
      "Start with Science for the public data: a beginning, narrow conditions for life, and the information in cells. Those pages do not measure God. Philosophy is the next step, and it is an argument, from the data to a cause, a purpose, or a moral source, with the rival explanations stated. Miracles is a different kind of evidence. It shows how physicians review a claimed cure, and what “medically unexplained” does not prove. A strong premise here is not the resurrection, and it is not the Trinity.",
    slugs: ["science", "philosophy", "miracles"],
  },
  {
    id: "bible",
    roman: "II",
    title: "Is the Bible reliable?",
    anchor: "is-the-bible-reliable",
    intro:
      "Three questions, in this order. Manuscripts asks whether the wording can be recovered from the copies, and how a scholar decides when the copies disagree. Archaeology asks whether places, titles, and practices in the text show up in the ground. A pool or an inscription corroborates a setting. It does not prove a miracle, and a missing object is not automatically a disproof. Prophecy asks whether some passages already described a suffering figure, a Bethlehem birth, and a sequence of events before the church preached them. The strong texts and the weaker ones are both on the page.",
    slugs: ["manuscripts", "archaeology", "prophecy"],
  },
  {
    id: "jesus",
    roman: "III",
    title: "Did Jesus rise?",
    anchor: "did-jesus-rise",
    intro:
      "Read the historical collection from the public facts inward. Josephus, Tacitus, and Pliny fix a crucified teacher and an early movement. The shorter notices, Suetonius, Lucian, and Mara bar Serapion, are real sources, and they are not the wall the case stands on. The early creed in 1 Corinthians 15 is the first Christian claim, already about death, burial, and appearances. The empty tomb and the rival explanations come after that. Medical is the companion question: whether the execution described was a death physicians judge to have been real. A real death is a condition of the claim. It is not the resurrection.",
    slugs: ["jesus", "medical"],
  },
  {
    id: "objections",
    roman: "IV",
    title: "Objections",
    anchor: "objections",
    intro:
      "Pick the objection that is actually yours. Each entry states it in a form a careful critic would defend, then the reply, then the part the reply does not settle. Gospel differences, moral problems in the Law, suffering, the claim that Jesus never existed, and the claim that the story was copied from pagan myths are all here. A strong reply can leave a remainder. The rating is a rating of the reply. The evidence the replies depend on is in the earlier sections.",
    slugs: ["criticisms"],
  },
  {
    id: "worldviews",
    roman: "V",
    title: "Other worldviews",
    anchor: "other-worldviews",
    intro:
      "These pages compare claims, not neighbors. Islam starts from what the Quran says about the earlier scriptures and from the books those communities held, then the Quran’s own text and sources, then how much of Muhammad’s story is early. Judaism shares those scriptures. The dispute is whether they already point to a suffering and risen Messiah. The Latter-day Saints page tests the Book of Mormon as ancient history, a lost early church, and an open canon. Eastern religions and secular humanism ask what kind of claim each tradition makes, and what an outsider can check. Jainism, Sikhism, and a school-by-school survey are not written yet.",
    slugs: ["islam", "judaism", "latter-day-saints", "eastern"],
  },
];

export const CATEGORIES: CategoryMeta[] = [
  {
    slug: "science",
    number: "06",
    file: "06-Scientific-Findings.md",
    title: "Scientific Findings",
    navLabel: "Science",
    blurb: "A beginning, narrow conditions for life, and information in cells — not a proof of God.",
    group: "evidence",
    section: "god",
    accentWord: "Cosmos",
  },
  {
    slug: "philosophy",
    number: "08",
    file: "08-Philosophical-Logical-Arguments.md",
    title: "Philosophical Arguments",
    navLabel: "Philosophy",
    blurb: "The step from those facts to a cause, a purpose, or a moral source, with the rivals stated.",
    group: "evidence",
    section: "god",
    accentWord: "Mind",
  },
  {
    slug: "miracles",
    number: "05",
    file: "05-Documented-Miracles.md",
    title: "Documented Miracles",
    navLabel: "Miracles",
    blurb: "How physicians review a claimed cure, and what “medically unexplained” does not prove.",
    group: "evidence",
    section: "god",
    accentWord: "Signs",
  },
  {
    slug: "manuscripts",
    number: "01",
    file: "01-Manuscripts.md",
    title: "Biblical Manuscripts",
    navLabel: "Manuscripts",
    blurb: "How early the copies are, and how scholars weigh their differences.",
    group: "evidence",
    section: "bible",
    accentWord: "Text",
  },
  {
    slug: "archaeology",
    number: "03",
    file: "03-Archaeology.md",
    title: "Archaeology",
    navLabel: "Archaeology",
    blurb: "Places and titles the texts assume. A find does not prove a miracle.",
    group: "evidence",
    section: "bible",
    accentWord: "Ground",
  },
  {
    slug: "prophecy",
    number: "07",
    file: "07-Prophetic-Fulfillment.md",
    title: "Prophetic Fulfillment",
    navLabel: "Prophecy",
    blurb: "Isaiah 53, Bethlehem, Psalm 22, and Daniel — plus weaker popular claims.",
    group: "evidence",
    section: "bible",
    accentWord: "Promise",
  },
  {
    slug: "jesus",
    number: "02",
    file: "02-Historical-Jesus-Resurrection.md",
    title: "Jesus & the Resurrection",
    navLabel: "Jesus & Resurrection",
    blurb: "Outside writers, the early creed, the empty tomb, and rival explanations.",
    group: "evidence",
    section: "jesus",
    accentWord: "History",
  },
  {
    slug: "medical",
    number: "04",
    file: "04-Medical.md",
    title: "Medical Literature",
    navLabel: "Medical",
    blurb: "What Roman crucifixion was, and whether the death in the narratives was real.",
    group: "evidence",
    section: "jesus",
    accentWord: "Body",
  },
  {
    slug: "criticisms",
    number: "11",
    file: "11-Common-Criticisms-and-Responses.md",
    title: "Criticisms & Responses",
    navLabel: "Criticisms",
    blurb: "The objection at full strength, the reply, and the part the reply does not settle.",
    group: "dialogue",
    section: "objections",
    accentWord: "Reply",
  },
  {
    slug: "islam",
    number: "12",
    file: "12-Islam.md",
    title: "Islam",
    navLabel: "Islam",
    blurb: "The Quran on the earlier scriptures, the crucifixion, and the Son, the books those communities held, and the early Muhammad.",
    group: "dialogue",
    section: "worldviews",
    accentWord: "Quran",
  },
  {
    slug: "judaism",
    number: "13",
    file: "13-Judaism.md",
    title: "Judaism",
    navLabel: "Judaism",
    blurb: "The shared Scriptures, and where the readings of a suffering Messiah part company.",
    group: "dialogue",
    section: "worldviews",
    accentWord: "Scripture",
  },
  {
    slug: "latter-day-saints",
    number: "14",
    file: "14-Latter-day-Saints.md",
    title: "Latter-day Saints",
    navLabel: "Latter-day Saints",
    blurb: "The Book of Mormon as history, a lost church, an open canon, and which Jesus is meant.",
    group: "dialogue",
    section: "worldviews",
    accentWord: "Restoration",
  },
  {
    slug: "eastern",
    number: "15",
    file: "15-Eastern-Religions-and-Secular-Humanism.md",
    title: "Eastern Religions & Secular Humanism",
    navLabel: "Eastern & humanism",
    blurb: "Hinduism, Buddhism, and secular humanism: the claim, and what an outsider can check.",
    group: "dialogue",
    section: "worldviews",
    accentWord: "Claim",
  },
];

export const CATEGORY_BY_SLUG = Object.fromEntries(
  CATEGORIES.map((c) => [c.slug, c]),
) as Record<string, CategoryMeta>;

export const SECTION_BY_ID = Object.fromEntries(SECTIONS.map((s) => [s.id, s])) as Record<
  SectionId,
  SectionMeta
>;

export function sectionForCategory(slug: string): SectionMeta | undefined {
  const meta = CATEGORY_BY_SLUG[slug];
  return meta ? SECTION_BY_ID[meta.section] : undefined;
}

export function categoriesInSection(id: SectionId): CategoryMeta[] {
  const section = SECTION_BY_ID[id];
  return section.slugs
    .map((slug) => CATEGORY_BY_SLUG[slug])
    .filter((c): c is CategoryMeta => Boolean(c));
}
