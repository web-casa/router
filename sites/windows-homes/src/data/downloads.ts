/**
 * Download catalogue for Windows.Homes.
 *
 * Rules for this file:
 * - only vendor-owned landing pages (no CDN/hotlinked ISO endpoints, no mirrors);
 * - `checkedAt` records the last HTTP verification of `url`;
 * - no invented file sizes or hashes: Microsoft serves language/session-specific
 *   links behind a registration step, so size and hash are shown by the vendor.
 */
export type L10n = { en: string; zh: string };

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
};

export const checkedAt = '2026-10-29';

export const windowsClientDownloads: DownloadItem[] = [
  {
    id: 'win11-iso-x64',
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
    name: { en: 'Windows 11 Enterprise evaluation', zh: 'Windows 11 企业版评估' },
    format: { en: 'ISO · Enterprise and Enterprise LTSC', zh: 'ISO · 企业版与企业版 LTSC' },
    channel: { en: 'Evaluation build', zh: '评估版本' },
    license: { en: 'Time-limited evaluation, not for production', zh: '限时评估，不可用于生产' },
    url: 'https://www.microsoft.com/evalcenter/download-windows-11-enterprise',
    vendor: 'Microsoft',
    notes: {
      en: 'Includes both the current Enterprise branch and Enterprise LTSC, in many languages. Microsoft states the evaluation window before you register.',
      zh: '同时提供当前企业版分支和企业版 LTSC，多语言。评估期限在注册前的页面说明。',
    },
    checkedAt,
  },
  {
    id: 'win11-iot-ltsc-eval',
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
    name: { en: 'Windows 10 22H2 ISO (end of support)', zh: 'Windows 10 22H2 ISO（已停止支持）' },
    format: { en: 'ISO · x64', zh: 'ISO · x64' },
    channel: { en: '22H2, last release', zh: '22H2，最后一个版本' },
    license: { en: 'No free security updates after 2025-10-14', zh: '2025-10-14 后无免费安全更新' },
    url: 'https://www.microsoft.com/software-download/windows10',
    vendor: 'Microsoft',
    notes: {
      en: 'Still downloadable, but the page itself warns that Windows 10 no longer receives free updates or security fixes. Use it for legacy testing only.',
      zh: '仍可下载，但页面明确提示 Windows 10 不再获得免费更新或安全修复。仅用于遗留兼容测试。',
    },
    checkedAt,
  },
];

export const windowsServerDownloads: DownloadItem[] = [
  {
    id: 'server-2025-eval',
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
    name: { en: 'Windows Server 2022 evaluation', zh: 'Windows Server 2022 评估版' },
    format: { en: 'ISO · VHD (en-US)', zh: 'ISO · VHD（英文）' },
    channel: { en: 'LTSC, build 20348', zh: 'LTSC，build 20348' },
    license: { en: '180-day evaluation', zh: '180 天评估' },
    url: 'https://www.microsoft.com/evalcenter/download-windows-server-2022',
    vendor: 'Microsoft',
    notes: {
      en: 'Mainstream support ends 2026-10-13, extended to 2031-10-14. Still the safest choice for third-party software that has not certified 2025 yet.',
      zh: '主流支持 2026-10-13 结束，扩展支持到 2031-10-14。第三方软件尚未认证 2025 时仍是稳妥选择。',
    },
    checkedAt,
  },
  {
    id: 'server-2019-eval',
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
    name: { en: 'Windows Server Insider Preview', zh: 'Windows Server 预览体验版' },
    format: { en: 'ISO · pre-release', zh: 'ISO · 预发布' },
    channel: { en: 'Server vNext preview', zh: 'Server vNext 预览' },
    license: { en: 'Insider terms; not for production', zh: '预览条款；不可用于生产' },
    url: 'https://www.microsoft.com/en-us/software-download/windowsinsiderpreviewserver',
    vendor: 'Microsoft',
    notes: {
      en: 'Separate from the client Insider page. Treat as disposable: hypervisor features and drivers change between builds.',
      zh: '与客户端预览页分开。当一次性环境用：虚拟化特性和驱动在 build 之间会变。',
    },
    checkedAt,
  },
  {
    id: 'hyperv-server-2019',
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
    name: { en: 'Windows ADK + WinPE add-on', zh: 'Windows ADK + WinPE 附加组件' },
    format: { en: 'Installer kit', zh: '安装套件' },
    channel: { en: 'Versioned per Windows release', zh: '随 Windows 版本发布' },
    license: { en: 'Free; deploy Windows images', zh: '免费；用于部署 Windows 镜像' },
    url: 'https://learn.microsoft.com/en-us/windows-hardware/get-started/adk-install',
    vendor: 'Microsoft',
    notes: {
      en: 'Needed for WinPE, DISM scripting and MDT. The WinPE add-on is a separate download; match the ADK version to the Windows release you deploy.',
      zh: 'WinPE、DISM 脚本和 MDT 需要它。WinPE 附加组件单独下载；ADK 版本要与目标 Windows 版本匹配。',
    },
    checkedAt,
  },
  {
    id: 'mdt',
    name: { en: 'Microsoft Deployment Toolkit (MDT)', zh: 'Microsoft Deployment Toolkit（MDT）' },
    format: { en: 'Deployment toolkit', zh: '部署工具包' },
    channel: { en: 'Legacy; superseded by Autopilot/ConfigMgr', zh: '遗留；已被 Autopilot/ConfigMgr 取代' },
    license: { en: 'Free', zh: '免费' },
    url: 'https://learn.microsoft.com/en-us/mem/configmgr/mdt/',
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
    name: { en: 'Windows Admin Center', zh: 'Windows Admin Center' },
    format: { en: 'MSI installer', zh: 'MSI 安装包' },
    channel: { en: 'Current release', zh: '当前版本' },
    license: { en: 'Free with Windows Server', zh: '随 Windows Server 免费' },
    url: 'https://aka.ms/WACDownload',
    vendor: 'Microsoft',
    notes: {
      en: 'Browser-based management for servers, clusters and PCs without opening RDP. The short link resolves to the current MSI.',
      zh: '基于浏览器的服务器/群集/PC 管理，不必开放 RDP。短链解析到当前 MSI。',
    },
    checkedAt,
  },
  {
    id: 'rsat',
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
    name: { en: 'Visual C++ Redistributable', zh: 'Visual C++ 运行库' },
    format: { en: 'x64 / x86 installer', zh: 'x64 / x86 安装包' },
    channel: { en: 'Latest supported (2015–2022)', zh: '最新受支持（2015–2022）' },
    license: { en: 'Free redistributable', zh: '免费可再分发' },
    url: 'https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist',
    vendor: 'Microsoft',
    notes: {
      en: 'The usual fix for PHP/Node/native tools failing with 0xC0000135 (missing DLL). Install both x64 and x86 when in doubt.',
      zh: 'PHP/Node/原生工具报 0xC0000135（缺 DLL）时的常见修复。不确定时 x64 和 x86 都装。',
    },
    checkedAt,
  },
];

export const labDownloads: DownloadItem[] = [
  {
    id: 'pve-iso',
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
];

/** Verified lifecycle facts (rendered by the download pages). */
export const lifecycle = [
  {
    product: { en: 'Windows Server 2025', zh: 'Windows Server 2025' },
    start: '2024-10-31',
    mainstream: '2029-11-13',
    extended: '2034-11-14',
    status: { en: 'Current LTSC', zh: '当前 LTSC' },
  },
  {
    product: { en: 'Windows Server 2022', zh: 'Windows Server 2022' },
    start: '2021-08-17',
    mainstream: '2026-10-13',
    extended: '2031-10-14',
    status: { en: 'Mainstream ending', zh: '主流支持即将结束' },
  },
  {
    product: { en: 'Windows Server 2019', zh: 'Windows Server 2019' },
    start: '2018-11-12',
    mainstream: '2024-01-09',
    extended: '2029-01-09',
    status: { en: 'Extended only', zh: '仅扩展支持' },
  },
  {
    product: { en: 'Windows Server 2016', zh: 'Windows Server 2016' },
    start: '2016-10-14',
    mainstream: '2022-01-11',
    extended: '2027-01-12',
    status: { en: 'Extended only, near end', zh: '仅扩展支持，接近结束' },
  },
  {
    product: { en: 'Windows 10 (Home/Pro)', zh: 'Windows 10（家庭/专业版）' },
    start: '2015-07-28',
    mainstream: '2025-10-14',
    extended: null,
    status: { en: 'End of support', zh: '已停止支持' },
  },
  {
    product: { en: 'Windows 11 26H2 (Home/Pro)', zh: 'Windows 11 26H2（家庭/专业版）' },
    start: '2026-09-28',
    mainstream: '2028-10-09',
    extended: null,
    status: { en: 'Current', zh: '当前版本' },
  },
  {
    product: { en: 'Windows 11 26H2 (Enterprise/Edu)', zh: 'Windows 11 26H2（企业/教育版）' },
    start: '2026-09-28',
    mainstream: '2029-10-08',
    extended: null,
    status: { en: 'Current', zh: '当前版本' },
  },
] as const;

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
