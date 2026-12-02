/**
 * MDX page source → plain Markdown for the `.md` routes, "Copy page" and llms.txt.
 * Fenced code is protected first; our components become their Markdown equivalents; any other
 * markup is reduced to its text.
 */
import * as downloads from '../data/downloads';
import { tweakLedgers, type TweakLedgerId, type TweakRow } from '../data/tweaks';
import { win11IsoLanguages } from '../data/win11-iso-hashes';
import type { DownloadItem } from '../data/downloads';

type Data = {
  title: string;
  description?: string;
  testedBuilds?: string[];
  edition?: string;
  arch?: string;
  evidenceLevel?: string;
  measurement?: string;
  riskLevel?: string;
  lastVerifiedAt?: string;
  testEnvironment?: string;
  sources?: Array<{ label: string; url: string }>;
};

const LABEL = {
  en: {
    tested: 'Tested on', build: 'Build', edition: 'Edition', arch: 'Architecture', evidence: 'Evidence',
    risk: 'Risk', verified: 'Verified', machine: 'Test machine', sources: 'Sources', expected: 'Expected',
    screenshot: 'Screenshot', source: 'Source', open: 'Vendor page', channel: 'Channel', licence: 'Licence',
    aside: { note: 'Note', tip: 'Tip', caution: 'Caution', danger: 'Danger' },
    where: { settings: 'Settings', terminal: 'Terminal (admin)', pve: 'PVE host', vm: 'Virtual machine', physical: 'Physical PC' },
    lifecycle: ['Product', 'Start', 'Mainstream ends', 'Extended ends', 'Status'],
    tweakHead: ['Change', 'What it changes', 'Measured delta', 'Risk', 'Rollback'],
    track: { stable: 'stable', extreme: 'extreme' },
  },
  zh: {
    tested: '测试环境', build: '版本号', edition: '版本', arch: '架构', evidence: '证据',
    risk: '风险', verified: '核验日期', machine: '测试机', sources: '来源', expected: '预期结果',
    screenshot: '截图', source: '来源页面', open: '厂商页面', channel: '渠道', licence: '许可',
    aside: { note: '注意', tip: '提示', caution: '警告', danger: '危险' },
    where: { settings: '设置', terminal: '终端（管理员）', pve: 'PVE 宿主机', vm: '虚拟机', physical: '物理机' },
    lifecycle: ['产品', '发布', '主流支持结束', '扩展支持结束', '状态'],
    tweakHead: ['改动', '改了什么', '实测差异', '风险', '回滚'],
    track: { stable: '稳定', extreme: '激进' },
  },
};

const attrs = (s: string) => {
  const out: Record<string, string> = {};
  for (const m of s.matchAll(/(\w+)=(?:"([^"]*)"|\{([^}]*)\})/g)) out[m[1]] = m[2] ?? m[3];
  return out;
};
const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
const quote = (s: string) =>
  s
    .trim()
    .split('\n')
    .map((l) => (l ? `> ${l}` : '>'))
    .join('\n');

export function toMarkdown(body: string, data: Data, opts: { locale: string; url: string }): string {
  const L = opts.locale === 'zh' ? LABEL.zh : LABEL.en;
  const lang = opts.locale === 'zh' ? 'zh' : 'en';

  // 1. Protect fenced code.
  const code: string[] = [];
  let md = body.replace(/^---[\s\S]*?\n---\n/, '').replace(/^([ \t]*)(```|~~~)[^\n]*\n[\s\S]*?\n\1\2[ \t]*$/gm, (m) => {
    code.push(m.replace(/^[ \t]+/gm, (ws) => ws.slice(Math.min(ws.length, (m.match(/^[ \t]*/)?.[0].length ?? 0)))));
    return `\u0000${code.length - 1}\u0000`;
  });

  // 2. Imports, exports and JSX comments.
  md = md.replace(/^(import|export) .*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');

  // 3. Components.
  const badge = attrs(/<EvidenceBadge([^>]*)\/>/.exec(md)?.[1] ?? '');
  md = md.replace(/<BuildCard([^>]*)\/>/g, (_, a: string) => {
    const p = attrs(a);
    const rows = [
      [L.build, p.build ?? data.testedBuilds?.[0]],
      [L.edition, p.edition ?? data.edition],
      [L.arch, p.arch ?? data.arch],
      [L.evidence, [badge.level ?? data.evidenceLevel, badge.measurement ?? data.measurement].filter(Boolean).join(', ')],
      [L.risk, data.riskLevel],
      [L.verified, p.verified ?? badge.date ?? data.lastVerifiedAt],
      [L.machine, data.testEnvironment],
    ].filter(([, v]) => v);
    return `**${L.tested}**\n\n${rows.map(([k, v]) => `- ${k}: ${v}`).join('\n')}\n`;
  });
  md = md.replace(/<EvidenceBadge[^>]*\/>/g, '');
  md = md.replace(/<PageSources\s*\/>/g, () =>
    data.sources?.length
      ? `## ${L.sources}\n\n${data.sources.map((s) => `- [${s.label}](${s.url})`).join('\n')}\n`
      : '',
  );
  md = md.replace(/<Aside([^>]*)>([\s\S]*?)<\/Aside>/g, (_, a: string, inner: string) => {
    const p = attrs(a);
    const kind = L.aside[(p.type ?? 'note') as keyof typeof L.aside] ?? L.aside.note;
    return `\n${quote(`**${kind}${p.title ? `: ${p.title}` : ''}**\n\n${inner.trim().replace(/^[ \t]+/gm, '')}`)}\n`;
  });
  md = md.replace(/<Step([^>]*)>([\s\S]*?)<\/Step>/g, (_, a: string, inner: string) => {
    const p = attrs(a);
    const where = L.where[p.where as keyof typeof L.where] ?? p.where;
    const exp = p.expected ? `\n\n${L.expected}: ${p.expected}` : '';
    return `\n- [ ] **${p.title ?? where}** (${where})\n\n${inner.trim().replace(/^[ \t]*/gm, '  ')}${exp.replace(/\n\n/, '\n\n  ')}\n`;
  });
  md = md.replace(/<DownloadGrid([^>]*)\/>/g, (_, a: string) => {
    const items = (downloads as Record<string, unknown>)[attrs(a).items ?? ''] as DownloadItem[] | undefined;
    if (!Array.isArray(items)) return '';
    return items
      .map((i) => `- **[${i.name[lang]}](${i.url})** (${i.format[lang]}; ${i.arch.join(', ')}; ${i.status}; ${L.channel}: ${i.channel[lang]}; ${L.licence}: ${i.license[lang]}). ${i.notes[lang]}${i.requires ? ` ${i.requires[lang]}.` : ''}${i.size ? ` ${i.size[lang]}.` : ''}`)
      .join('\n');
  });
  md = md.replace(/<LifecycleTable([^>]*)\/>/g, (_, a: string) => {
    const p = attrs(a);
    const h = L.lifecycle;
    const filtered = p.family === 'client' || p.family === 'server'
      ? downloads.lifecycle.filter((r) => r.family === p.family)
      : downloads.lifecycle;
    const rows = filtered.map(
      (r) => `| ${r.product[lang]} | ${r.start} | ${r.mainstream} | ${r.extended ?? '-'} | ${r.status[lang]} |`,
    );
    return `| ${h.join(' | ')} |\n|${h.map(() => '---').join('|')}|\n${rows.join('\n')}`;
  });
  md = md.replace(/<DownloadPicker[^>]*\/>/g, () =>
    downloads.scenarios
      .map((c) => {
        const links = c.items.map((id) => downloads.allDownloads.find((d) => d.id === id)!).map((d) => `[${d.name[lang]}](${d.url})`);
        return `- **${c.label[lang]}: ${c.answer[lang]}.** ${c.why[lang]} ${links.join(', ')}`;
      })
      .join('\n'),
  );
  md = md.replace(/<DownloadFlow[^>]*\/>/g, () => {
    const routes = downloads.wizardLeaves.map((leaf) => `- ${leaf.labels.map((l) => l[lang]).join(' > ')}: [${leaf.item.name[lang]}](${leaf.item.url})`).join('\n');
    const rows = win11IsoLanguages.map((l) => `| ${l[lang]} | \`${l.x64}\` | \`${l.arm64}\` |`).join('\n');
    return `${routes}\n\n| ${lang === 'zh' ? '语言' : 'Language'} | x64 SHA256 | Arm64 SHA256 |\n|---|---|---|\n${rows}`;
  });
  md = md.replace(/<DownloadFaq[^>]*\/>/g, () => downloads.downloadFaq.map((f) => `**${f.q[lang]}**\n\n${f.a[lang]}`).join('\n\n'));
  md = md.replace(/<VerifyBlock([^>]*)\/>/g, (_, a: string) => {
    const file = attrs(a).file || 'Win11_26H2_x64.iso';
    code.push(`\`\`\`powershell\nGet-FileHash .\\${file} -Algorithm SHA256\nGet-AuthenticodeSignature .\\installer.exe | Format-List Status, SignerCertificate\n\`\`\``);
    return `\u0000${code.length - 1}\u0000`;
  });
  md = md.replace(/<P2PMirrors[^>]*\/>/g, () =>
    downloads.p2pMirrors
      .map((m) => `- **${m.name[lang]}** (\`${m.fileName}\`)\n  - SHA256: \`${m.sha256}\`\n  - ed2k: \`${m.ed2k}\`\n  - magnet: \`${m.magnet}\``)
      .join('\n'),
  );
  md = md.replace(/<VendorCard([^>]*)\/>/g, (_, a: string) => {
    const p = attrs(a);
    const name = p.href ? `[${p.vendor}](${p.href})` : p.vendor;
    return `- **${name}**${p.driver ? ` (${p.driver})` : ''}: ${p.note ?? ''}`;
  });
  md = md.replace(/<RiskBadge([^>]*)\/>/g, (_, a: string) => {
    const p = attrs(a);
    const tr = p.track ? L.track[p.track as keyof typeof L.track] ?? p.track : '';
    return `[${[p.level, tr].filter(Boolean).join(' · ')}]`;
  });
  md = md.replace(/<TweakLedger([\s\S]*?)\/>/g, (_, a: string) => {
    const id = attrs(a).id as TweakLedgerId | undefined;
    const ledger = id && id in tweakLedgers ? tweakLedgers[id] : undefined;
    if (!ledger) return '';
    const h = L.tweakHead;
    const rows = (ledger.rows[lang] as readonly TweakRow[]).map((r) => {
      const risk = r.track ? `${r.risk} (${L.track[r.track]})` : r.risk;
      return `| ${r.name} | ${r.mechanism} | ${r.delta} | ${risk} | ${r.rollback} |`;
    });
    const cap = ledger.caption[lang] ? `*${ledger.caption[lang]}*\n\n` : '';
    return `${cap}| ${h.join(' | ')} |\n|${h.map(() => '---').join('|')}|\n${rows.join('\n')}`;
  });
  // Anything else built from data at render time has no Markdown form.
  md = md.replace(/<[A-Z]\w*\b[^>]*\/>/g, '');

  // 4. Figures and leftover markup.
  md = md.replace(/<Image[^>]*?alt="([^"]*)"[^>]*\/>/g, (_, alt: string) => `*${L.screenshot}: ${alt}*`);
  md = md.replace(/<figcaption>([\s\S]*?)<\/figcaption>/g, (_, c: string) => `\n${text(c)}\n`);
  md = md.replace(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (_, href: string, inner: string) => {
    const label = text(inner);
    return label ? `[${label}](${href})` : '';
  });
  // Links to imported assets (`href={shot.src}`) keep only what they wrap.
  md = md.replace(/<a\b[^>]*>([\s\S]*?)<\/a>/g, (_, inner: string) => inner.trim());
  md = md.replace(/<\/?(div|section|span|figure|p|ol|ul|li|strong|em|small|b|i|br|img|svg|path|h[1-6])\b[^>]*>/g, (m) =>
    /^<\/?(p|div|section|li|h[1-6])/.test(m) ? '\n' : '',
  );
  md = md.replace(/^[ \t]+$/gm, '');
  // Text that sat indented inside JSX would read as an indented code block; keep list indents only.
  let inList = false;
  md = md
    .split('\n')
    .map((line) => {
      if (!line.trim()) return line; // blank lines keep the list going
      if (!/^\s/.test(line)) {
        inList = /^([-*+]|\d+\.)\s/.test(line);
        return line;
      }
      return inList ? line : line.trimStart();
    })
    .join('\n')
    .replace(/\n{3,}/g, '\n\n');

  // 5. Restore code, keeping a blockquote prefix where the fence sat inside an aside.
  md = md.replace(/^([ \t]*)(> )?\u0000(\d+)\u0000/gm, (_, indent: string, q: string | undefined, n: string) => {
    const block = q ? quote(code[+n]) : code[+n];
    return block.replace(/^/gm, indent);
  });

  // 6. Absolute links, header, source line.
  const origin = new URL(opts.url).origin;
  md = md.replace(/\]\((\/[^)]*)\)/g, (_, p: string) => `](${origin}${p})`);
  const head = `# ${data.title}\n\n${data.description ? `> ${data.description}\n\n` : ''}`;
  return `${head}${md.trim()}\n\n---\n\n${L.source}: ${opts.url}\n`;
}
