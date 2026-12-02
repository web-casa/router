// Symptom lookup: rank error-catalog entries against pasted error text (MCP_DOCS_PLAN.md §3.5).
// Pure and dependency-free so the same code runs in the browser component and in
// scripts/checks/mcp-errors.ts. Nothing here touches the network or storage.

export interface ErrorCause {
  label: string;
  href: string;
  likelihood: 'high' | 'medium' | 'low';
}

export interface ErrorIndexEntry {
  id: string;
  title: string;
  url: string;
  category: string;
  /** Sidebar order of the page; lower means more common. */
  order?: number;
  patterns: string[];
  regex: string[];
  causes: ErrorCause[];
}

export interface ErrorMatch {
  entry: ErrorIndexEntry;
  score: number;
  /** The patterns and regexes that hit, for showing why an entry was picked. */
  hits: string[];
}

/** Lowercase, unify quotes and dashes, drop ANSI colors, collapse whitespace. */
export function normalize(text: string): string {
  return text
    .replace(/\x1b\[[0-9;]*m/g, '')
    .replace(/[‘’`´]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[‐‑‒–—−]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** Turn absolute paths into `<path>` so a pasted log from another machine still matches. */
function stripPaths(text: string): string {
  return text.replace(/(?:[a-z]:\\|\/)(?:[^\s"'()<>]+[\\/])+[^\s"'()<>]*/gi, '<path>');
}

/**
 * Score every entry. A literal pattern counts more the longer it is, so a specific
 * message beats a generic fragment such as "connection closed" that several errors share.
 */
export function matchErrors(input: string, entries: ErrorIndexEntry[], limit = 5): ErrorMatch[] {
  const raw = input.trim();
  if (raw.length < 3) return [];
  const text = normalize(raw);
  const flat = normalize(stripPaths(raw));
  const results: ErrorMatch[] = [];
  for (const entry of entries) {
    let score = 0;
    const hits: string[] = [];
    for (const pattern of entry.patterns) {
      const needle = normalize(pattern);
      if (needle && (text.includes(needle) || flat.includes(needle))) {
        score += 10 + Math.min(needle.length, 80) / 2;
        hits.push(pattern);
      }
    }
    for (const source of entry.regex) {
      let re: RegExp;
      try {
        re = new RegExp(source, 'i');
      } catch {
        continue;
      }
      if (re.test(raw) || re.test(text)) {
        score += 30;
        hits.push(source);
      }
    }
    if (score > 0) results.push({ entry, score, hits });
  }
  return results.sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id)).slice(0, limit);
}
