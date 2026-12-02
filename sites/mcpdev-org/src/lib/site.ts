import fleet from '../../../../fleet.config.json';
import spec from '../data/spec.json';
import stacks from '../data/stacks.json';
import verified from '../data/verified.json';

const site = fleet.sites.find((item) => item.id === 'mcpdev-org');
if (!site) throw new Error('mcpdev-org missing from fleet.config.json');

/** Pages stay out of search indexes until the domain actually serves the site. */
export const indexable = ['verified', 'live', 'redirected-hosts'].includes(site.deploy.domainStatus);

export type StackId = keyof typeof stacks;
export interface Stack {
  label: string;
  ecosystem: string;
  package: string;
  version: string;
  verifiedAt: string | null;
  arch: string | null;
  example: string | null;
  /** Protocol revisions the examples harness actually negotiated with this stack. */
  protocols: string[] | null;
}

export function getStack(id: string): Stack {
  const stack = (stacks as Record<string, Stack>)[id];
  if (!stack) throw new Error(`unknown stack "${id}"; add it to src/data/stacks.json`);
  return stack;
}

/** Route ids carry the locale (`zh/learn/what-is-mcp`); data files key pages without it. */
export const pageKey = (id: string) => id.replace(/^(en|zh)(\/|$)/, '') || 'index';

/** Verification dates live in data/verified.json so re-checking a page does not touch its sourceHash. */
export const verifiedAt = (id: string): string | undefined => (verified as Record<string, string>)[pageKey(id)];

/** The revision the site treats as current; `/{lang}/spec/latest/` points at its guide. */
export const currentSpec: string = spec.current;

/** The newest revision a page targets. ISO dates compare correctly as strings. */
export function newestSpec(specVersion: string | string[] | undefined): string | undefined {
  if (!specVersion) return undefined;
  return [specVersion].flat().sort().at(-1);
}

/** True when a page was written for an older revision than the current one. */
export const isOutdated = (specVersion: string | string[] | undefined) => {
  const newest = newestSpec(specVersion);
  return newest !== undefined && newest < currentSpec;
};
