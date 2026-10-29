import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

const extended = z.object({
  pageType: z
    .enum([
      'concept',
      'task',
      'checklist',
      'setup',
      'admin',
      'tweak',
      'method',
      'troubleshoot',
      'lab',
      'role',
      'vendor',
      'platform',
    ])
    .default('concept'),
  tested: z.boolean().default(false),
  testedBuilds: z.array(z.string()).default([]),
  edition: z.string().optional(),
  arch: z.enum(['x64', 'arm64']).optional(),
  evidenceLevel: z.enum(['E1', 'E2', 'E3']).optional(),
  measurement: z.enum(['M-V', 'M-P']).optional(),
  riskLevel: z.enum(['R0', 'R1', 'R2', 'R3']).optional(),
  track: z.enum(['stable', 'extreme']).optional(),
  vendor: z.string().optional(),
  tier: z.enum(['A', 'B']).optional(),
  officialSupport: z.boolean().optional(),
  lastVerifiedAt: z.string().optional(),
  // Where the page was tested (shown on the "Tested on" card) and the lab notes behind it.
  testEnvironment: z.string().optional(),
  testRecipe: z.string().optional(),
  aliases: z.array(z.string()).default([]),
  symptoms: z.array(z.string()).default([]),
  errorCodes: z.array(z.string()).default([]),
  dllNames: z.array(z.string()).default([]),
  sources: z.array(z.object({ label: z.string(), url: z.string().url() })).default([]),
  // Translations only: fingerprint of the English page this file was translated from.
  sourceHash: z.string().regex(/^[0-9a-f]{16}$/).optional(),
});

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({ extend: extended }),
  }),
};
