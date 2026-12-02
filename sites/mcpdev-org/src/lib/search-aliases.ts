// Query expansion for Pagefind (Router ADR-016): a query that exactly matches a page's
// frontmatter `aliases` entry is replaced by that page's title before Pagefind sees it.
// No hidden keyword text is added to pages, and nothing is indexed twice.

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

/** Aliases shared by two pages are dropped: expanding them would hide one of the pages. */
export function buildAliasMap(pages: Array<{ title: string; aliases: string[] }>): AliasMap {
  const map: AliasMap = {};
  const ambiguous = new Set<string>();
  for (const page of pages) {
    for (const alias of page.aliases) {
      const key = normalizeQuery(alias);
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

// Pagefind only returns pages that contain every query word, so a word no page uses
// ("vs", "tutorial") empties the result list. These are dropped when other words remain.
const FILLER = new Set(['vs', 'vs.', 'versus', 'tutorial', 'tutorials', 'overview', 'guide', '教程']);

export function expandQuery(term: string, map: AliasMap): string {
  const alias = map[normalizeQuery(term)];
  if (alias) return alias;
  const words = term.trim().split(/\s+/);
  const kept = words.filter((word) => !FILLER.has(word.toLowerCase()));
  return kept.length >= 2 && kept.length < words.length ? kept.join(' ') : term;
}
