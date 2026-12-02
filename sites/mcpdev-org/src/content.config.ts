import { defineCollection, z } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import spec from './data/spec.json';
import stacks from './data/stacks.json';

// Exact package versions live in data/stacks.json, never in a page, so a version
// bump does not invalidate every translation's sourceHash (MCP_DOCS_PLAN.md ADR-031).
const stackId = z.enum(Object.keys(stacks) as [string, ...string[]]);
// Only revisions listed in data/spec.json, so a typo fails the build instead of hiding the outdated notice.
const revision = z.enum(spec.revisions.map((item) => item.version) as [string, ...string[]]);

const extended = z.object({
  pageType: z
    .enum(['concept', 'tutorial', 'troubleshoot', 'error', 'client', 'migration', 'reference', 'hub'])
    .default('concept'),
  specVersion: z.union([revision, z.array(revision)]).optional(),
  stacks: z.array(stackId).default([]),
  clients: z.array(z.string()).default([]),
  transports: z.array(z.enum(['stdio', 'streamable-http', 'http-sse'])).default([]),
  os: z.array(z.enum(['windows', 'macos', 'linux'])).default([]),
  evidenceLevel: z.enum(['E1', 'E2', 'E3']).optional(),
  evidenceArch: z.enum(['arm64', 'x86_64']).optional(),
  /** Runnable project under examples/mcp/ that the page's code comes from. */
  example: z.string().optional(),
  aliases: z.array(z.string()).default([]),
  sources: z
    .array(
      z.object({
        label: z.string(),
        url: z.string().url(),
        license: z.string().optional(),
        accessed: z.string().optional(),
        adapted: z.boolean().optional(),
      }),
    )
    .default([]),
  // Error pages only: what the symptom lookup matches, and the causes in order of likelihood.
  match: z
    .object({
      patterns: z.array(z.string()).default([]),
      regex: z.array(z.string()).default([]),
    })
    .optional(),
  causes: z
    .array(z.object({ id: z.string(), likelihood: z.enum(['high', 'medium', 'low']), anchor: z.string() }))
    .default([]),
  // Translations only: fingerprint of the English page this file was translated from.
  sourceHash: z.string().regex(/^[0-9a-f]{16}$/).optional(),
});

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({ extend: extended }),
  }),
};
