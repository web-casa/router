// Structural diff of two MCP schema.json revisions (MCP_DOCS_PLAN.md §3.7).
// Pure: callers pass the parsed schemas, so the build never touches the network
// and scripts/checks/mcp-spec-diff.ts can run the same code.

type Json = Record<string, unknown>;

export interface MethodChange {
  method: string;
  /** Definition that carries `method: { const }` in the revision where it exists. */
  definition: string;
  kind: 'added' | 'removed';
}

export interface PropertyChange {
  name: string;
  kind: 'added' | 'removed' | 'changed';
  /** Short shape summary, e.g. `object → JSONObject` or `removed: listChanged`. */
  detail?: string;
}

export interface DefinitionChange {
  name: string;
  kind: 'added' | 'removed' | 'changed';
  /** Wire method for request/notification definitions. */
  method?: string;
  properties: PropertyChange[];
  required?: { added: string[]; removed: string[] };
  /** Changed only in description/title text. */
  textOnly?: boolean;
}

export interface SpecDiff {
  from: string;
  to: string;
  counts: { from: number; to: number; added: number; removed: number; changed: number; textOnly: number };
  methods: MethodChange[];
  definitions: DefinitionChange[];
}

const defsOf = (schema: Json) => ((schema.$defs ?? schema.definitions) as Record<string, Json>) ?? {};
const propsOf = (def: Json | undefined) => ((def?.properties as Record<string, Json>) ?? {});
const methodOf = (def: Json | undefined) => (propsOf(def).method?.const as string | undefined) ?? undefined;

/** Drop prose so a reworded description does not count as a structural change. */
function strip(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(strip);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Json)
        .filter(([key]) => key !== 'description' && key !== 'title')
        .map(([key, inner]) => [key, strip(inner)]),
    );
  }
  return value;
}

const same = (a: unknown, b: unknown) => JSON.stringify(strip(a)) === JSON.stringify(strip(b));

/** One-word description of a property's shape: `$ref` target, type, or union. */
export function shape(prop: Json | undefined): string {
  if (!prop) return 'none';
  if (typeof prop.$ref === 'string') return prop.$ref.split('/').pop()!;
  if ('const' in prop) return JSON.stringify(prop.const);
  if (Array.isArray(prop.enum)) return prop.enum.map((v) => JSON.stringify(v)).join(' | ');
  for (const key of ['anyOf', 'oneOf'] as const) {
    if (Array.isArray(prop[key])) return (prop[key] as Json[]).map(shape).join(' | ');
  }
  if (prop.type === 'array') return `${shape(prop.items as Json)}[]`;
  if (typeof prop.type === 'string') return prop.type;
  return 'any JSON';
}

function propertyDetail(a: Json, b: Json): string {
  const parts: string[] = [];
  const sa = shape(a);
  const sb = shape(b);
  if (sa !== sb) parts.push(`${sa} → ${sb}`);
  const pa = propsOf(a);
  const pb = propsOf(b);
  const added = Object.keys(pb).filter((k) => !(k in pa));
  const removed = Object.keys(pa).filter((k) => !(k in pb));
  if (added.length) parts.push(`added: ${added.join(', ')}`);
  if (removed.length) parts.push(`removed: ${removed.join(', ')}`);
  return parts.join('; ') || 'constraints changed';
}

function compareDefinition(name: string, a: Json, b: Json): DefinitionChange {
  const pa = propsOf(a);
  const pb = propsOf(b);
  const properties: PropertyChange[] = [];
  for (const key of Object.keys(pb)) {
    if (!(key in pa)) properties.push({ name: key, kind: 'added', detail: shape(pb[key]) });
    else if (!same(pa[key], pb[key])) properties.push({ name: key, kind: 'changed', detail: propertyDetail(pa[key], pb[key]) });
  }
  for (const key of Object.keys(pa)) {
    if (!(key in pb)) properties.push({ name: key, kind: 'removed', detail: shape(pa[key]) });
  }
  const ra = (a.required as string[]) ?? [];
  const rb = (b.required as string[]) ?? [];
  const required = { added: rb.filter((r) => !ra.includes(r)), removed: ra.filter((r) => !rb.includes(r)) };
  return {
    name,
    kind: 'changed',
    method: methodOf(b) ?? methodOf(a),
    properties: properties.sort((x, y) => x.name.localeCompare(y.name)),
    ...(required.added.length || required.removed.length ? { required } : {}),
    ...(same(a, b) ? { textOnly: true } : {}),
  };
}

export function diffSchemas(from: string, a: Json, to: string, b: Json): SpecDiff {
  const da = defsOf(a);
  const db = defsOf(b);
  const definitions: DefinitionChange[] = [];

  for (const name of Object.keys(db)) {
    if (!(name in da)) {
      definitions.push({
        name,
        kind: 'added',
        method: methodOf(db[name]),
        properties: Object.keys(propsOf(db[name])).map((key) => ({ name: key, kind: 'added', detail: shape(propsOf(db[name])[key]) })),
      });
    } else if (JSON.stringify(da[name]) !== JSON.stringify(db[name])) {
      definitions.push(compareDefinition(name, da[name], db[name]));
    }
  }
  for (const name of Object.keys(da)) {
    if (!(name in db)) definitions.push({ name, kind: 'removed', method: methodOf(da[name]), properties: [] });
  }
  definitions.sort((x, y) => x.name.localeCompare(y.name));

  const methodsA = new Map(Object.entries(da).flatMap(([name, def]) => (methodOf(def) ? [[methodOf(def)!, name]] : [])));
  const methodsB = new Map(Object.entries(db).flatMap(([name, def]) => (methodOf(def) ? [[methodOf(def)!, name]] : [])));
  const methods: MethodChange[] = [
    ...[...methodsB].filter(([m]) => !methodsA.has(m)).map(([method, definition]) => ({ method, definition, kind: 'added' as const })),
    ...[...methodsA].filter(([m]) => !methodsB.has(m)).map(([method, definition]) => ({ method, definition, kind: 'removed' as const })),
  ].sort((x, y) => x.method.localeCompare(y.method));

  const count = (kind: DefinitionChange['kind']) => definitions.filter((d) => d.kind === kind).length;
  return {
    from,
    to,
    counts: {
      from: Object.keys(da).length,
      to: Object.keys(db).length,
      added: count('added'),
      removed: count('removed'),
      changed: count('changed'),
      textOnly: definitions.filter((d) => d.textOnly).length,
    },
    methods,
    definitions,
  };
}

/**
 * Link to a definition on the official schema reference page, which lowercases
 * definition names for anchors. `anchored` lists the definitions that have one
 * (vendor/mcp-schema/<version>/anchors.json); the rest link to the page top.
 */
export const schemaUrl = (version: string, definition: string, anchored: readonly string[]) =>
  `https://modelcontextprotocol.io/specification/${version}/schema${anchored.includes(definition) ? `#${definition.toLowerCase()}` : ''}`;
