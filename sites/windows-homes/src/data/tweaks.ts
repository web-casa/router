export interface TweakRow {
  name: string;
  mechanism: string;
  delta: string;
  risk: 'R0' | 'R1' | 'R2' | 'R3';
  rollback: string;
  track?: 'stable' | 'extreme';
}

export interface TweakLedgerData {
  caption: { en: string; zh: string };
  rows: { en: TweakRow[]; zh: TweakRow[] };
}

/** Shared typed tweak ledgers consumed by both `<TweakLedger id="..." />` and `lib/markdown.ts`. */
export const tweakLedgers = {
  'gaming-measure': {
    caption: {
      en: 'Rows are filled only after a measured run. “Pending” is deliberate: no data, no percentage.',
      zh: '只有实测后才填行。“待测”是刻意的：没有数据就没有百分比。',
    },
    rows: {
      en: [
        {
          name: 'Memory integrity (HVCI)',
          mechanism: 'Disables VBS/HVCI kernel integrity checks; reduces virtualization overhead',
          delta: 'Pending (M-V)',
          risk: 'R2',
          rollback: 'Windows Security → Device security → Core isolation → Memory integrity → On',
          track: 'stable',
        },
        {
          name: 'Hardware-accelerated GPU scheduling',
          mechanism: 'Moves GPU scheduling from the CPU to the GPU scheduler',
          delta: 'Pending (M-V)',
          risk: 'R1',
          rollback: 'Settings → System → Display → Graphics → Change default graphics settings → Off',
          track: 'stable',
        },
        {
          name: 'Core parking override',
          mechanism: 'Keeps selected cores unparked; changes scheduler behavior',
          delta: 'Pending (M-V)',
          risk: 'R2',
          rollback: 'Restore the exported power-plan GUID or `powercfg /restoredefaultschemes`',
          track: 'extreme',
        },
      ],
      zh: [
        {
          name: '内存完整性（HVCI）',
          mechanism: '关闭 VBS/HVCI 的内核完整性检查，减少虚拟化开销',
          delta: '待测（M-V）',
          risk: 'R2',
          rollback: 'Windows 安全中心 → 设备安全性 → 内核隔离 → 内存完整性 → 开',
          track: 'stable',
        },
        {
          name: '硬件加速 GPU 调度',
          mechanism: '把 GPU 调度从 CPU 移到 GPU 调度器',
          delta: '待测（M-V）',
          risk: 'R1',
          rollback: '设置 → 系统 → 屏幕 → 显示卡 → 更改默认图形设置 → 关',
          track: 'stable',
        },
        {
          name: '核心停泊覆盖',
          mechanism: '让选定核心不休眠，改变调度行为',
          delta: '待测（M-V）',
          risk: 'R2',
          rollback: '恢复导出的电源计划 GUID，或执行 `powercfg /restoredefaultschemes`',
          track: 'extreme',
        },
      ],
    },
  },
} satisfies Record<string, TweakLedgerData>;

export type TweakLedgerId = keyof typeof tweakLedgers;
