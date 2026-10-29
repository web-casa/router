import meta from '../../site.meta';
import type { IconName, GlyphName } from './icons';
import { productOf } from './i18n';

export type Area = 'windows' | 'server' | 'hardware' | 'downloads' | 'lab';

/** Areas shown in the NavigationView's area menu, in menu order. */
export const AREAS: Array<{ key: Area; glyph: GlyphName; en: string; zh: string; en_d: string; zh_d: string }> = [
  { key: 'windows', glyph: 'windows', en: 'Windows', zh: 'Windows 桌面', en_d: 'Install, secure, develop, game, fix.', zh_d: '安装、安全、开发、游戏、排障。' },
  { key: 'server', glyph: 'server', en: 'Windows Server', zh: 'Windows Server', en_d: 'Evaluation installs, IIS, Nginx, runtimes.', zh_d: '评估版安装、IIS、Nginx、运行时。' },
  { key: 'hardware', glyph: 'hardware', en: 'Hardware', zh: '硬件专区', en_d: 'What to buy, drivers, diagnostics.', zh_d: '选购、驱动、诊断。' },
  { key: 'downloads', glyph: 'downloads', en: 'Downloads', zh: '下载', en_d: 'Official ISOs and tools, with hashes.', zh_d: '官方 ISO 与工具，附校验值。' },
  { key: 'lab', glyph: 'lab', en: 'Lab', zh: '实验室', en_d: 'How pages are tested.', zh_d: '页面如何测试。' },
];

/** The area a route id belongs to, or null for the home page and other shared pages. */
export function areaOf(id: string | undefined): Area | null {
  const product = productOf(id);
  if (product) return product;
  const parts = (id ?? '').split('/').filter(Boolean);
  const first = parts[0] === 'en' || parts[0] === 'zh' ? parts[1] : parts[0];
  return first === 'downloads' || first === 'lab' ? first : null;
}

/** Icons for sidebar groups, keyed by the English label in `site.meta.ts`. */
const GROUP_ICONS: Record<string, IconName> = {
  'Start here': 'flag',
  'Install & upgrade': 'disc',
  'Security & backup': 'shield',
  Develop: 'code',
  Virtualization: 'layers',
  'Gaming & performance': 'game',
  Troubleshoot: 'wrench',
  Platform: 'chip',
  'Web hosting': 'globe',
  'Nginx & edge': 'route',
  Runtimes: 'box',
  'TLS & traffic': 'lock',
  'Files & Explorer': 'folder',
  Performance: 'pulse',
  Updates: 'sync',
  'Accounts & sign-in': 'person',
  Hardening: 'shield',
  Peripherals: 'keyboard',
  'Audio, video & display': 'speaker',
  'Remote & sharing': 'remote',
  'Tools & tweaks': 'sliders',
  Security: 'shield',
  Operations: 'pulse',
  Roles: 'rack',
  Buying: 'cart',
  'CPU & platform': 'chip',
  Memory: 'ram',
  Storage: 'drive',
  Graphics: 'monitor',
  'Display & peripherals': 'monitor',
  'Laptops & power': 'battery',
  'Build & firmware': 'box',
  'Homelab & servers': 'rack',
  Diagnostics: 'pulse',
  Vendors: 'tag',
  Components: 'chip',
  Downloads: 'download',
  Lab: 'flask',
};

type ConfigItem = { label?: string; translations?: Record<string, string>; items?: ConfigItem[] };

// Rendered sidebar labels are localized; map every translation back to its English label.
const englishLabel = new Map<string, string>();
const collect = (items: ConfigItem[]) => {
  for (const item of items) {
    if (!item.items || !item.label) continue;
    englishLabel.set(item.label, item.label);
    for (const t of Object.values(item.translations ?? {})) englishLabel.set(t, item.label);
    collect(item.items);
  }
};
collect((meta as { sidebar: ConfigItem[] }).sidebar);

export const groupIcon = (label: string): IconName => GROUP_ICONS[englishLabel.get(label) ?? label] ?? 'folder';

/** Shell strings. */
export const UI = {
  en: {
    home: 'Home',
    allDocs: 'All docs',
    settings: 'Settings',
    allAreas: 'All areas',
    areas: 'Areas',
    chooseArea: 'Choose an area',
    unofficial: 'Unofficial',
    unofficialTitle: 'An independent site, not affiliated with Microsoft',
    nav: 'Navigation',
    openNav: 'Open navigation',
    closeNav: 'Close navigation',
    collapseNav: 'Collapse navigation',
    expandNav: 'Expand navigation',
    toLight: 'Switch to light theme',
    toDark: 'Switch to dark theme',
    more: 'More',
  },
  zh: {
    home: '主页',
    allDocs: '全部文档',
    settings: '设置',
    allAreas: '全部区域',
    areas: '区域',
    chooseArea: '选择区域',
    unofficial: '非官方',
    unofficialTitle: '独立站点，与 Microsoft 无关',
    nav: '导航',
    openNav: '打开导航',
    closeNav: '关闭导航',
    collapseNav: '收起导航',
    expandNav: '展开导航',
    toLight: '切换到浅色主题',
    toDark: '切换到深色主题',
    more: '更多',
  },
} as const;

export const ui = (locale: string | undefined) => (locale === 'zh' ? UI.zh : UI.en);
