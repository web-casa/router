// Query expansion for Pagefind (ADR-016): a query that exactly matches a page's frontmatter
// aliases, errorCodes, dllNames or symptoms maps to that page's title before Pagefind sees it.
// No hidden keyword text is injected into pages, and nothing is indexed twice.

export type AliasMap = Record<string, string>;

/** Lowercase, unify full-width spaces and quotes, collapse whitespace. */
export function normalizeQuery(text: string): string {
  return text
    .replace(/[　\s]+/g, ' ')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .trim()
    .toLowerCase();
}

export interface AliasSource {
  title: string;
  aliases?: string[];
  errorCodes?: string[];
  dllNames?: string[];
  symptoms?: string[];
}

/** Terms shared by two different pages are dropped: expanding them would hide one of the pages. */
export function buildAliasMap(pages: AliasSource[]): AliasMap {
  const map: AliasMap = {};
  const ambiguous = new Set<string>();
  for (const page of pages) {
    const terms = [
      ...(page.aliases ?? []),
      ...(page.errorCodes ?? []),
      ...(page.dllNames ?? []),
      ...(page.symptoms ?? []),
    ];
    for (const raw of terms) {
      const key = normalizeQuery(raw);
      if (!key || ambiguous.has(key)) continue;
      if (key in map && map[key] !== page.title) {
        delete map[key];
        ambiguous.add(key);
      } else {
        map[key] = page.title;
      }
    }
  }
  return map;
}

// Pagefind uses AND semantics across words, so common filler terms that do not appear in a page
// empty the result list. Drop them only when at least two content words remain.
const FILLER = new Set(['vs', 'vs.', 'versus', 'tutorial', 'tutorials', 'overview', 'guide', '教程', '指南']);

export function expandQuery(term: string, map: AliasMap): string {
  const alias = map[normalizeQuery(term)];
  if (alias) return alias;
  const words = term.trim().split(/\s+/);
  const kept = words.filter((word) => !FILLER.has(word.toLowerCase()));
  return kept.length >= 2 && kept.length < words.length ? kept.join(' ') : term;
}
