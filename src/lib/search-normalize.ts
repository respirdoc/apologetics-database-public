/** Combining marks left after compatibility decomposition. */
const COMBINING_MARKS = /\p{M}+/gu;

/**
 * Fold a query or indexed string so catalog IDs and ordinary titles match
 * despite punctuation, spacing, case, and diacritics.
 *
 * NFKD maps 𝔓 → P and ᵃ → a, so `p98`, `P 98`, `p.98`, and `𝔓98` share a
 * compact form, and `1qisa` finds `1QIsaᵃ`.
 */
export function normalizeSearchText(input: string): string {
  return input
    .normalize("NFKD")
    .replace(COMBINING_MARKS, "")
    .toLowerCase()
    .replace(/[''`´ʹ′]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function compactSearchText(input: string): string {
  return normalizeSearchText(input).replace(/\s+/g, "");
}

export function isSearchableQuery(query: string): boolean {
  return compactSearchText(query).length >= 2;
}

/**
 * Join catalog fragments that people type with a space or stop:
 * `p 98` → `p98`, `1 qisa` → `1qisa`. Single letters otherwise stay unused
 * as independent terms so `p` does not match every paragraph.
 */
export function searchTerms(query: string): string[] {
  const terms = normalizeSearchText(query).split(" ").filter(Boolean);
  const merged: string[] = [];
  for (let i = 0; i < terms.length; i += 1) {
    const term = terms[i] ?? "";
    const next = terms[i + 1];
    if (next && term.length === 1 && /^\d/.test(next)) {
      merged.push(`${term}${next}`);
      i += 1;
      continue;
    }
    if (next && /^\d{1,2}$/.test(term) && /^[a-z]/.test(next)) {
      merged.push(`${term}${next}`);
      i += 1;
      continue;
    }
    merged.push(term);
  }
  return merged.filter((term) => term.length >= 2 || /^\d+$/.test(term));
}

function haystackHasTerm(hay: string, hayCompact: string, term: string): boolean {
  if (hay.includes(term)) return true;
  const compact = term.replace(/\s+/g, "");
  return compact.length >= 2 && hayCompact.includes(compact);
}

/** True when every meaningful query term appears in the haystack. */
export function matchesSearch(haystack: string, query: string): boolean {
  if (!isSearchableQuery(query)) return false;
  const hay = normalizeSearchText(haystack);
  const hayCompact = hay.replace(/\s+/g, "");
  const phrase = normalizeSearchText(query);
  const phraseCompact = phrase.replace(/\s+/g, "");
  if (hay.includes(phrase) || (phraseCompact.length >= 2 && hayCompact.includes(phraseCompact))) {
    return true;
  }
  const terms = searchTerms(query);
  if (terms.length === 0) return false;
  return terms.every((term) => haystackHasTerm(hay, hayCompact, term));
}
