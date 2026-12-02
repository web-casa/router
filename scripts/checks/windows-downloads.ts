// WinBook download catalogue checks. Data rules always run; `--links` also requests every URL.
import { globSync, readFileSync } from 'node:fs';
import {
  allDownloads,
  buildDate,
  downloadFaq,
  featuredDownloads,
  lifecycle,
  p2pMirrors,
  scenarios,
  wizardLeaves,
  wizardSystems,
} from '../../sites/windows-homes/src/data/downloads.ts';
import { win11IsoLanguages } from '../../sites/windows-homes/src/data/win11-iso-hashes.ts';

const MAX_AGE_DAYS = 90;
const HOSTS = /(^|\.)(microsoft\.com|visualstudio\.com|aka\.ms|github\.com|proxmox\.com|fedorapeople\.org|rufus\.ie|ventoy\.net|balena\.io|7-zip\.org)$/;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const problems: string[] = [];
const ids = new Set<string>();

for (const item of allDownloads) {
  if (ids.has(item.id)) problems.push(`${item.id}: duplicate id`);
  ids.add(item.id);
  if (!HOSTS.test(new URL(item.url).hostname)) problems.push(`${item.id}: ${item.url} is not an allowed vendor host`);
  if (!ISO.test(item.checkedAt)) problems.push(`${item.id}: bad checkedAt`);
  const age = (Date.parse(buildDate) - Date.parse(item.checkedAt)) / 864e5;
  if (age > MAX_AGE_DAYS) problems.push(`${item.id}: last checked ${Math.floor(age)} days ago`);
  if (item.arch.length === 0) problems.push(`${item.id}: no architecture`);
  for (const [field, value] of Object.entries({ name: item.name, format: item.format, notes: item.notes, license: item.license, channel: item.channel })) {
    if (!value.en.trim() || !value.zh.trim()) problems.push(`${item.id}: ${field} is missing a language`);
  }
}

for (const row of lifecycle) {
  const name = row.product.en;
  for (const date of [row.start, row.mainstream, row.extended ?? row.mainstream]) {
    if (!ISO.test(date) || Number.isNaN(Date.parse(date))) problems.push(`${name}: bad date ${date}`);
  }
  if (row.mainstream <= row.start) problems.push(`${name}: ends before it starts`);
  if (row.extended && row.extended <= row.mainstream) problems.push(`${name}: extended ends before mainstream`);
}

for (const scenario of scenarios) {
  for (const id of scenario.items) if (!ids.has(id)) problems.push(`scenario ${scenario.id}: unknown item ${id}`);
}
for (const method of wizardSystems.flatMap((s) => s.releases.flatMap((r) => r.arches.flatMap((a) => a.methods)))) {
  if (method.p2p && !p2pMirrors.some((m) => m.id === method.p2p)) problems.push(`wizard: unknown P2P mirror ${method.p2p}`);
}
for (const release of wizardSystems.flatMap((s) => s.releases)) {
  if (release.lifecycle && !lifecycle.some((row) => row.product.en === release.lifecycle)) problems.push(`wizard: unknown lifecycle row ${release.lifecycle}`);
}
if (win11IsoLanguages.some((l) => !/^[0-9A-F]{64}$/.test(l.x64) || !/^[0-9A-F]{64}$/.test(l.arm64))) problems.push('win11 ISO hashes: bad SHA256');
const simplified = win11IsoLanguages.find((l) => l.id === 'zh-cn');
for (const leaf of wizardLeaves) {
  if (leaf.p2p && leaf.hashes && leaf.p2p.sha256 !== simplified?.[leaf.hashes]) problems.push(`${leaf.p2p.id}: SHA256 differs from the published zh-cn value`);
}
if (new Set(wizardLeaves.map((l) => l.path)).size !== wizardLeaves.length) problems.push('wizard: duplicate path');
if (featuredDownloads.some((item) => item.status === 'preview')) problems.push('featured downloads include a preview');
if (downloadFaq.some((f) => !f.q.en || !f.q.zh || !f.a.en || !f.a.zh)) problems.push('FAQ entry is missing a language');

for (const m of p2pMirrors) {
  if (!/^[0-9A-F]{64}$/.test(m.sha256)) problems.push(`${m.id}: bad SHA256`);
  if (m.ed2k !== `ed2k://|file|${m.fileName}|${m.bytes}|${m.ed2k.split('|')[4]}|/` || !/^[0-9A-F]{32}$/.test(m.ed2k.split('|')[4] ?? '')) problems.push(`${m.id}: ed2k does not match file name and size`);
  const magnet = new URL(m.magnet);
  if (!/^urn:btih:[0-9a-f]{40}$/.test(magnet.searchParams.get('xt') ?? '') || magnet.searchParams.get('dn') !== m.fileName || magnet.searchParams.get('xl') !== String(m.bytes)) problems.push(`${m.id}: magnet does not match file name and size`);
}

// A page must not speak of a passed date as still to come.
for (const file of globSync('sites/windows-homes/src/content/docs/*/downloads/*.mdx')) {
  const text = readFileSync(file, 'utf8');
  for (const match of text.matchAll(/(?:ends?|ending|结束)\D{0,12}(\d{4}-\d{2}-\d{2})|(\d{4}-\d{2}-\d{2})\s*(?:ends?\b|结束)/g)) {
    const date = match[1] ?? match[2];
    const window = text.slice(Math.max(0, match.index - 8), match.index + match[0].length);
    if (date < buildDate && !/ended|已|left|since|past|since|之后|过/.test(window)) problems.push(`${file}: "${match[0]}" is in the past`);
  }
}

if (process.argv.includes('--links')) {
  const results = await Promise.all(
    [...new Set(allDownloads.map((item) => item.url))].map(async (url) => {
      try {
        const res = await fetch(url, {
          redirect: 'follow',
          headers: { 'user-agent': 'Mozilla/5.0 WinBook link check' },
          signal: AbortSignal.timeout(30_000),
        });
        await res.body?.cancel();
        return { url, status: res.status };
      } catch (error) {
        return { url, status: 0, error: (error as Error).message };
      }
    }),
  );
  for (const r of results) {
    // microsoft.com answers scripts with 403 even when the page works, so this needs a human look.
    if (r.status === 403 && new URL(r.url).hostname.endsWith('microsoft.com')) console.warn(`? ${r.url}: blocked for scripts, check in a browser`);
    else if (r.status === 0 || r.status >= 400) problems.push(`${r.url}: ${r.status || r.error}`);
  }
}

if (problems.length) {
  console.error(problems.map((p) => `✗ ${p}`).join('\n'));
  process.exit(1);
}
console.log(`✓ ${allDownloads.length} downloads, ${lifecycle.length} lifecycle rows, ${scenarios.length} scenarios`);
