/**
 * Download catalogue for WinBook.
 *
 * Rules for this file:
 * - primary links point only to vendor-owned landing pages (no hosted/mirrored ISOs,
 *   no expiring CDN hotlinks);
 * - optional third-party P2P fallback links (BitTorrent/eD2k) are shown only on Chinese
 *   Windows download pages and only when their SHA-256 matches Microsoft's published hash;
 * - `checkedAt` records the last HTTP verification of `url`;
 * - no invented file sizes or hashes: official hashes come from Microsoft's published list
 *   or vendor pages.
 */
export type L10n = { en: string; zh: string };

export type ItemStatus = 'current' | 'evaluation' | 'preview' | 'legacy' | 'ended';
export type Arch = 'x64' | 'arm64';

export type DownloadItem = {
  id: string;
  name: L10n;
  /** What you actually get: ISO, VHD, installer, kit… */
  format: L10n;
  /** Release channel or version label observed on the vendor page. */
  channel: L10n;
  /** Licence / evaluation terms. */
  license: L10n;
  url: string;
  vendor: 'Microsoft' | 'Proxmox' | 'Fedora' | 'Open source';
  notes: L10n;
  checkedAt: string;
  status: ItemStatus;
  arch: Arch[];
  kind: 'image' | 'tool' | 'driver';
  /** Which section of a shared vendor page holds this download. */
  where?: L10n;
  /** What you need before the vendor page lets you finish. */
  requires?: L10n;
  /** Only with a named source; never estimated. */
  size?: L10n;
  /** Support information only: the url is a lifecycle page, not a download. */
  noDownload?: boolean;
};

export const checkedAt = '2026-10-30';

export const windowsClientDownloads: DownloadItem[] = [
  {
    id: 'win11-iso-x64',
    status: 'current',
    arch: ['x64'],
    kind: 'image',
    where: { en: 'Section “Download Windows 11 Disk Image (ISO) for x64 devices”', zh: '“下载适用于 x64 设备的 Windows 11 磁盘映像 (ISO)”一节' },
    requires: { en: 'Windows licence or product key; links last 24 hours', zh: '需要 Windows 许可或产品密钥；链接 24 小时有效' },
    size: { en: 'About 8.4 GB (en-US, reported by Thurrott)', zh: '约 8.4 GB（英文版，Thurrott 报告）' },
    name: { en: 'Windows 11 — multi-edition ISO (x64)', zh: 'Windows 11 — 多版本 ISO（x64）' },
    format: { en: 'ISO · x64', zh: 'ISO · x64' },
    channel: { en: 'Current release: Windows 11 26H2', zh: '当前版本：Windows 11 26H2' },
    license: { en: 'Retail/OEM key selects the edition', zh: '零售/OEM 密钥决定版本' },
    url: 'https://www.microsoft.com/software-download/windows11',
    vendor: 'Microsoft',
    notes: {
      en: 'One ISO contains Home/Pro/Edu and unlocks by product key. Pick language and confirm, then the page issues a time-limited link.',
      zh: '一个 ISO 包含家庭/专业/教育版，按产品密钥解锁。选语言并确认后，页面给出限时链接。',
    },
    checkedAt,
  },
  {
    id: 'win11-arm64-iso',
    status: 'current',
    arch: ['arm64'],
    kind: 'image',
    where: { en: 'Multi-edition ISO for Arm64', zh: '适用于 Arm64 的多版本 ISO' },
    requires: { en: '64-bit Arm processor; USB of 8 GB or more; links last 24 hours', zh: '64 位 Arm 处理器；8 GB 以上 U 盘；链接 24 小时有效' },
    size: { en: 'About 7.9 GB (en-US, reported by Thurrott)', zh: '约 7.9 GB（英文版，Thurrott 报告）' },
    name: { en: 'Windows 11 — Arm64 ISO', zh: 'Windows 11 — Arm64 ISO' },
    format: { en: 'ISO · Arm64', zh: 'ISO · Arm64' },
    channel: { en: 'Current release', zh: '当前版本' },
    license: { en: 'Retail/OEM key selects the edition', zh: '零售/OEM 密钥决定版本' },
    url: 'https://www.microsoft.com/software-download/windows11arm64',
    vendor: 'Microsoft',
    notes: {
      en: 'Separate page because the Installation Assistant and Media Creation Tool are x64-only. Needed for Arm VMs and Snapdragon laptops.',
      zh: '独立页面：安装助手和媒体创建工具只支持 x64。Arm 虚拟机和骁龙笔记本需要它。',
    },
    checkedAt,
  },
  {
    id: 'win11-assistant',
    status: 'current',
    arch: ['x64'],
    kind: 'tool',
    where: { en: 'Section “Windows 11 Installation Assistant”', zh: '“Windows 11 安装助手”一节' },
    requires: { en: 'Windows 10 2004 or later; 9 GB free; administrator rights', zh: 'Windows 10 2004 或更高版本；9 GB 可用空间；管理员权限' },
    name: { en: 'Windows 11 Installation Assistant', zh: 'Windows 11 安装助手' },
    format: { en: 'Setup assistant · x64', zh: '安装助手 · x64' },
    channel: { en: 'In-place upgrade', zh: '就地升级' },
    license: { en: 'Needs an already-licensed Windows', zh: '需要已授权的 Windows' },
    url: 'https://www.microsoft.com/software-download/windows11',
    vendor: 'Microsoft',
    notes: {
      en: 'Best for upgrading the PC you are sitting at. x64 only; does not create media and cannot be used for a clean disk install from scratch.',
      zh: '适合升级当前这台 PC。仅 x64；不制作介质，不能用来全新装机。',
    },
    checkedAt,
  },
  {
    id: 'win11-mct',
    status: 'current',
    arch: ['x64'],
    kind: 'tool',
    where: { en: 'Section “Create Windows 11 Installation Media”', zh: '“创建 Windows 11 安装介质”一节' },
    requires: { en: 'Valid licence; administrator rights; USB of 8 GB or more, which gets erased', zh: '有效许可；管理员权限；8 GB 以上 U 盘，内容会被清空' },
    name: { en: 'Windows 11 Media Creation Tool', zh: 'Windows 11 媒体创建工具' },
    format: { en: 'USB/DVD maker · x64', zh: 'USB/DVD 制作器 · x64' },
    channel: { en: 'Bootable media', zh: '可启动介质' },
    license: { en: 'Same licence as the installed edition', zh: '与所装版本同一许可' },
    url: 'https://www.microsoft.com/software-download/windows11',
    vendor: 'Microsoft',
    notes: {
      en: 'Writes a bootable USB or ISO. x64 only; the Arm64 path is the separate ISO page. On a VM, mount the ISO instead.',
      zh: '写入可启动 U 盘或 ISO。仅 x64；Arm64 走独立 ISO 页。虚拟机直接挂 ISO 即可。',
    },
    checkedAt,
  },
  {
    id: 'win11-enterprise-eval',
    status: 'evaluation',
    arch: ['x64'],
    kind: 'image',
    requires: { en: 'Registration; Microsoft account at sign-in; no product key', zh: '需要注册；登录时用微软账户；不需要产品密钥' },
    name: { en: 'Windows 11 Enterprise evaluation', zh: 'Windows 11 企业版评估' },
    format: { en: 'ISO · Enterprise and Enterprise LTSC', zh: 'ISO · 企业版与企业版 LTSC' },
    channel: { en: 'Evaluation build', zh: '评估版本' },
    license: { en: '90-day evaluation, not for production', zh: '90 天评估，不可用于生产' },
    url: 'https://www.microsoft.com/evalcenter/download-windows-11-enterprise',
    vendor: 'Microsoft',
    notes: {
      en: '90-day ISOs for Enterprise and Enterprise LTSC, in 11 languages. Once it expires, the desktop goes black and the PC shuts down every hour. Going back means a clean install of your old Windows.',
      zh: '企业版和企业版 LTSC 的 90 天 ISO，共 11 种语言。到期后桌面变黑、每小时关机一次。想退回只能全新安装原来的 Windows。',
    },
    checkedAt,
  },
  {
    id: 'win11-iot-ltsc-eval',
    status: 'evaluation',
    arch: ['x64', 'arm64'],
    kind: 'image',
    requires: { en: 'Registration; en-US only; the disk gets reformatted', zh: '需要注册；仅英文；磁盘会被重新格式化' },
    name: { en: 'Windows 11 IoT Enterprise LTSC 2024 evaluation', zh: 'Windows 11 IoT 企业版 LTSC 2024 评估' },
    format: { en: 'ISO · 90-day evaluation', zh: 'ISO · 90 天评估' },
    channel: { en: 'LTSC 2024', zh: 'LTSC 2024' },
    license: { en: '90-day evaluation; reinstall, not upgrade', zh: '90 天评估；需重装，不能升级' },
    url: 'https://www.microsoft.com/evalcenter/download-windows-11-iot-enterprise-ltsc-eval',
    vendor: 'Microsoft',
    notes: {
      en: 'Microsoft explicitly says: do not upgrade an existing Windows with it — it is a replacement install. Good for kiosk/lab appliances.',
      zh: '微软明确说明：不要用它升级现有 Windows，这是替换安装。适合自助终端/实验设备。',
    },
    checkedAt,
  },
  {
    id: 'win11-insider-iso',
    status: 'preview',
    arch: ['x64', 'arm64'],
    kind: 'image',
    requires: { en: 'Windows Insider membership and sign-in', zh: '需要加入 Windows 预览体验计划并登录' },
    name: { en: 'Windows 11 Insider Preview ISO', zh: 'Windows 11 预览体验 ISO' },
    format: { en: 'ISO · Insider channel', zh: 'ISO · 预览通道' },
    channel: { en: 'Dev / Beta channel', zh: 'Dev / Beta 通道' },
    license: { en: 'Insider terms; pre-release software', zh: '预览体验条款；预发布软件' },
    url: 'https://www.microsoft.com/software-download/windowsinsiderpreviewiso',
    vendor: 'Microsoft',
    notes: {
      en: 'Requires joining the Windows Insider Program with a Microsoft account. Pre-release builds are not a stable lab base — snapshot first.',
      zh: '需要微软账户加入 Windows 预览体验计划。预发布版本不适合作为稳定实验基础，先做快照。',
    },
    checkedAt,
  },
  {
    id: 'win10-iso',
    status: 'ended',
    arch: ['x64'],
    kind: 'image',
    where: { en: '“Create Windows 10 installation media” (the tool writes USB or ISO)', zh: '“创建 Windows 10 安装介质”（工具写 U 盘或生成 ISO）' },
    requires: { en: 'USB of 8 GB or more; Windows 10 licence', zh: '8 GB 以上 U 盘；Windows 10 许可' },
    name: { en: 'Windows 10 22H2 media (end of support)', zh: 'Windows 10 22H2 安装介质（已停止支持）' },
    format: { en: 'Media Creation Tool → USB/ISO', zh: '媒体创建工具 → U 盘/ISO' },
    channel: { en: '22H2, last release', zh: '22H2，最后一个版本' },
    license: { en: 'No free security updates after 2025-10-14', zh: '2025-10-14 后无免费安全更新' },
    url: 'https://www.microsoft.com/software-download/windows10',
    vendor: 'Microsoft',
    notes: {
      en: 'Still downloadable through the Media Creation Tool, but the page itself warns that Windows 10 no longer receives free updates or security fixes. Use it for legacy testing only.',
      zh: '仍可通过媒体创建工具下载，但页面明确提示 Windows 10 不再获得免费更新或安全修复。仅用于遗留兼容测试。',
    },
    checkedAt,
  },
  {
    id: 'win11-m365-admin',
    status: 'current',
    arch: ['x64', 'arm64'],
    kind: 'image',
    requires: { en: 'Volume licence and admin sign-in', zh: '需要批量许可和管理员登录' },
    name: { en: 'Windows 11 Enterprise (volume licensing)', zh: 'Windows 11 企业版（批量许可）' },
    format: { en: 'ISO · licensed media', zh: 'ISO · 授权介质' },
    channel: { en: 'Microsoft 365 admin center', zh: 'Microsoft 365 管理中心' },
    license: { en: 'Existing Enterprise licence', zh: '已有企业版许可' },
    url: 'https://admin.microsoft.com/',
    vendor: 'Microsoft',
    notes: {
      en: 'Microsoft’s public download page sends Enterprise customers here. Use it for production; evaluations cannot be used that way.',
      zh: '微软公开下载页把企业版客户指向这里。生产环境用这个，评估版不行。',
    },
    checkedAt,
  },
  {
    id: 'win11-vs-subscription',
    status: 'current',
    arch: ['x64', 'arm64'],
    kind: 'image',
    requires: { en: 'Visual Studio subscription sign-in', zh: '需要登录 Visual Studio 订阅' },
    name: { en: 'Windows through Visual Studio Subscriptions', zh: '通过 Visual Studio 订阅下载 Windows' },
    format: { en: 'ISO · subscriber downloads', zh: 'ISO · 订阅者下载' },
    channel: { en: 'Subscriber portal', zh: '订阅者门户' },
    license: { en: 'Dev and test under your subscription terms', zh: '按订阅条款用于开发和测试' },
    url: 'https://my.visualstudio.com/Downloads',
    vendor: 'Microsoft',
    notes: {
      en: 'Also listed on Microsoft’s download page. Check your subscription terms before using these images outside dev and test.',
      zh: '微软下载页同样列出了这个来源。开发测试以外的用途，先看订阅条款。',
    },
    checkedAt,
  },
];

export const windowsServerDownloads: DownloadItem[] = [
  {
    id: 'server-2025-eval',
    status: 'evaluation',
    arch: ['x64'],
    kind: 'image',
    requires: { en: 'Registration; activate online within 10 days', zh: '需要注册；10 天内联网激活' },
    name: { en: 'Windows Server 2025 evaluation', zh: 'Windows Server 2025 评估版' },
    format: { en: 'ISO (8 languages) · VHD (en-US)', zh: 'ISO（8 种语言）· VHD（英文）' },
    channel: { en: 'LTSC, build 26100', zh: 'LTSC，build 26100' },
    license: { en: '180-day evaluation; activate within 10 days', zh: '180 天评估；10 天内激活' },
    url: 'https://www.microsoft.com/evalcenter/download-windows-server-2025',
    vendor: 'Microsoft',
    notes: {
      en: 'English, Chinese (Simplified), French, German, Italian, Japanese, Russian, Spanish. The VHD option is listed for English only.',
      zh: '英、简中、法、德、意、日、俄、西八种语言。VHD 仅列在英文下。',
    },
    checkedAt,
  },
  {
    id: 'server-2022-eval',
    status: 'evaluation',
    arch: ['x64'],
    kind: 'image',
    requires: { en: 'Registration; activate online within 10 days', zh: '需要注册；10 天内联网激活' },
    name: { en: 'Windows Server 2022 evaluation', zh: 'Windows Server 2022 评估版' },
    format: { en: 'ISO (8 languages) · VHD (en-US)', zh: 'ISO（8 种语言）· VHD（英文）' },
    channel: { en: 'LTSC, build 20348', zh: 'LTSC，build 20348' },
    license: { en: '180-day evaluation', zh: '180 天评估' },
    url: 'https://www.microsoft.com/evalcenter/download-windows-server-2022',
    vendor: 'Microsoft',
    notes: {
      en: 'Mainstream support ended 2026-10-13; extended support runs to 2031-10-14. Still the safest choice for third-party software that has not certified 2025 yet.',
      zh: '主流支持已于 2026-10-13 结束，扩展支持到 2031-10-14。第三方软件尚未认证 2025 时仍是稳妥选择。',
    },
    checkedAt,
  },
  {
    id: 'server-2019-eval',
    status: 'evaluation',
    arch: ['x64'],
    kind: 'image',
    requires: { en: 'Registration; activate online within 10 days', zh: '需要注册；10 天内联网激活' },
    name: { en: 'Windows Server 2019 evaluation', zh: 'Windows Server 2019 评估版' },
    format: { en: 'ISO · VHD (en-US)', zh: 'ISO · VHD（英文）' },
    channel: { en: 'version 1809, build 17763', zh: 'version 1809，build 17763' },
    license: { en: '180-day evaluation; extended support ends 2029-01-09', zh: '180 天评估；扩展支持 2029-01-09 结束' },
    url: 'https://www.microsoft.com/evalcenter/download-windows-server-2019',
    vendor: 'Microsoft',
    notes: {
      en: 'Out of mainstream support since 2024-01-09. Keep it only for legacy apps and plan the move.',
      zh: '2024-01-09 起已过主流支持。仅用于遗留应用，并规划迁移。',
    },
    checkedAt,
  },
  {
    id: 'server-2016-eval',
    status: 'evaluation',
    arch: ['x64'],
    kind: 'image',
    requires: { en: 'Registration; activate online within 10 days', zh: '需要注册；10 天内联网激活' },
    name: { en: 'Windows Server 2016 evaluation', zh: 'Windows Server 2016 评估版' },
    format: { en: 'ISO · 180-day evaluation', zh: 'ISO · 180 天评估' },
    channel: { en: 'version 1607, build 14393', zh: 'version 1607，build 14393' },
    license: { en: '180-day evaluation; extended support ends 2027-01-12', zh: '180 天评估；扩展支持 2027-01-12 结束' },
    url: 'https://www.microsoft.com/evalcenter/download-windows-server-2016',
    vendor: 'Microsoft',
    notes: {
      en: 'ISO only — no VHD option. Closest to its end of extended support of the Server line still downloadable here.',
      zh: '只有 ISO，没有 VHD。是这里仍可下载、且最接近扩展支持结束的一代 Server。',
    },
    checkedAt,
  },
  {
    id: 'server-insider',
    status: 'preview',
    arch: ['x64'],
    kind: 'image',
    requires: { en: 'Windows Insider membership and sign-in', zh: '需要加入 Windows 预览体验计划并登录' },
    name: { en: 'Windows Server 2028 Preview (Insider)', zh: 'Windows Server 2028 预览版（Insider）' },
    format: { en: 'ISO · pre-release (en-US, zh-CN & more)', zh: 'ISO · 预发布（含中文、英文等多语言）' },
    channel: { en: 'Build 29706.1000 (vNext preview)', zh: 'Build 29706.1000（vNext 预览）' },
    license: { en: 'Expires 2027-10-31 UTC; generic preview keys; not for production', zh: '2027-10-31 UTC 到期；通用预览密钥；不可用于生产' },
    url: 'https://www.microsoft.com/en-us/software-download/windowsinsiderpreviewserver',
    vendor: 'Microsoft',
    notes: {
      en: 'First preview branded Windows Server 2028. Generic preview keys: Standard MFY9F-XBN2F-TYFMP-CCV49-RMYVH, Datacenter 2KNJJ-33Y9H-2GXGX-KMQWH-G6H67. Treat as a disposable snapshot VM.',
      zh: '首个冠名 Windows Server 2028 的公开预览。通用预览密钥：Standard MFY9F-XBN2F-TYFMP-CCV49-RMYVH，Datacenter 2KNJJ-33Y9H-2GXGX-KMQWH-G6H67。仅作快照实验机使用。',
    },
    checkedAt: '2026-12-02',
  },
  {
    id: 'hyperv-server-2019',
    status: 'legacy',
    arch: ['x64'],
    kind: 'image',
    requires: { en: 'Registration; no product key', zh: '需要注册；不需要产品密钥' },
    name: { en: 'Microsoft Hyper-V Server 2019', zh: 'Microsoft Hyper-V Server 2019' },
    format: { en: 'ISO · free hypervisor', zh: 'ISO · 免费 hypervisor' },
    channel: { en: 'Standalone hypervisor, last release', zh: '独立 hypervisor，最后一个版本' },
    license: { en: 'Free; no guest licensing included', zh: '免费；不含来宾许可' },
    url: 'https://www.microsoft.com/en-us/evalcenter/download-hyper-v-server-2019',
    vendor: 'Microsoft',
    notes: {
      en: 'Command-line-only free hypervisor. Do not confuse it with the Hyper-V role in Windows Server; the guest OS still needs its own licence.',
      zh: '只有命令行的免费 hypervisor。别和 Windows Server 里的 Hyper-V 角色混淆；来宾系统仍需自己的许可。',
    },
    checkedAt,
  },
  {
    id: 'adk',
    status: 'current',
    arch: ['x64', 'arm64'],
    kind: 'tool',
    name: { en: 'Windows ADK + WinPE add-on', zh: 'Windows ADK + WinPE 附加组件' },
    format: { en: 'Installer kit', zh: '安装套件' },
    channel: { en: 'Versioned per Windows release', zh: '随 Windows 版本发布' },
    license: { en: 'Free; deploy Windows images', zh: '免费；用于部署 Windows 镜像' },
    url: 'https://learn.microsoft.com/en-us/windows-hardware/get-started/adk-install',
    vendor: 'Microsoft',
    notes: {
      en: 'ADK 10.1.26100.9457 covers 26H2, 25H2, 24H2 and Server 2025/2022; 26H1 needs ADK 10.1.28000.3481. The WinPE add-on is a separate download.',
      zh: 'ADK 10.1.26100.9457 支持 26H2、25H2、24H2 和 Server 2025/2022；26H1 要用 ADK 10.1.28000.3481。WinPE 附加组件单独下载。',
    },
    checkedAt,
  },
  {
    id: 'mdt',
    status: 'legacy',
    arch: ['x64'],
    kind: 'tool',
    name: { en: 'Microsoft Deployment Toolkit (MDT)', zh: 'Microsoft Deployment Toolkit（MDT）' },
    format: { en: 'Deployment toolkit', zh: '部署工具包' },
    channel: { en: 'Legacy; superseded by Autopilot/ConfigMgr', zh: '遗留；已被 Autopilot/ConfigMgr 取代' },
    license: { en: 'Free', zh: '免费' },
    url: 'https://learn.microsoft.com/en-us/intune/configmgr/mdt/',
    vendor: 'Microsoft',
    notes: {
      en: 'Still used for on-prem LiteTouch imaging, but new work should use Windows Autopilot or Configuration Manager task sequences.',
      zh: '仍用于本地 LiteTouch 镜像，但新项目应使用 Windows Autopilot 或 Configuration Manager 任务序列。',
    },
    checkedAt,
  },
];

export const windowsToolDownloads: DownloadItem[] = [
  {
    id: 'wac',
    status: 'current',
    arch: ['x64'],
    kind: 'tool',
    name: { en: 'Windows Admin Center', zh: 'Windows Admin Center' },
    format: { en: 'EXE installer', zh: 'EXE 安装包' },
    channel: { en: 'Current release', zh: '当前版本' },
    license: { en: 'Free with Windows Server', zh: '随 Windows Server 免费' },
    url: 'https://aka.ms/WACDownload',
    vendor: 'Microsoft',
    notes: {
      en: 'Browser-based management for servers, clusters and PCs without opening RDP. The short link starts the current EXE download (version 2606 when checked).',
      zh: '基于浏览器的服务器/群集/PC 管理，不必开放 RDP。短链会直接下载当前 EXE（核对时为 2606 版）。',
    },
    checkedAt,
  },
  {
    id: 'rsat',
    status: 'current',
    arch: ['x64', 'arm64'],
    kind: 'tool',
    name: { en: 'RSAT — Remote Server Administration Tools', zh: 'RSAT — 远程服务器管理工具' },
    format: { en: 'Optional feature / Windows 11 download', zh: '可选功能 / Windows 11 下载' },
    channel: { en: 'Per Windows release', zh: '随 Windows 版本' },
    license: { en: 'Free', zh: '免费' },
    url: 'https://learn.microsoft.com/en-us/windows-server/administration/install-remote-server-administration-tools',
    vendor: 'Microsoft',
    notes: {
      en: 'AD DS, DNS, DHCP, Hyper-V and IIS consoles on a management PC. On Windows 11 it is an optional feature (Settings), not an MSI.',
      zh: '在管理机上装 AD DS、DNS、DHCP、Hyper-V、IIS 控制台。Windows 11 上是“可选功能”，不是 MSI。',
    },
    checkedAt,
  },
  {
    id: 'sysinternals',
    status: 'current',
    arch: ['x64', 'arm64'],
    kind: 'tool',
    name: { en: 'Sysinternals Suite', zh: 'Sysinternals 套件' },
    format: { en: 'ZIP of tools', zh: '工具 ZIP' },
    channel: { en: 'Continuously updated', zh: '持续更新' },
    license: { en: 'Free', zh: '免费' },
    url: 'https://learn.microsoft.com/en-us/sysinternals/downloads/sysinternals-suite',
    vendor: 'Microsoft',
    notes: {
      en: 'Process Explorer, Autoruns, Procmon, sigcheck, PsExec. Verify a downloaded ISO/tool with sigcheck; inspect services with Autoruns.',
      zh: 'Process Explorer、Autoruns、Procmon、sigcheck、PsExec。用 sigcheck 校验下载的 ISO/工具，用 Autoruns 查服务。',
    },
    checkedAt,
  },
  {
    id: 'powershell7',
    status: 'current',
    arch: ['x64', 'arm64'],
    kind: 'tool',
    name: { en: 'PowerShell 7', zh: 'PowerShell 7' },
    format: { en: 'MSI / ZIP', zh: 'MSI / ZIP' },
    channel: { en: 'Latest stable release', zh: '最新稳定版' },
    license: { en: 'MIT', zh: 'MIT' },
    url: 'https://github.com/PowerShell/PowerShell/releases/latest',
    vendor: 'Microsoft',
    notes: {
      en: 'Side-by-side with Windows PowerShell 5.1. Use it for cross-platform scripts; do not remove 5.1, some Windows components need it.',
      zh: '与 Windows PowerShell 5.1 并存。用于跨平台脚本；不要删 5.1，部分 Windows 组件依赖它。',
    },
    checkedAt,
  },
  {
    id: 'terminal',
    status: 'current',
    arch: ['x64', 'arm64'],
    kind: 'tool',
    name: { en: 'Windows Terminal', zh: 'Windows Terminal' },
    format: { en: 'MSIX / Microsoft Store', zh: 'MSIX / 微软商店' },
    channel: { en: 'Latest stable release', zh: '最新稳定版' },
    license: { en: 'MIT', zh: 'MIT' },
    url: 'https://github.com/microsoft/terminal/releases',
    vendor: 'Microsoft',
    notes: {
      en: 'Tabs, panes and a real font for server work. On Server Core there is no Store — use the GitHub release or install it from a desktop.',
      zh: '标签页、分屏和适合服务器工作的字体。Server Core 没有商店，用 GitHub 发布版或从桌面机连过去。',
    },
    checkedAt,
  },
  {
    id: 'winget',
    status: 'current',
    arch: ['x64', 'arm64'],
    kind: 'tool',
    name: { en: 'WinGet (Windows Package Manager)', zh: 'WinGet（Windows 程序包管理器）' },
    format: { en: 'App Installer / CLI', zh: '应用安装程序 / CLI' },
    channel: { en: 'Latest release', zh: '最新发布' },
    license: { en: 'MIT', zh: 'MIT' },
    url: 'https://github.com/microsoft/winget-cli/releases/latest',
    vendor: 'Microsoft',
    notes: {
      en: 'Repeatable installs for lab VMs: winget install --id ... --silent. Pin versions in scripts instead of clicking through wizards.',
      zh: '实验 VM 的可重复安装：winget install --id ... --silent。脚本里固定版本，不要一路点下一步。',
    },
    checkedAt,
  },
  {
    id: 'dotnet',
    status: 'current',
    arch: ['x64', 'arm64'],
    kind: 'tool',
    name: { en: '.NET SDK and runtimes', zh: '.NET SDK 与运行时' },
    format: { en: 'Installer / binaries', zh: '安装包 / 二进制' },
    channel: { en: 'LTS and STS channels', zh: 'LTS 与 STS 通道' },
    license: { en: 'MIT', zh: 'MIT' },
    url: 'https://dotnet.microsoft.com/download',
    vendor: 'Microsoft',
    notes: {
      en: 'Install the ASP.NET Core Hosting Bundle on servers; the SDK belongs on build machines. Keep runtime versions pinned per app.',
      zh: '服务器装 ASP.NET Core Hosting Bundle；SDK 放构建机。运行时版本按应用固定。',
    },
    checkedAt,
  },
  {
    id: 'vcredist',
    status: 'current',
    arch: ['x64', 'arm64'],
    kind: 'tool',
    name: { en: 'Visual C++ Redistributable', zh: 'Visual C++ 运行库' },
    format: { en: 'x64 / x86 / Arm64 installer', zh: 'x64 / x86 / Arm64 安装包' },
    channel: { en: 'Latest supported v14 (VS 2017–2026)', zh: '最新受支持 v14（VS 2017–2026）' },
    license: { en: 'Free redistributable', zh: '免费可再分发' },
    url: 'https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist',
    vendor: 'Microsoft',
    notes: {
      en: 'The usual fix for PHP/Node/native tools failing with 0xC0000135 (missing DLL). Match the app’s architecture; install both x64 and x86 when in doubt.',
      zh: 'PHP/Node/原生工具报 0xC0000135（缺 DLL）时的常见修复。架构要和应用一致；不确定时 x64 和 x86 都装。',
    },
    checkedAt,
  },
  {
    id: 'office-home',
    status: 'current',
    arch: ['x64'],
    kind: 'tool',
    requires: { en: 'A Microsoft account with Microsoft 365 or Office 2024/2021 attached', zh: '绑定了 Microsoft 365 或 Office 2024/2021 的微软账户' },
    name: { en: 'Microsoft 365 / Office 2024 for home', zh: 'Microsoft 365 / Office 2024 家庭版' },
    format: { en: 'Online installer from your account', zh: '从账户下载在线安装包' },
    channel: { en: 'Consumer', zh: '消费者版' },
    license: { en: 'Subscription or one-time purchase tied to your account', zh: '订阅或一次性购买，绑定账户' },
    url: 'https://support.microsoft.com/en-us/office/download-and-install-or-reinstall-microsoft-365-or-office-2024-on-a-pc-or-mac-4414eaaf-0478-48be-9c42-23adc4716658',
    vendor: 'Microsoft',
    notes: {
      en: 'Sign in to the account that holds your purchase and install from there. The linked Microsoft guide walks through each case.',
      zh: '登录持有这份购买的账户，从账户里安装。链接的微软说明页按情况列了步骤。',
    },
    checkedAt,
  },
  {
    id: 'office-2021',
    status: 'ended',
    arch: ['x64'],
    kind: 'tool',
    requires: { en: 'A Microsoft account with Office 2021 attached', zh: '绑定了 Office 2021 的微软账户' },
    name: { en: 'Office 2021 (end of support)', zh: 'Office 2021（已停止支持）' },
    format: { en: 'Online installer from your account', zh: '从账户下载在线安装包' },
    channel: { en: 'Support ended 2026-10-13', zh: '2026-10-13 停止支持' },
    license: { en: 'One-time purchase tied to your account', zh: '一次性购买，绑定账户' },
    url: 'https://support.microsoft.com/en-us/office/download-and-install-or-reinstall-microsoft-365-or-office-2024-on-a-pc-or-mac-4414eaaf-0478-48be-9c42-23adc4716658',
    vendor: 'Microsoft',
    notes: {
      en: 'You can install it from the account that holds your purchase, but it no longer gets security updates. Plan a move to a supported version.',
      zh: '可以从持有这份购买的账户安装，但不再有安全更新，建议换到仍受支持的版本。',
    },
    checkedAt,
  },
  {
    id: 'office-odt',
    status: 'current',
    arch: ['x64'],
    kind: 'tool',
    requires: { en: 'A configuration.xml and an elevated command prompt', zh: '一份 configuration.xml，并用管理员命令提示符运行' },
    name: { en: 'Office Deployment Tool', zh: 'Office 部署工具（ODT）' },
    format: { en: 'Command-line tool, 3.1 MB', zh: '命令行工具，3.1 MB' },
    channel: { en: 'Version 16.0.20430.20146, published 2026-10-19', zh: '版本 16.0.20430.20146，2026-10-19 发布' },
    license: { en: 'The tool is free; the Office it installs needs its own licence', zh: '工具免费；安装的 Office 需要自己的许可' },
    url: 'https://www.microsoft.com/download/details.aspx?id=49117',
    vendor: 'Microsoft',
    notes: {
      en: 'Downloads and installs Click-to-Run Office from Microsoft’s CDN, including Microsoft 365 Apps, with your choice of products and languages.',
      zh: '从微软 CDN 下载并安装 Click-to-Run 版 Office，包括 Microsoft 365 应用，产品和语言可自选。',
    },
    checkedAt,
  },
  {
    id: 'office-ltsc-2024',
    status: 'current',
    arch: ['x64'],
    kind: 'tool',
    requires: { en: 'A volume licence, plus the Office Deployment Tool', zh: '批量许可，以及 Office 部署工具' },
    name: { en: 'Office LTSC 2024', zh: 'Office LTSC 2024' },
    format: { en: 'Deployed with the ODT from Microsoft’s CDN', zh: '用 ODT 从微软 CDN 部署' },
    channel: { en: 'Volume licensing', zh: '批量许可' },
    license: { en: 'Volume licence; KMS or MAK activation', zh: '批量许可；KMS 或 MAK 激活' },
    url: 'https://learn.microsoft.com/en-us/office/ltsc/2024/deploy',
    vendor: 'Microsoft',
    notes: {
      en: 'Microsoft’s deployment guide covers configuration.xml, 32-bit or 64-bit, languages and removing older Office versions first.',
      zh: '微软的部署说明涵盖 configuration.xml、32/64 位、语言，以及如何先卸载旧版 Office。',
    },
    checkedAt,
  },
];

export const labDownloads: DownloadItem[] = [
  {
    id: 'pve-iso',
    status: 'current',
    arch: ['x64'],
    kind: 'image',
    name: { en: 'Proxmox VE ISO installer', zh: 'Proxmox VE ISO 安装镜像' },
    format: { en: 'ISO · x64', zh: 'ISO · x64' },
    channel: { en: 'Current stable', zh: '当前稳定版' },
    license: { en: 'AGPLv3; subscription optional', zh: 'AGPLv3；订阅可选' },
    url: 'https://www.proxmox.com/en/downloads/proxmox-virtual-environment',
    vendor: 'Proxmox',
    notes: {
      en: 'The hypervisor used by this site’s lab. Verify the SHA256 published next to the ISO before booting it.',
      zh: '本站实验室使用的 hypervisor。引导前核对 ISO 旁公布的 SHA256。',
    },
    checkedAt,
  },
  {
    id: 'virtio-stable',
    status: 'current',
    arch: ['x64'],
    kind: 'driver',
    name: { en: 'VirtIO drivers — stable', zh: 'VirtIO 驱动 — 稳定版' },
    format: { en: 'ISO · Windows drivers', zh: 'ISO · Windows 驱动' },
    channel: { en: 'Stable virtio-win', zh: '稳定版 virtio-win' },
    license: { en: 'Open source (Red Hat/Fedora)', zh: '开源（Red Hat/Fedora）' },
    url: 'https://fedorapeople.org/groups/virt/virtio-win/direct-downloads/stable-virtio/',
    vendor: 'Fedora',
    notes: {
      en: 'Required for Windows guests on KVM/PVE: virtio-blk/scsi, netkvm, balloon, serial. Load the storage driver during setup or the disk is invisible.',
      zh: 'KVM/PVE 上的 Windows 来宾必需：virtio-blk/scsi、netkvm、balloon、serial。安装时加载存储驱动，否则看不到磁盘。',
    },
    checkedAt,
  },
  {
    id: 'virtio-archive',
    status: 'legacy',
    arch: ['x64'],
    kind: 'driver',
    name: { en: 'VirtIO drivers — archive', zh: 'VirtIO 驱动 — 归档' },
    format: { en: 'ISO archive by version', zh: '按版本归档的 ISO' },
    channel: { en: 'Historical builds', zh: '历史构建' },
    license: { en: 'Open source (Red Hat/Fedora)', zh: '开源（Red Hat/Fedora）' },
    url: 'https://fedorapeople.org/groups/virt/virtio-win/direct-downloads/archive-virtio/',
    vendor: 'Fedora',
    notes: {
      en: 'Pin a driver version for a reproducible lab, or go back when a new virtio-win breaks an old guest.',
      zh: '为可复现实验固定驱动版本，或在新版 virtio-win 打挂旧来宾时回退。',
    },
    checkedAt,
  },
  {
    id: 'rufus',
    status: 'current',
    arch: ['x64', 'arm64'],
    kind: 'tool',
    name: { en: 'Rufus', zh: 'Rufus' },
    format: { en: 'Portable EXE', zh: '便携 EXE' },
    channel: { en: 'Latest stable', zh: '最新稳定版' },
    license: { en: 'GPLv3', zh: 'GPLv3' },
    url: 'https://rufus.ie/',
    vendor: 'Open source',
    notes: {
      en: 'Fast Windows USB writer with a TPM/Secure Boot bypass option — that bypass is a lab convenience, not a supported production configuration.',
      zh: '快速的 Windows U 盘写入工具，可绕过 TPM/安全启动——那只是实验便利，不是受支持的生产配置。',
    },
    checkedAt,
  },
  {
    id: 'ventoy',
    status: 'current',
    arch: ['x64'],
    kind: 'tool',
    name: { en: 'Ventoy', zh: 'Ventoy' },
    format: { en: 'USB multiboot', zh: 'U 盘多启动' },
    channel: { en: 'Latest stable', zh: '最新稳定版' },
    license: { en: 'GPLv3', zh: 'GPLv3' },
    url: 'https://www.ventoy.net/en/download.html',
    vendor: 'Open source',
    notes: {
      en: 'Boot many ISOs from one USB by copying files. Handy for Windows/Server/PVE media; keep the stick’s Ventoy version updated.',
      zh: '一个 U 盘放多个 ISO，拷文件即可。适合 Windows/Server/PVE 介质；记得更新 U 盘里的 Ventoy 版本。',
    },
    checkedAt,
  },
  {
    id: 'balena-etcher',
    status: 'current',
    arch: ['x64'],
    kind: 'tool',
    name: { en: 'balenaEtcher', zh: 'balenaEtcher' },
    format: { en: 'Desktop app', zh: '桌面应用' },
    channel: { en: 'Latest stable', zh: '最新稳定版' },
    license: { en: 'Apache-2.0', zh: 'Apache-2.0' },
    url: 'https://etcher.balena.io/',
    vendor: 'Open source',
    notes: {
      en: 'Cross-platform image writer with read-back verification. Slower than Rufus on Windows but harder to get wrong.',
      zh: '跨平台镜像写入工具，带回读校验。Windows 上比 Rufus 慢，但更不容易出错。',
    },
    checkedAt,
  },
  {
    id: '7zip',
    status: 'current',
    arch: ['x64', 'arm64'],
    kind: 'tool',
    name: { en: '7-Zip', zh: '7-Zip' },
    format: { en: 'MSI / EXE', zh: 'MSI / EXE' },
    channel: { en: 'Latest stable', zh: '最新稳定版' },
    license: { en: 'LGPL', zh: 'LGPL' },
    url: 'https://www.7-zip.org/download.html',
    vendor: 'Open source',
    notes: {
      en: 'Extract ISOs, WIM/ESD archives and driver packages without mounting. Useful when you need one file out of a 6 GB image.',
      zh: '不解挂载就能解 ISO、WIM/ESD 和驱动包。从 6 GB 镜像里取一个文件时很有用。',
    },
    checkedAt,
  },
  {
    id: 'surface-drivers',
    status: 'current',
    arch: ['x64', 'arm64'],
    kind: 'driver',
    name: { en: 'Surface drivers and firmware', zh: 'Surface 驱动与固件' },
    format: { en: 'MSI per model', zh: '按型号提供 MSI' },
    channel: { en: 'Per device model', zh: '按设备型号' },
    license: { en: 'Free', zh: '免费' },
    url: 'https://support.microsoft.com/surface/download-drivers-and-firmware-for-surface-09bb2e09-2a4b-cb69-0951-078a7739e120',
    vendor: 'Microsoft',
    notes: {
      en: 'Microsoft’s ISO page says to get current drivers first. Other brands: use the support page for your exact model. On Arm, bootable USB media may need these drivers to boot.',
      zh: '微软 ISO 页面建议先备好最新驱动。其他品牌去对应型号的支持页下载。Arm 设备的启动 U 盘可能要这些驱动才能启动。',
    },
    checkedAt,
  },
  {
    id: 'pc-health-check',
    status: 'current',
    arch: ['x64', 'arm64'],
    kind: 'tool',
    name: { en: 'PC Health Check', zh: '电脑健康状况检查' },
    format: { en: 'Windows app', zh: 'Windows 应用' },
    channel: { en: 'Before you upgrade', zh: '升级前使用' },
    license: { en: 'Free', zh: '免费' },
    url: 'https://support.microsoft.com/windows/how-to-use-the-pc-health-check-app-9c8abd9b-03ba-4e67-81ef-36f37caa7844',
    vendor: 'Microsoft',
    notes: {
      en: 'Tells you whether this PC meets the Windows 11 requirements, so check here before you spend time on a download.',
      zh: '看这台电脑是否满足 Windows 11 要求。下载前先查一下，免得白折腾。',
    },
    checkedAt,
  },
];

export type LifecycleState = 'supported' | 'extended' | 'ending' | 'ended';

type LifecycleRow = {
  product: L10n;
  family: 'client' | 'server';
  start: string;
  /** Mainstream end, or end of updates for products with a single date. */
  mainstream: string;
  extended: string | null;
};

const lifecycleRows: LifecycleRow[] = [
  { product: { en: 'Windows 11 26H2 (Home/Pro)', zh: 'Windows 11 26H2（家庭/专业版）' }, family: 'client', start: '2026-09-29', mainstream: '2028-10-10', extended: null },
  { product: { en: 'Windows 11 26H2 (Enterprise/Edu)', zh: 'Windows 11 26H2（企业/教育版）' }, family: 'client', start: '2026-09-29', mainstream: '2029-10-09', extended: null },
  { product: { en: 'Windows 11 26H1 (Home/Pro, new devices only)', zh: 'Windows 11 26H1（家庭/专业版，仅新设备）' }, family: 'client', start: '2026-02-10', mainstream: '2028-03-14', extended: null },
  { product: { en: 'Windows 11 25H2 (Home/Pro)', zh: 'Windows 11 25H2（家庭/专业版）' }, family: 'client', start: '2025-09-30', mainstream: '2027-10-12', extended: null },
  { product: { en: 'Windows 11 25H2 (Enterprise/Edu)', zh: 'Windows 11 25H2（企业/教育版）' }, family: 'client', start: '2025-09-30', mainstream: '2028-10-10', extended: null },
  { product: { en: 'Windows 11 24H2 (Home/Pro)', zh: 'Windows 11 24H2（家庭/专业版）' }, family: 'client', start: '2024-10-01', mainstream: '2026-10-13', extended: null },
  { product: { en: 'Windows 11 24H2 (Enterprise/Edu)', zh: 'Windows 11 24H2（企业/教育版）' }, family: 'client', start: '2024-10-01', mainstream: '2027-10-12', extended: null },
  { product: { en: 'Windows 11 23H2 (Enterprise/Edu)', zh: 'Windows 11 23H2（企业/教育版）' }, family: 'client', start: '2023-10-31', mainstream: '2026-11-10', extended: null },
  { product: { en: 'Windows 11 Enterprise LTSC 2024', zh: 'Windows 11 企业版 LTSC 2024' }, family: 'client', start: '2024-10-01', mainstream: '2029-10-09', extended: null },
  { product: { en: 'Windows 11 IoT Enterprise LTSC 2024', zh: 'Windows 11 IoT 企业版 LTSC 2024' }, family: 'client', start: '2024-10-01', mainstream: '2029-10-09', extended: '2034-10-10' },
  { product: { en: 'Windows 10 (Home/Pro)', zh: 'Windows 10（家庭/专业版）' }, family: 'client', start: '2015-07-29', mainstream: '2025-10-14', extended: null },
  { product: { en: 'Windows Server 2025', zh: 'Windows Server 2025' }, family: 'server', start: '2024-11-01', mainstream: '2029-11-13', extended: '2034-11-14' },
  { product: { en: 'Windows Server 2022', zh: 'Windows Server 2022' }, family: 'server', start: '2021-08-18', mainstream: '2026-10-13', extended: '2031-10-14' },
  { product: { en: 'Windows Server 2019', zh: 'Windows Server 2019' }, family: 'server', start: '2018-11-13', mainstream: '2024-01-09', extended: '2029-01-09' },
  { product: { en: 'Windows Server 2016', zh: 'Windows Server 2016' }, family: 'server', start: '2016-10-15', mainstream: '2022-01-11', extended: '2027-01-12' },
];

const SOON_DAYS = 180;
export const stateLabel: Record<LifecycleState, L10n> = {
  supported: { en: 'Supported', zh: '支持中' },
  extended: { en: 'Extended support only', zh: '仅扩展支持' },
  ending: { en: 'Ending soon', zh: '即将结束' },
  ended: { en: 'End of support', zh: '已停止支持' },
};

/** Worked out from the dates, so a rebuild can never show a stale status. */
export function lifecycleState(row: Pick<LifecycleRow, 'mainstream' | 'extended'>, today: string): LifecycleState {
  const last = row.extended ?? row.mainstream;
  if (last < today) return 'ended';
  if ((Date.parse(last) - Date.parse(today)) / 864e5 <= SOON_DAYS) return 'ending';
  return row.mainstream < today ? 'extended' : 'supported';
}

export const buildDate = new Date().toISOString().slice(0, 10);

/** Verified against Microsoft's release information and lifecycle pages. */
export const lifecycle = lifecycleRows.map((row) => {
  const state = lifecycleState(row, buildDate);
  return { ...row, state, status: stateLabel[state] };
});

const win11HomePro = lifecycle.find((row) => row.product.en === 'Windows 11 26H2 (Home/Pro)');
if (!win11HomePro) throw new Error('downloads: missing Windows 11 26H2 (Home/Pro) lifecycle row');

/** Single source of truth for the featured Windows 11 hero facts; bump `build` when servicing updates ship. */
export const win11Current = {
  release: 'Windows 11 26H2',
  build: '26300.9818',
  released: win11HomePro.start,
  updatesUntil: win11HomePro.mainstream,
} as const;

/** The six items most people arrive for; rendered on the hub page. */
const pick = (items: DownloadItem[], id: string): DownloadItem => {
  const found = items.find((item) => item.id === id);
  if (!found) throw new Error(`downloads: unknown id ${id}`);
  return found;
};

export const featuredDownloads: DownloadItem[] = [
  pick(windowsClientDownloads, 'win11-iso-x64'),
  pick(windowsServerDownloads, 'server-2025-eval'),
  pick(windowsClientDownloads, 'win10-iso'),
  pick(windowsToolDownloads, 'wac'),
  pick(labDownloads, 'virtio-stable'),
  pick(labDownloads, 'rufus'),
];

export const categoryCounts = {
  windows: windowsClientDownloads.length,
  server: windowsServerDownloads.length,
  tools: windowsToolDownloads.length,
  lab: labDownloads.length,
};

export type Scenario = { id: string; label: L10n; answer: L10n; why: L10n; items: string[] };

/** The "which one do I need?" picker; the check script verifies every item id. */
export const scenarios: Scenario[] = [
  { id: 'upgrade', label: { en: 'Upgrade this PC', zh: '升级这台电脑' }, answer: { en: 'Windows 11 Installation Assistant', zh: 'Windows 11 安装助手' }, why: { en: 'Keeps your files and apps. x64 only, and it needs Windows 10 2004 or later. Run PC Health Check first.', zh: '保留文件和应用。仅 x64，需要 Windows 10 2004 或更高版本。先跑一遍电脑健康状况检查。' }, items: ['win11-assistant', 'pc-health-check'] },
  { id: 'clean', label: { en: 'Clean install from USB', zh: 'U 盘全新安装' }, answer: { en: 'Media Creation Tool', zh: '媒体创建工具' }, why: { en: 'It writes the USB for you. Prepare a USB of 8 GB or more, because it gets erased, and download your drivers first.', zh: '它直接帮你写好 U 盘。准备 8 GB 以上的 U 盘（会被清空），并提前下好驱动。' }, items: ['win11-mct', 'surface-drivers'] },
  { id: 'vm', label: { en: 'Install in a VM', zh: '装虚拟机' }, answer: { en: 'Windows 11 x64 ISO', zh: 'Windows 11 x64 ISO' }, why: { en: 'Mount it directly, with no USB step. On Proxmox or KVM, also attach the VirtIO ISO or the disk list stays empty.', zh: '直接挂载，不用做 U 盘。Proxmox 或 KVM 上还要挂 VirtIO ISO，否则看不到磁盘。' }, items: ['win11-iso-x64', 'virtio-stable'] },
  { id: 'arm', label: { en: 'Arm device', zh: 'Arm 设备' }, answer: { en: 'Windows 11 Arm64 ISO', zh: 'Windows 11 Arm64 ISO' }, why: { en: 'The Installation Assistant and Media Creation Tool cannot do Arm. Write the USB with Rufus and keep your maker’s drivers at hand.', zh: '安装助手和媒体创建工具都不支持 Arm。用 Rufus 写 U 盘，并备好厂商驱动。' }, items: ['win11-arm64-iso', 'rufus'] },
  { id: 'enterprise', label: { en: 'Try Enterprise', zh: '试用企业版' }, answer: { en: 'Windows 11 Enterprise evaluation', zh: 'Windows 11 企业版评估' }, why: { en: 'A 90-day trial with no product key. Use it on a spare machine or a VM, because going back takes a clean install.', zh: '90 天试用，不要密钥。用闲置机器或虚拟机装，因为退回只能全新安装。' }, items: ['win11-enterprise-eval'] },
  { id: 'server', label: { en: 'Build a Server lab', zh: '搭 Server 实验环境' }, answer: { en: 'Windows Server 2025 evaluation', zh: 'Windows Server 2025 评估版' }, why: { en: '180 days, and it must activate online within 10 days. Take the 2022 evaluation only if your software has not certified 2025.', zh: '180 天，10 天内必须联网激活。只有软件还没认证 2025 时才选 2022 评估版。' }, items: ['server-2025-eval', 'server-2022-eval'] },
];

export type Faq = { q: L10n; a: L10n };

/** Shown on the hub page and emitted as FAQPage JSON-LD, so both stay identical. */
export const downloadFaq: Faq[] = [
  { q: { en: 'Is the Windows 11 ISO free to download?', zh: 'Windows 11 ISO 下载要钱吗？' }, a: { en: 'The download is free from Microsoft. Running Windows still needs a licence: the multi-edition ISO installs the edition your product key or digital licence unlocks.', zh: '从微软下载不收费，但使用 Windows 仍需要许可。多版本 ISO 装哪个版本，由产品密钥或数字许可决定。' } },
  { q: { en: 'Why did my Microsoft download link stop working?', zh: '微软的下载链接为什么失效了？' }, a: { en: 'Links generated on the ISO page last 24 hours. Go back to the same page and generate a new one.', zh: 'ISO 页面生成的链接只有 24 小时有效。回到同一页面重新生成即可。' } },
  { q: { en: 'How do I check that an ISO is genuine?', zh: '怎么确认 ISO 没被改过？' }, a: { en: 'Run Get-FileHash with SHA256 and compare the result with the value Microsoft lists for your language on the download page. If they differ, delete the file.', zh: '用 Get-FileHash 算 SHA256，再和微软下载页上对应语言的值比对。对不上就删掉。' } },
  { q: { en: 'Can I make a Windows 11 USB for an Arm PC with the Media Creation Tool?', zh: '媒体创建工具能做 Arm 版 Windows 11 U 盘吗？' }, a: { en: 'No. It is x64 only. Download the Arm64 ISO and write it with a USB tool such as Rufus. The USB may also need drivers from your PC maker to boot.', zh: '不能，它只支持 x64。要下载 Arm64 ISO，再用 Rufus 这类工具写入。U 盘可能还需要电脑厂商的驱动才能启动。' } },
  { q: { en: 'Can I still download Windows 10?', zh: 'Windows 10 还能下载吗？' }, a: { en: 'Yes. Microsoft still offers version 22H2, but free updates and security fixes ended on 2025-10-14, so use it only for compatibility testing.', zh: '能。微软仍提供 22H2，但免费更新和安全修复已在 2025-10-14 结束，只建议做兼容性测试。' } },
  { q: { en: 'How long does a Windows Server evaluation last?', zh: 'Windows Server 评估版能用多久？' }, a: { en: '180 days. It must activate over the internet within the first 10 days, or it shuts down automatically.', zh: '180 天。前 10 天内必须联网激活，否则会自动关机。' } },
];

/** Listed for their support dates only; Microsoft no longer offers these, so neither does the catalogue. */
export const legacyWindows: DownloadItem[] = [
  {
    id: 'legacy-81',
    status: 'ended',
    noDownload: true,
    arch: ['x64'],
    kind: 'image',
    name: { en: 'Windows 8.1', zh: 'Windows 8.1' },
    format: { en: 'No public download from Microsoft', zh: '微软不再公开提供下载' },
    channel: { en: 'End of support', zh: '已停止支持' },
    license: { en: 'Your original licence and media', zh: '使用你原有的许可和介质' },
    url: 'https://learn.microsoft.com/en-us/lifecycle/products/windows-81',
    vendor: 'Microsoft',
    notes: {
      en: 'WinBook does not link to downloads of this system, because Microsoft no longer offers one and publishes no hashes to check a copy against. If you still own the media, keep it offline or inside an isolated VM.',
      zh: 'WinBook 不提供这个系统的下载：微软已不再提供，也没有公布可供核对的哈希。如果你手上有原版介质，请断网或放在隔离的虚拟机里使用。',
    },
    checkedAt,
  },
  {
    id: 'legacy-8',
    status: 'ended',
    noDownload: true,
    arch: ['x64'],
    kind: 'image',
    name: { en: 'Windows 8', zh: 'Windows 8' },
    format: { en: 'No public download from Microsoft', zh: '微软不再公开提供下载' },
    channel: { en: 'End of support', zh: '已停止支持' },
    license: { en: 'Your original licence and media', zh: '使用你原有的许可和介质' },
    url: 'https://learn.microsoft.com/en-us/lifecycle/products/windows-8',
    vendor: 'Microsoft',
    notes: {
      en: 'WinBook does not link to downloads of this system, because Microsoft no longer offers one and publishes no hashes to check a copy against. If you still own the media, keep it offline or inside an isolated VM.',
      zh: 'WinBook 不提供这个系统的下载：微软已不再提供，也没有公布可供核对的哈希。如果你手上有原版介质，请断网或放在隔离的虚拟机里使用。',
    },
    checkedAt,
  },
  {
    id: 'legacy-7',
    status: 'ended',
    noDownload: true,
    arch: ['x64'],
    kind: 'image',
    name: { en: 'Windows 7', zh: 'Windows 7' },
    format: { en: 'No public download from Microsoft', zh: '微软不再公开提供下载' },
    channel: { en: 'End of support', zh: '已停止支持' },
    license: { en: 'Your original licence and media', zh: '使用你原有的许可和介质' },
    url: 'https://learn.microsoft.com/en-us/lifecycle/products/windows-7',
    vendor: 'Microsoft',
    notes: {
      en: 'WinBook does not link to downloads of this system, because Microsoft no longer offers one and publishes no hashes to check a copy against. If you still own the media, keep it offline or inside an isolated VM.',
      zh: 'WinBook 不提供这个系统的下载：微软已不再提供，也没有公布可供核对的哈希。如果你手上有原版介质，请断网或放在隔离的虚拟机里使用。',
    },
    checkedAt,
  },
  {
    id: 'legacy-vista',
    status: 'ended',
    noDownload: true,
    arch: ['x64'],
    kind: 'image',
    name: { en: 'Windows Vista', zh: 'Windows Vista' },
    format: { en: 'No public download from Microsoft', zh: '微软不再公开提供下载' },
    channel: { en: 'End of support', zh: '已停止支持' },
    license: { en: 'Your original licence and media', zh: '使用你原有的许可和介质' },
    url: 'https://learn.microsoft.com/en-us/lifecycle/products/windows-vista',
    vendor: 'Microsoft',
    notes: {
      en: 'WinBook does not link to downloads of this system, because Microsoft no longer offers one and publishes no hashes to check a copy against. If you still own the media, keep it offline or inside an isolated VM.',
      zh: 'WinBook 不提供这个系统的下载：微软已不再提供，也没有公布可供核对的哈希。如果你手上有原版介质，请断网或放在隔离的虚拟机里使用。',
    },
    checkedAt,
  },
  {
    id: 'legacy-xp',
    status: 'ended',
    noDownload: true,
    arch: ['x64'],
    kind: 'image',
    name: { en: 'Windows XP', zh: 'Windows XP' },
    format: { en: 'No public download from Microsoft', zh: '微软不再公开提供下载' },
    channel: { en: 'End of support', zh: '已停止支持' },
    license: { en: 'Your original licence and media', zh: '使用你原有的许可和介质' },
    url: 'https://learn.microsoft.com/en-us/lifecycle/products/windows-xp',
    vendor: 'Microsoft',
    notes: {
      en: 'WinBook does not link to downloads of this system, because Microsoft no longer offers one and publishes no hashes to check a copy against. If you still own the media, keep it offline or inside an isolated VM.',
      zh: 'WinBook 不提供这个系统的下载：微软已不再提供，也没有公布可供核对的哈希。如果你手上有原版介质，请断网或放在隔离的虚拟机里使用。',
    },
    checkedAt,
  },
];

/** Every catalogue list, for the hub's lookups, JSON-LD and the check script. */
export const allDownloads: DownloadItem[] = [...windowsClientDownloads, ...windowsServerDownloads, ...windowsToolDownloads, ...labDownloads, ...legacyWindows];

export type P2PMirror = {
  id: string;
  name: L10n;
  fileName: string;
  bytes: number;
  /** The value Microsoft publishes for this language and architecture, copied from its download page. */
  sha256: string;
  ed2k: string;
  magnet: string;
};

/**
 * Community P2P copies, listed only when the file's SHA256 equals Microsoft's published value.
 * Links come from third-party MSDN indexes and have not been test-downloaded here.
 */
export const p2pMirrors: P2PMirror[] = [
  {
    id: 'win11-26h2-consumer-x64-zh',
    name: { en: 'Windows 11 26H2 consumer editions, x64, Simplified Chinese', zh: 'Windows 11 26H2 消费者版 x64 简体中文' },
    fileName: 'zh-cn_windows_11_consumer_editions_version_26h2_x64_dvd_3622091b.iso',
    bytes: 9112440832,
    sha256: 'B795B52D598BF8FDEA5975844731F4A50C5713876CEFC513884354272B023AF0',
    ed2k: 'ed2k://|file|zh-cn_windows_11_consumer_editions_version_26h2_x64_dvd_3622091b.iso|9112440832|32DF617019BFCCDC1655063D5E59FCA6|/',
    magnet: 'magnet:?xt=urn:btih:fd365d7f570ae355084dfd85e4829b19a628f81b&dn=zh-cn_windows_11_consumer_editions_version_26h2_x64_dvd_3622091b.iso&xl=9112440832',
  },
  {
    id: 'win11-26h2-consumer-arm64-zh',
    name: { en: 'Windows 11 26H2 consumer editions, Arm64, Simplified Chinese', zh: 'Windows 11 26H2 消费者版 Arm64 简体中文' },
    fileName: 'zh-cn_windows_11_consumer_editions_version_26h2_arm64_dvd_ba22d5fb.iso',
    bytes: 8852006912,
    sha256: 'CD573DF724862300895D0F5D0836E663756D22CC4E964C752EFDC05B4FC09E8B',
    ed2k: 'ed2k://|file|zh-cn_windows_11_consumer_editions_version_26h2_arm64_dvd_ba22d5fb.iso|8852006912|AB4911ACD89F94E1DD9FF5144D9813A2|/',
    magnet: 'magnet:?xt=urn:btih:b5f67347e3db404c2c00acb1aa34970ab7b7a75d&dn=zh-cn_windows_11_consumer_editions_version_26h2_arm64_dvd_ba22d5fb.iso&xl=8852006912',
  },
];

export type WizardMethod = { id: string; label: L10n; hint?: L10n; item: string; p2p?: string; hashes?: Arch };
export type WizardArch = { id: string; label: L10n; methods: WizardMethod[] };
/** `lifecycle` is the English product name of a row above; its dates are shown on the option. */
export type WizardRelease = { id: string; label: L10n; group: 'release' | 'trial' | 'access'; lifecycle?: string; /** Last supported day, for products outside the lifecycle table. */ until?: string; lifecycleScope?: L10n; arches: WizardArch[] };
export type WizardSystem = { id: string; label: L10n; releases: WizardRelease[] };

const wizardOne = (id: string, label: L10n, group: WizardRelease['group'], item: string, lifecycleName?: string, until?: string): WizardRelease => ({
  until,
  id,
  label,
  group,
  lifecycle: lifecycleName,
  arches: [{ id: 'any', label: { en: 'Any', zh: '不限' }, methods: [{ id: 'get', label: { en: 'Download', zh: '下载' }, item }] }],
});

/** The step-by-step finder. A step with a single option is skipped; the check script verifies every id. */
export const wizardSystems: WizardSystem[] = [
  {
    id: 'win11',
    label: { en: 'Windows 11', zh: 'Windows 11' },
    releases: [
      {
        id: 'retail',
        group: 'release',
        label: { en: '26H2, Home/Pro/Education', zh: '26H2 家庭/专业/教育版' },
        lifecycle: 'Windows 11 26H2 (Home/Pro)',
        lifecycleScope: { en: 'Home/Pro ', zh: '家庭/专业版' },
        arches: [
          {
            id: 'x64',
            label: { en: 'x64 (Intel/AMD)', zh: 'x64（Intel/AMD）' },
            methods: [
              { id: 'iso', label: { en: 'ISO file', zh: 'ISO 文件' }, hint: { en: 'For VMs, or to write the USB yourself', zh: '装虚拟机，或自己写 U 盘' }, item: 'win11-iso-x64', p2p: 'win11-26h2-consumer-x64-zh', hashes: 'x64' },
              { id: 'usb', label: { en: 'Make a USB', zh: '制作 U 盘' }, hint: { en: 'The tool writes it for you', zh: '工具直接帮你写好' }, item: 'win11-mct' },
              { id: 'upgrade', label: { en: 'Upgrade this PC', zh: '升级这台电脑' }, hint: { en: 'Keeps files and apps', zh: '保留文件和应用' }, item: 'win11-assistant' },
            ],
          },
          {
            id: 'arm64',
            label: { en: 'Arm64 (Snapdragon and others)', zh: 'Arm64（骁龙等）' },
            methods: [{ id: 'iso', label: { en: 'ISO file', zh: 'ISO 文件' }, item: 'win11-arm64-iso', p2p: 'win11-26h2-consumer-arm64-zh', hashes: 'arm64' }],
          },
        ],
      },
      wizardOne('enterprise-eval', { en: 'Enterprise, 90-day evaluation', zh: '企业版 90 天评估' }, 'trial', 'win11-enterprise-eval'),
      wizardOne('iot-ltsc', { en: 'IoT Enterprise LTSC 2024, evaluation', zh: 'IoT 企业版 LTSC 2024 评估' }, 'trial', 'win11-iot-ltsc-eval', 'Windows 11 IoT Enterprise LTSC 2024'),
      wizardOne('insider', { en: 'Insider Preview', zh: '预览体验版' }, 'access', 'win11-insider-iso'),
      wizardOne('volume', { en: 'Enterprise, volume licence', zh: '企业版批量许可' }, 'access', 'win11-m365-admin'),
      wizardOne('vs', { en: 'Visual Studio subscribers', zh: 'Visual Studio 订阅者' }, 'access', 'win11-vs-subscription'),
    ],
  },
  {
    id: 'win10',
    label: { en: 'Windows 10', zh: 'Windows 10' },
    releases: [wizardOne('22h2', { en: '22H2', zh: '22H2' }, 'release', 'win10-iso', 'Windows 10 (Home/Pro)')],
  },
  {
    id: 'server',
    label: { en: 'Windows Server', zh: 'Windows Server' },
    releases: [
      wizardOne('2025', { en: 'Server 2025, evaluation', zh: 'Server 2025 评估版' }, 'trial', 'server-2025-eval', 'Windows Server 2025'),
      wizardOne('2022', { en: 'Server 2022, evaluation', zh: 'Server 2022 评估版' }, 'trial', 'server-2022-eval', 'Windows Server 2022'),
      wizardOne('2019', { en: 'Server 2019, evaluation', zh: 'Server 2019 评估版' }, 'trial', 'server-2019-eval', 'Windows Server 2019'),
      wizardOne('2016', { en: 'Server 2016, evaluation', zh: 'Server 2016 评估版' }, 'trial', 'server-2016-eval', 'Windows Server 2016'),
      wizardOne('hyperv', { en: 'Hyper-V Server 2019', zh: 'Hyper-V Server 2019' }, 'release', 'hyperv-server-2019'),
      wizardOne('insider', { en: 'Server Insider Preview', zh: 'Server 预览体验版' }, 'access', 'server-insider'),
    ],
  },
  {
    id: 'office',
    label: { en: 'Office', zh: 'Office' },
    releases: [
      wizardOne('home', { en: 'Microsoft 365 / Office 2024 for home', zh: 'Microsoft 365 / Office 2024 家庭版' }, 'release', 'office-home', undefined, '2029-10-09'),
      wizardOne('2021', { en: 'Office 2021', zh: 'Office 2021' }, 'release', 'office-2021', undefined, '2026-10-13'),
      wizardOne('odt', { en: 'Custom install with the Deployment Tool', zh: '用部署工具自定义安装' }, 'access', 'office-odt'),
      wizardOne('ltsc', { en: 'Office LTSC 2024, volume licence', zh: 'Office LTSC 2024 批量许可' }, 'access', 'office-ltsc-2024', undefined, '2029-10-09'),
    ],
  },
  {
    id: 'legacy',
    label: { en: 'Older Windows', zh: '旧版 Windows' },
    releases: [
      wizardOne('81', { en: 'Windows 8.1', zh: 'Windows 8.1' }, 'release', 'legacy-81', undefined, '2023-01-10'),
      wizardOne('8', { en: 'Windows 8', zh: 'Windows 8' }, 'release', 'legacy-8', undefined, '2016-01-12'),
      wizardOne('7', { en: 'Windows 7', zh: 'Windows 7' }, 'release', 'legacy-7', undefined, '2020-01-14'),
      wizardOne('vista', { en: 'Windows Vista', zh: 'Windows Vista' }, 'release', 'legacy-vista', undefined, '2017-04-11'),
      wizardOne('xp', { en: 'Windows XP', zh: 'Windows XP' }, 'release', 'legacy-xp', undefined, '2014-04-08'),
    ],
  },
];

export type WizardLeaf = { path: string; labels: L10n[]; item: DownloadItem; p2p?: P2PMirror; hashes?: Arch };

/** Every finished route through the steps, with single-option steps left out of the path. */
export const wizardLeaves: WizardLeaf[] = wizardSystems.flatMap((system) =>
  system.releases.flatMap((release) =>
    release.arches.flatMap((arch) =>
      arch.methods.map((method) => {
        const steps: { id: string; label: L10n }[] = [system, release];
        if (release.arches.length > 1) steps.push(arch);
        if (arch.methods.length > 1) steps.push(method);
        return {
          path: steps.map((s) => s.id).join('.'),
          labels: steps.map((s) => s.label),
          item: pick(allDownloads, method.item),
          p2p: p2pMirrors.find((m) => m.id === method.p2p),
          hashes: method.hashes,
        };
      }),
    ),
  ),
);
