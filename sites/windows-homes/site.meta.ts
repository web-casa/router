import type { SiteMeta } from '@fleet/docs-kit';
import fleet from '../../fleet.config.json';

const base = fleet.sites.find((site) => site.id === 'windows-homes');
if (!base) throw new Error('windows-homes missing from fleet.config.json');

const zh = (label: string) => ({ 'zh-CN': label });

/**
 * Three product areas, one site. The sidebar groups are filtered at render time
 * by `components/Sidebar.astro`; shared groups (no product links) stay visible.
 */
const meta = {
  ...base,
  // Fluent 2 tokens and the WinUI shell load after the older theme so they win where both set a value.
  customCss: [
    // Self-hosted Latin fallback: Segoe UI wins on Windows, SF on macOS, Geist elsewhere.
    '@fontsource-variable/geist',
    '@fontsource-variable/geist-mono',
    './src/styles/theme.css',
    './src/styles/fluent.css',
    './src/styles/shell.css',
    './src/styles/content.css',
    './src/styles/home.css',
  ],
  components: {
    Footer: './src/components/Footer.astro',
    Head: './src/components/Head.astro',
    Header: './src/components/Header.astro',
    MobileMenuToggle: './src/components/MobileMenuToggle.astro',
    PageSidebar: './src/components/PageSidebar.astro',
    PageTitle: './src/components/PageTitle.astro',
    Pagination: './src/components/Pagination.astro',
    Search: './src/components/Search.astro',
    Sidebar: './src/components/Sidebar.astro',
    ThemeSelect: './src/components/ThemeSelect.astro',
  },
  starlight: {
    favicon: '/favicon.svg',
    routeMiddleware: './src/routeData.ts',
    editLink: { baseUrl: 'https://github.com/web-casa/router/edit/main/sites/windows-homes/' },
    // VS Code's default pair suits a Windows site; the frame follows the Fluent card.
    expressiveCode: {
      themes: ['dark-plus', 'light-plus'],
      styleOverrides: {
        borderRadius: '6px',
        borderColor: ({ theme }: { theme: { type: string } }) =>
          theme.type === 'dark' ? '#3a3a3a' : '#e0e0e0',
        codeFontFamily: "'Cascadia Mono', 'Cascadia Code', Consolas, ui-monospace, 'SF Mono', Menlo, monospace",
        uiFontFamily: "'Segoe UI Variable Text', 'Segoe UI', system-ui, -apple-system, 'Noto Sans', sans-serif",
        codeFontSize: '13px',
        codeLineHeight: '1.6',
        uiFontSize: '12px',
        frames: { frameBoxShadowCssValue: 'none' },
      },
    },
  },
  sidebar: [
    {
      label: 'Downloads',
      translations: zh('下载'),
      items: [
        {
          label: 'Download hub',
          translations: zh('下载中心'),
          slug: 'downloads',
        },
        {
          label: 'Get an ISO',
          translations: zh('找 ISO'),
          slug: 'downloads/get',
        },
        {
          label: 'Windows 11 & 10 ISOs',
          translations: zh('Windows 11 与 10 ISO'),
          slug: 'downloads/windows',
        },
        {
          label: 'Windows Server evaluations',
          translations: zh('Windows Server 评估版'),
          slug: 'downloads/server',
        },
        {
          label: 'Admin & developer tools',
          translations: zh('管理与开发工具'),
          slug: 'downloads/tools',
        },
        {
          label: 'Lab & media utilities',
          translations: zh('实验室与介质工具'),
          slug: 'downloads/lab',
        },
      ],
    },
    {
      label: 'Windows',
      translations: zh('Windows 桌面'),
      items: [
        {
          label: 'Start here',
          translations: zh('从这里开始'),
          items: [
            { label: 'Windows overview', translations: zh('概览'), slug: 'windows' },
            {
              label: 'Which version?',
              translations: zh('版本怎么选'),
              slug: 'windows/start/versions',
            },
            {
              label: '26H2: what changed',
              translations: zh('26H2 改了什么'),
              slug: 'windows/start/whats-new-26h2',
            },
            {
              label: '25H2 vs 26H2',
              translations: zh('25H2 还是 26H2'),
              slug: 'windows/start/25h2-vs-26h2',
            },
            {
              label: 'LTSC 2024',
              translations: zh('LTSC 2024'),
              slug: 'windows/start/ltsc',
            },
            {
              label: 'Windows 10 after the end',
              translations: zh('Win10 停更之后'),
              slug: 'windows/start/win10-eol-esu',
            },
            {
              label: 'Home vs Pro',
              translations: zh('家庭版与专业版'),
              slug: 'windows/start/home-vs-pro',
            },
            {
              label: 'Buying a Windows PC',
              translations: zh('买 Windows 电脑'),
              slug: 'windows/start/buying-guide',
            },
            {
              label: 'First 10 minutes',
              translations: zh('新机开荒 10 分钟'),
              slug: 'windows/start/first-hour',
            },
            {
              label: 'Moving to a new PC',
              translations: zh('换新电脑迁移'),
              slug: 'windows/start/migration',
            },
          ],
        },
        {
          label: 'Install & upgrade',
          translations: zh('安装与升级'),
          items: [
            {
              label: 'Install preflight',
              translations: zh('装前检查'),
              slug: 'windows/install/preflight',
            },
            {
              label: 'Official ISO & SHA-256',
              translations: zh('官方 ISO 与 SHA-256'),
              slug: 'windows/install/iso',
            },
            {
              label: 'Boot media',
              translations: zh('启动盘'),
              slug: 'windows/install/boot-media',
            },
            {
              label: 'Clean install 26H2',
              translations: zh('26H2 干净安装'),
              slug: 'windows/install/clean',
            },
            {
              label: 'Partitions',
              translations: zh('分区布局'),
              slug: 'windows/install/partitions',
            },
            {
              label: 'Driver order',
              translations: zh('驱动顺序'),
              slug: 'windows/install/drivers',
            },
            {
              label: 'Windows + Linux dual boot',
              translations: zh('Windows + Linux 双系统'),
              slug: 'windows/install/dual-boot',
            },
          ],
        },
        {
          label: 'Security & backup',
          translations: zh('安全与备份'),
          items: [
            {
              label: 'BitLocker',
              translations: zh('BitLocker'),
              slug: 'windows/security/bitlocker',
            },
            {
              label: 'Backup',
              translations: zh('备份'),
              slug: 'windows/security/backup',
            },
            {
              label: 'Privacy',
              translations: zh('隐私'),
              slug: 'windows/security/privacy',
            },
            {
              label: 'Defender & SmartScreen',
              translations: zh('Defender 与 SmartScreen'),
              slug: 'windows/security/defender',
            },
            {
              label: 'Rollback & recovery',
              translations: zh('回滚与恢复'),
              slug: 'windows/security/rollback',
            },
            {
              label: 'Activation',
              translations: zh('激活'),
              slug: 'windows/security/activation',
            },
          ],
        },
        {
          label: 'Develop',
          translations: zh('开发'),
          items: [
            {
              label: 'WSL2 + Dev Drive',
              translations: zh('WSL2 + Dev Drive'),
              slug: 'windows/dev/wsl2',
            },
            {
              label: 'WSL2 networking',
              translations: zh('WSL2 网络'),
              slug: 'windows/dev/wsl-networking',
            },
            {
              label: 'Terminal + PowerShell 7',
              translations: zh('Terminal + PowerShell 7'),
              slug: 'windows/dev/terminal',
            },
            {
              label: 'winget',
              translations: zh('winget'),
              slug: 'windows/dev/winget',
            },
          ],
        },
        {
          label: 'Virtualization',
          translations: zh('虚拟化'),
          items: [
            {
              label: 'Hyper-V coexistence',
              translations: zh('Hyper-V 共存'),
              slug: 'windows/dev/hyperv-coexistence',
            },
            {
              label: 'Windows on PVE',
              translations: zh('PVE 上的 Windows'),
              slug: 'windows/dev/pve-windows-vm',
            },
            {
              label: 'GPU passthrough',
              translations: zh('GPU 直通'),
              slug: 'windows/dev/gpu-passthrough',
            },
          ],
        },
        {
          label: 'Gaming & performance',
          translations: zh('游戏与性能'),
          items: [
            {
              label: 'Gaming measurement',
              translations: zh('游戏测量'),
              slug: 'windows/gaming/measure',
            },
            {
              label: 'NVIDIA clean install',
              translations: zh('NVIDIA 干净安装'),
              slug: 'windows/gaming/nvidia-clean-install',
            },
            {
              label: 'NVIDIA settings',
              translations: zh('NVIDIA 设置'),
              slug: 'windows/gaming/nvidia-settings',
            },
            {
              label: 'AMD Adrenalin',
              translations: zh('AMD Adrenalin'),
              slug: 'windows/gaming/amd',
            },
            {
              label: 'Intel Arc',
              translations: zh('Intel Arc'),
              slug: 'windows/gaming/intel-arc',
            },
            {
              label: 'VRR / G-SYNC',
              translations: zh('VRR / G-SYNC'),
              slug: 'windows/gaming/vrr',
            },
            {
              label: 'HDR',
              translations: zh('HDR'),
              slug: 'windows/gaming/hdr',
            },
            {
              label: 'Game Mode & Game Bar',
              translations: zh('游戏模式与 Game Bar'),
              slug: 'windows/gaming/game-mode',
            },
            {
              label: 'Laptop power & thermals',
              translations: zh('游戏本功耗与散热'),
              slug: 'windows/gaming/laptop-thermals',
            },
            {
              label: 'Memory integrity / VBS',
              translations: zh('内存完整性 / VBS'),
              slug: 'windows/gaming/memory-integrity',
            },
          ],
        },
        {
          label: 'Troubleshoot',
          translations: zh('故障修复'),
          items: [
            {
              label: 'DLL & 0xc000007b',
              translations: zh('DLL 与 0xc000007b'),
              slug: 'windows/fixes/dll-runtime',
            },
            {
              label: 'Windows Update stuck',
              translations: zh('Windows Update 卡住'),
              slug: 'windows/fixes/update-stuck',
            },
            {
              label: 'Boot loop & WinRE',
              translations: zh('启动循环与 WinRE'),
              slug: 'windows/fixes/boot-loop',
            },
            {
              label: 'DISM & SFC',
              translations: zh('DISM 与 SFC'),
              slug: 'windows/fixes/dism-sfc',
            },
            {
              label: 'DNS & proxy',
              translations: zh('DNS 与代理'),
              slug: 'windows/fixes/dns',
            },
            {
              label: 'Wi-Fi & Bluetooth',
              translations: zh('Wi-Fi 与蓝牙'),
              slug: 'windows/fixes/wifi-bluetooth',
            },
            {
              label: 'Explorer & shell extensions',
              translations: zh('资源管理器与 shell 扩展'),
              slug: 'windows/fixes/explorer',
            },
          ],
        },
        {
          label: 'Platform',
          translations: zh('平台'),
          items: [
            {
              label: 'Windows on Arm',
              translations: zh('Windows on Arm'),
              slug: 'windows/platform/arm64',
            },
            {
              label: 'Arm64 compatibility',
              translations: zh('Arm64 兼容性'),
              slug: 'windows/platform/arm64-compatibility',
            },
          ],
        },
        {
          label: 'Files & Explorer',
          translations: zh('文件与资源管理器'),
          items: [
            { label: 'File Explorer', translations: zh('资源管理器'), slug: 'windows/files/explorer' },
            {
              label: 'Storage Sense and cleanup',
              translations: zh('存储感知与清理'),
              slug: 'windows/files/storage-sense',
            },
            {
              label: 'OneDrive On-Demand',
              translations: zh('OneDrive 按需文件'),
              slug: 'windows/files/onedrive-files-on-demand',
            },
            {
              label: 'Symlinks and long paths',
              translations: zh('符号链接与长路径'),
              slug: 'windows/files/symlinks-long-paths',
            },
          ],
        },
        {
          label: 'Performance',
          translations: zh('性能与启动'),
          items: [
            { label: 'Boot time', translations: zh('开机时间'), slug: 'windows/perf/boot-time' },
            {
              label: 'Task Manager numbers',
              translations: zh('任务管理器数字'),
              slug: 'windows/perf/task-manager-numbers',
            },
            {
              label: 'Scheduled tasks',
              translations: zh('计划任务'),
              slug: 'windows/perf/scheduled-tasks',
            },
            { label: 'Services', translations: zh('服务'), slug: 'windows/perf/services' },
            {
              label: 'Sleep and Fast Startup',
              translations: zh('睡眠与快速启动'),
              slug: 'windows/perf/sleep-hibernate-faststartup',
            },
          ],
        },
        {
          label: 'Updates',
          translations: zh('更新与版本'),
          items: [
            {
              label: 'In-place upgrade repair',
              translations: zh('就地升级修复'),
              slug: 'windows/update/inplace-upgrade',
            },
            { label: 'Insider Programme', translations: zh('预览体验计划'), slug: 'windows/update/insider' },
          ],
        },
        {
          label: 'Accounts & sign-in',
          translations: zh('账户与登录'),
          items: [
            {
              label: 'Local account vs Microsoft account',
              translations: zh('本地账户与微软账户'),
              slug: 'windows/account/local-vs-msa',
            },
            { label: 'Hello, PIN and password', translations: zh('Hello/PIN/密码'), slug: 'windows/account/hello-pin' },
            {
              label: 'A corrupt profile',
              translations: zh('配置文件损坏'),
              slug: 'windows/account/profile-corruption',
            },
            { label: 'Family safety', translations: zh('家庭安全'), slug: 'windows/account/family-safety' },
          ],
        },
        {
          label: 'Hardening',
          translations: zh('安全加固'),
          items: [
            {
              label: 'Core isolation and HVCI',
              translations: zh('核心隔离与 HVCI'),
              slug: 'windows/hardening/core-isolation',
            },
            { label: 'SmartScreen', translations: zh('SmartScreen'), slug: 'windows/hardening/smartscreen' },
            {
              label: 'Controlled folder access',
              translations: zh('受控文件夹访问'),
              slug: 'windows/hardening/controlled-folder-access',
            },
            {
              label: 'BitLocker recovery drill',
              translations: zh('BitLocker 恢复演练'),
              slug: 'windows/hardening/bitlocker-recovery-drill',
            },
          ],
        },
        {
          label: 'Peripherals',
          translations: zh('外设与输入'),
          items: [
            {
              label: 'Touchpads and pens',
              translations: zh('触摸板与触控笔'),
              slug: 'windows/peripherals/touchpad-pen',
            },
            { label: 'Printing and scanning', translations: zh('打印与扫描'), slug: 'windows/peripherals/printing' },
            {
              label: 'Bluetooth audio',
              translations: zh('蓝牙音频'),
              slug: 'windows/peripherals/bluetooth-audio',
            },
            { label: 'USB devices', translations: zh('USB 设备'), slug: 'windows/peripherals/usb-device' },
          ],
        },
        {
          label: 'Audio, video & display',
          translations: zh('音视频与显示'),
          items: [
            {
              label: 'Colour management',
              translations: zh('色彩管理'),
              slug: 'windows/media/colour-management',
            },
            { label: 'Fonts and CJK', translations: zh('字体与 CJK'), slug: 'windows/media/fonts-cjk' },
            { label: 'Screen recording', translations: zh('录屏'), slug: 'windows/media/capture' },
            { label: 'Video codecs', translations: zh('视频编解码'), slug: 'windows/media/codecs' },
          ],
        },
        {
          label: 'Remote & sharing',
          translations: zh('远程与共享'),
          items: [
            { label: 'Remote Desktop host', translations: zh('远程桌面主机'), slug: 'windows/remote/rdp-host' },
            { label: 'Quick Assist', translations: zh('快速助手'), slug: 'windows/remote/quick-assist' },
            { label: 'LAN shares and SMB', translations: zh('SMB 共享'), slug: 'windows/remote/smb-shares' },
            { label: 'Phone Link', translations: zh('手机互联'), slug: 'windows/remote/phone-link' },
          ],
        },
        {
          label: 'Tools & tweaks',
          translations: zh('工具与定制'),
          items: [
            { label: 'Screenshots', translations: zh('截图'), slug: 'windows/customise/screenshot' },
            { label: 'PowerToys', translations: zh('PowerToys'), slug: 'windows/customise/powertoys' },
            { label: 'Windows Sandbox', translations: zh('Windows 沙盒'), slug: 'windows/customise/sandbox' },
            { label: 'Time sync', translations: zh('时间同步'), slug: 'windows/customise/time-sync' },
          ],
        },
      ],
    },
    {
      label: 'Windows Server',
      translations: zh('Windows Server'),
      items: [
        {
          label: 'Start here',
          translations: zh('从这里开始'),
          items: [
            { label: 'Server overview', translations: zh('概览'), slug: 'server' },
            {
              label: 'Editions & licensing',
              translations: zh('版本与许可'),
              slug: 'server/start/editions-licensing',
            },
            {
              label: 'Evaluation install on PVE',
              translations: zh('PVE 安装评估版'),
              slug: 'server/start/eval-install',
            },
            {
              label: 'Server Core vs Desktop',
              translations: zh('Server Core vs 桌面体验'),
              slug: 'server/start/core-vs-desktop',
            },
          ],
        },
        {
          label: 'Server 2028 Preview',
          translations: zh('Server 2028 预览版'),
          items: [
            {
              label: 'What changed from 2025',
              translations: zh('相对 2025 变了什么'),
              slug: 'server/2028/whats-new',
            },
            {
              label: 'PVE install & snapshots',
              translations: zh('PVE 安装与快照'),
              slug: 'server/2028/pve-install',
            },
            {
              label: 'Hardened Server Core',
              translations: zh('默认加固 Server Core'),
              slug: 'server/2028/hardened-server-core',
            },
            {
              label: 'ReFS Boot & Native NVMe',
              translations: zh('ReFS 启动与原生 NVMe'),
              slug: 'server/2028/refs-boot-nvme',
            },
            {
              label: 'Native NVMe-oF/TCP initiator',
              translations: zh('原生 NVMe-oF/TCP 发起程序'),
              slug: 'server/2028/nvme-of-tcp',
            },
            {
              label: 'ReFS Dedup & Integrity',
              translations: zh('ReFS 去重、压缩与完整性流'),
              slug: 'server/2028/refs-dedup-compression',
            },
            {
              label: 'PowerShell 7.6 & SMB Policy',
              translations: zh('PowerShell 7.6 与 SMB 策略'),
              slug: 'server/2028/powershell7-smb-policy',
            },
            {
              label: 'SMB Encryption & QUIC',
              translations: zh('SMB 强制加密与 QUIC'),
              slug: 'server/2028/smb-encryption-quic',
            },
            {
              label: 'Remote Ops, OpenSSH & Sysmon',
              translations: zh('远程运维：OpenSSH 与内置 Sysmon'),
              slug: 'server/2028/remote-ops-openssh-wac',
            },
            {
              label: 'Deprecations & upgrade prep',
              translations: zh('废弃组件与迁移准备'),
              slug: 'server/2028/deprecations-upgrade',
            },
            {
              label: 'Upgrade from Server 2025',
              translations: zh('从 Server 2025 就地升级'),
              slug: 'server/2028/upgrade-from-2025',
            },
            {
              label: 'Quick Machine Recovery',
              translations: zh('快速计算机恢复 (QMR)'),
              slug: 'server/2028/quick-machine-recovery',
            },
            {
              label: 'AD DS, Schema 93 & dMSA',
              translations: zh('AD DS、Schema 93 与 dMSA'),
              slug: 'server/2028/ad-ds-kerberos-dmsa',
            },
            {
              label: 'Entra ID, Intune & Arc',
              translations: zh('Entra ID、Intune 与 Arc'),
              slug: 'server/2028/entra-intune',
            },
            {
              label: 'IIS Post-Quantum TLS & HTTP/3',
              translations: zh('IIS 后量子 TLS 与 HTTP/3'),
              slug: 'server/2028/iis-pqc-tls-http3',
            },
            {
              label: 'Nested Hyper-V & Trusted Launch',
              translations: zh('嵌套 Hyper-V 与安全启动'),
              slug: 'server/2028/hyperv-trusted-launch',
            },
            {
              label: 'Local AI Inference Audit',
              translations: zh('本地 AI 推理现状与边界'),
              slug: 'server/2028/local-ai-inference',
            },
          ],
        },
        {
          label: 'Web hosting',
          translations: zh('Web 托管'),
          items: [
            {
              label: 'IIS install',
              translations: zh('IIS 安装'),
              slug: 'server/web/iis-install',
            },
            {
              label: 'Sites & applications',
              translations: zh('站点与应用'),
              slug: 'server/web/iis-sites',
            },
            {
              label: 'App pools & permissions',
              translations: zh('应用池与权限'),
              slug: 'server/web/iis-app-pools',
            },
            {
              label: 'Bindings, host headers & SNI',
              translations: zh('绑定、主机头与 SNI'),
              slug: 'server/web/iis-bindings',
            },
            {
              label: 'URL Rewrite',
              translations: zh('URL Rewrite'),
              slug: 'server/web/iis-url-rewrite',
            },
            {
              label: 'ARR reverse proxy',
              translations: zh('ARR 反向代理'),
              slug: 'server/web/iis-arr',
            },
            {
              label: 'PHP FastCGI',
              translations: zh('PHP FastCGI'),
              slug: 'server/web/iis-php',
            },
            {
              label: 'Node/Python hosting',
              translations: zh('Node/Python 托管'),
              slug: 'server/web/iis-node-python',
            },
            {
              label: 'Logs & failed tracing',
              translations: zh('日志与失败跟踪'),
              slug: 'server/web/iis-logs',
            },
            {
              label: 'Request limits & timeouts',
              translations: zh('请求限制与超时'),
              slug: 'server/web/iis-request-limits',
            },
            {
              label: 'Config backup & migration',
              translations: zh('配置备份与迁移'),
              slug: 'server/web/iis-config',
            },
          ],
        },
        {
          label: 'Nginx & edge',
          translations: zh('Nginx 与边缘'),
          items: [
            {
              label: 'Nginx on Windows',
              translations: zh('Windows Nginx'),
              slug: 'server/web/nginx-install',
            },
            {
              label: 'Server blocks & proxy',
              translations: zh('Server block 与反代'),
              slug: 'server/web/nginx-sites',
            },
            {
              label: 'Nginx + PHP FastCGI',
              translations: zh('Nginx + PHP FastCGI'),
              slug: 'server/web/nginx-php',
            },
            {
              label: 'TLS & HTTP/2',
              translations: zh('TLS 与 HTTP/2'),
              slug: 'server/web/nginx-tls',
            },
            {
              label: 'Apache 2.4 legacy',
              translations: zh('Apache 2.4 遗留'),
              slug: 'server/web/apache-legacy',
            },
            {
              label: 'Caddy automatic TLS',
              translations: zh('Caddy 自动 TLS'),
              slug: 'server/web/caddy',
            },
            {
              label: 'HTTP/3',
              translations: zh('HTTP/3'),
              slug: 'server/web/http3',
            },
          ],
        },
        {
          label: 'Runtimes',
          translations: zh('运行时'),
          items: [
            {
              label: 'Multiple PHP versions',
              translations: zh('PHP 多版本'),
              slug: 'server/runtimes/php-multi-version',
            },
            {
              label: 'Multiple Java versions',
              translations: zh('Java 多版本'),
              slug: 'server/runtimes/java-multi-version',
            },
            {
              label: 'Multiple Node.js versions',
              translations: zh('Node.js 多版本'),
              slug: 'server/runtimes/node-multi-version',
            },
            {
              label: 'Multiple Python versions',
              translations: zh('Python 多版本'),
              slug: 'server/runtimes/python-multi-version',
            },
            {
              label: 'PHP extensions & OPcache',
              translations: zh('PHP 扩展与 OPcache'),
              slug: 'server/runtimes/php-config',
            },
            {
              label: 'Tomcat instances',
              translations: zh('Tomcat 多实例'),
              slug: 'server/runtimes/tomcat-instances',
            },
            {
              label: 'Node as a service',
              translations: zh('Node 服务化'),
              slug: 'server/runtimes/node-service',
            },
            {
              label: 'Python WSGI',
              translations: zh('Python WSGI'),
              slug: 'server/runtimes/python-wsgi',
            },
            {
              label: 'Java behind a proxy',
              translations: zh('Java 反代'),
              slug: 'server/runtimes/java-proxy',
            },
            {
              label: 'Node behind a proxy',
              translations: zh('Node 反代'),
              slug: 'server/runtimes/node-proxy',
            },
            {
              label: 'ASP.NET Core on IIS',
              translations: zh('ASP.NET Core on IIS'),
              slug: 'server/runtimes/aspnet-core',
            },
            {
              label: 'Go single binary',
              translations: zh('Go 单二进制'),
              slug: 'server/runtimes/go-service',
            },
            {
              label: 'Multi-runtime model',
              translations: zh('多运行时共存'),
              slug: 'server/runtimes/multi-runtime',
            },
            {
              label: 'Runtime EOL',
              translations: zh('运行时 EOL'),
              slug: 'server/runtimes/eol',
            },
          ],
        },
        {
          label: 'TLS & traffic',
          translations: zh('TLS 与流量'),
          items: [
            {
              label: 'DNS & hostnames',
              translations: zh('DNS 与主机名'),
              slug: 'server/tls/dns',
            },
            {
              label: 'Certificates & win-acme',
              translations: zh('证书与 win-acme'),
              slug: 'server/tls/certificates',
            },
            {
              label: 'TLS hardening (Schannel)',
              translations: zh('TLS 加固（Schannel）'),
              slug: 'server/tls/schannel',
            },
            {
              label: 'HTTP/2, compression & cache',
              translations: zh('HTTP/2、压缩与缓存'),
              slug: 'server/tls/http2',
            },
            {
              label: 'Proxy headers & path base',
              translations: zh('反代头与路径前缀'),
              slug: 'server/tls/proxy-headers',
            },
            {
              label: 'Large files & timeouts',
              translations: zh('大文件与超时'),
              slug: 'server/tls/large-files',
            },
          ],
        },
        {
          label: 'Security',
          translations: zh('安全'),
          items: [
            {
              label: 'Security baseline',
              translations: zh('安全基线'),
              slug: 'server/security/baseline',
            },
            {
              label: 'Security headers',
              translations: zh('安全响应头'),
              slug: 'server/security/headers',
            },
            {
              label: 'WAF',
              translations: zh('WAF'),
              slug: 'server/security/waf',
            },
            {
              label: 'Authentication',
              translations: zh('认证'),
              slug: 'server/security/auth',
            },
            {
              label: 'Least privilege',
              translations: zh('最小权限'),
              slug: 'server/security/least-privilege',
            },
            {
              label: 'Upload security',
              translations: zh('上传安全'),
              slug: 'server/security/upload',
            },
            {
              label: 'Logging & SIEM',
              translations: zh('日志与 SIEM'),
              slug: 'server/security/logging',
            },
            {
              label: 'Patching & supply chain',
              translations: zh('补丁与供应链'),
              slug: 'server/security/patching',
            },
            {
              label: 'Backup & IR',
              translations: zh('备份与事件响应'),
              slug: 'server/security/backup-ir',
            },
          ],
        },
        {
          label: 'Operations',
          translations: zh('运维'),
          items: [
            {
              label: 'Performance counters',
              translations: zh('性能计数器'),
              slug: 'server/ops/perfmon',
            },
            {
              label: 'Health checks',
              translations: zh('健康检查'),
              slug: 'server/ops/health',
            },
            {
              label: 'Reverse proxy HA',
              translations: zh('反代高可用'),
              slug: 'server/ops/ha',
            },
            {
              label: 'Deploy, DSC & containers',
              translations: zh('部署、DSC 与容器'),
              slug: 'server/ops/deploy',
            },
          ],
        },
        {
          label: 'Roles',
          translations: zh('角色'),
          items: [
            {
              label: 'First AD DS domain',
              translations: zh('首个 AD DS 域'),
              slug: 'server/roles/ad-ds',
            },
            {
              label: 'DNS & DHCP',
              translations: zh('DNS 与 DHCP'),
              slug: 'server/roles/dns-dhcp',
            },
            {
              label: 'SMB share & permissions',
              translations: zh('SMB 共享与权限'),
              slug: 'server/roles/smb',
            },
            {
              label: 'Hyper-V role',
              translations: zh('Hyper-V 角色'),
              slug: 'server/roles/hyper-v',
            },
            {
              label: 'Backup & restore',
              translations: zh('备份与恢复'),
              slug: 'server/roles/backup',
            },
            {
              label: 'Quotas & shadow copies',
              translations: zh('配额与卷影副本'),
              slug: 'server/roles/file-server-quotas',
            },
            {
              label: 'Windows Admin Center',
              translations: zh('Windows Admin Center'),
              slug: 'server/roles/admin-center',
            },
          ],
        },
      ],
    },
    {
      label: 'Hardware',
      translations: zh('硬件专区'),
      items: [
        {
          label: 'Start here',
          translations: zh('从这里开始'),
          items: [
            { label: 'Hardware overview', translations: zh('总览'), slug: 'hardware' },
            {
              label: 'Vendor matrix',
              translations: zh('厂商矩阵'),
              slug: 'hardware/overview',
            },
          ],
        },
        {
          label: 'Buying',
          translations: zh('买前选型'),
          items: [
            {
              label: 'Budget tiers',
              translations: zh('预算档位'),
              slug: 'hardware/buy/budget-tiers',
            },
            {
              label: 'Prebuilt vs DIY vs mini PC',
              translations: zh('整机 / 自装 / 迷你主机'),
              slug: 'hardware/buy/prebuilt-vs-diy',
            },
            {
              label: 'Used PC checklist',
              translations: zh('二手验机清单'),
              slug: 'hardware/buy/used-checklist',
            },
            {
              label: 'Judging a discount',
              translations: zh('判断真降价'),
              slug: 'hardware/buy/pricing-channels',
            },
            {
              label: 'Requirements by OS version',
              translations: zh('各版本硬件要求'),
              slug: 'hardware/buy/os-hardware-matrix',
            },
          ],
        },
        {
          label: 'CPU & platform',
          translations: zh('CPU 与平台'),
          items: [
            {
              label: 'Hybrid cores & scheduler',
              translations: zh('大小核与调度器'),
              slug: 'hardware/cpu/hybrid-cores',
            },
            {
              label: 'CPU support & microcode',
              translations: zh('CPU 支持与微码'),
              slug: 'hardware/cpu/support-microcode',
            },
            {
              label: 'Cores or clock',
              translations: zh('核心还是频率'),
              slug: 'hardware/cpu/cores-vs-clock',
            },
            {
              label: 'Virtualisation flags',
              translations: zh('虚拟化开关检查'),
              slug: 'hardware/cpu/virtualization-flags',
            },
            {
              label: 'Chipset and PCIe lanes',
              translations: zh('芯片组与 PCIe 通道'),
              slug: 'hardware/cpu/chipset-lanes',
            },
          ],
        },
        {
          label: 'Memory',
          translations: zh('内存'),
          items: [
            { label: 'Sizing: 16, 32 or 64GB', translations: zh('容量：16/32/64GB'), slug: 'hardware/ram' },
            {
              label: 'XMP and EXPO stability',
              translations: zh('XMP 与 EXPO 稳定性'),
              slug: 'hardware/ram/xmp-expo',
            },
            {
              label: 'ECC and WHEA',
              translations: zh('ECC 与 WHEA'),
              slug: 'hardware/ram/ecc-whea',
            },
            {
              label: 'Compression and page file',
              translations: zh('压缩与页面文件'),
              slug: 'hardware/ram/compression-pagefile',
            },
            {
              label: 'Channels and shared memory',
              translations: zh('通道与共享显存'),
              slug: 'hardware/ram/channels-uma',
            },
            {
              label: 'Memory fault finding',
              translations: zh('内存故障排查'),
              slug: 'hardware/ram/diagnostics',
            },
          ],
        },
        {
          label: 'Storage',
          translations: zh('存储'),
          items: [
            { label: 'SSD: DRAM, HMB, QLC', translations: zh('SSD：DRAM/HMB/QLC'), slug: 'hardware/ssd' },
            {
              label: 'NVMe generations',
              translations: zh('NVMe 代际'),
              slug: 'hardware/storage/nvme-generations',
            },
            {
              label: 'HDD: CMR vs SMR',
              translations: zh('机械盘：CMR 与 SMR'),
              slug: 'hardware/storage/hdd-cmr-smr',
            },
            {
              label: 'Storage Spaces',
              translations: zh('存储池'),
              slug: 'hardware/storage/storage-spaces',
            },
            {
              label: 'BitLocker and hardware encryption',
              translations: zh('BitLocker 与硬件加密'),
              slug: 'hardware/storage/bitlocker-hardware-encryption',
            },
            {
              label: 'Drive health and SMART',
              translations: zh('硬盘健康与 SMART'),
              slug: 'hardware/storage/health-smart',
            },
          ],
        },
        {
          label: 'Graphics',
          translations: zh('显卡与驱动'),
          items: [
            { label: 'NVIDIA', translations: zh('NVIDIA'), slug: 'hardware/nvidia' },
            {
              label: 'AMD Radeon',
              translations: zh('AMD Radeon'),
              slug: 'hardware/gpu/amd-drivers',
            },
            {
              label: 'Intel Arc & iGPU',
              translations: zh('Intel Arc 与核显'),
              slug: 'hardware/gpu/intel-drivers',
            },
            {
              label: 'WDDM, HAGS, MPO',
              translations: zh('WDDM/HAGS/MPO'),
              slug: 'hardware/gpu/wddm-hags-mpo',
            },
            {
              label: 'Driver rollback',
              translations: zh('驱动回滚'),
              slug: 'hardware/gpu/driver-rollback',
            },
            {
              label: 'GPU in a VM',
              translations: zh('虚拟机显卡'),
              slug: 'hardware/gpu/passthrough',
            },
          ],
        },
        {
          label: 'Display & peripherals',
          translations: zh('显示与外设'),
          items: [
            {
              label: 'Display faults',
              translations: zh('显示故障'),
              slug: 'hardware/display/display-faults',
            },
            {
              label: 'HDR chain',
              translations: zh('HDR 链路'),
              slug: 'hardware/display/hdr-chain',
            },
            {
              label: 'High DPI and scaling',
              translations: zh('高 DPI 与缩放'),
              slug: 'hardware/display/dpi-scaling',
            },
            {
              label: 'Monitor choice and VRR',
              translations: zh('显示器与 VRR'),
              slug: 'hardware/display/monitor-choice',
            },
            {
              label: 'Input polling rates',
              translations: zh('输入轮询率'),
              slug: 'hardware/display/input-polling',
            },
            {
              label: 'USB4 and docks',
              translations: zh('USB4 与扩展坞'),
              slug: 'hardware/display/usb4-dock',
            },
          ],
        },
        {
          label: 'Laptops & power',
          translations: zh('笔记本与供电'),
          items: [
            {
              label: 'Modern Standby',
              translations: zh('Modern Standby'),
              slug: 'hardware/laptop/modern-standby',
            },
            {
              label: 'Battery report',
              translations: zh('电池报告'),
              slug: 'hardware/laptop/battery-report',
            },
            {
              label: 'Thermal or power limit',
              translations: zh('温度墙与功耗墙'),
              slug: 'hardware/laptop/throttling',
            },
            {
              label: 'eGPU and multi-monitor',
              translations: zh('外接显卡与多屏'),
              slug: 'hardware/laptop/egpu-multidisplay',
            },
            {
              label: 'Power plans',
              translations: zh('电源计划'),
              slug: 'hardware/laptop/power-plans',
            },
          ],
        },
        {
          label: 'Build & firmware',
          translations: zh('整机与固件'),
          items: [
            {
              label: 'PSU sizing',
              translations: zh('电源选型'),
              slug: 'hardware/build/psu',
            },
            {
              label: 'First boot checklist',
              translations: zh('首次开机清单'),
              slug: 'hardware/build/first-boot',
            },
            {
              label: 'UEFI settings',
              translations: zh('UEFI 设置'),
              slug: 'hardware/build/uefi-settings',
            },
            {
              label: 'Case airflow',
              translations: zh('机箱风道'),
              slug: 'hardware/build/airflow',
            },
            {
              label: 'Firmware updates',
              translations: zh('固件更新'),
              slug: 'hardware/build/firmware-updates',
            },
            {
              label: 'Firmware by vendor',
              translations: zh('厂商固件更新'),
              slug: 'hardware/build/firmware-vendors',
            },
            {
              label: 'Mini-ITX builds',
              translations: zh('Mini-ITX 装机'),
              slug: 'hardware/build/mini-itx',
            },
          ],
        },
        {
          label: 'Homelab & servers',
          translations: zh('homelab 与服务端'),
          items: [
            {
              label: 'Mini PC as PVE host',
              translations: zh('迷你主机当 PVE 宿主'),
              slug: 'hardware/homelab/mini-pc-host',
            },
            {
              label: 'Host memory cost',
              translations: zh('宿主内存成本'),
              slug: 'hardware/homelab/host-memory',
            },
            {
              label: 'Used servers',
              translations: zh('二手服务器'),
              slug: 'hardware/homelab/used-server',
            },
            {
              label: 'Server hardware',
              translations: zh('服务器硬件'),
              slug: 'hardware/homelab/server-hardware',
            },
            {
              label: 'Network hardware',
              translations: zh('网络硬件'),
              slug: 'hardware/homelab/network-hardware',
            },
          ],
        },
        {
          label: 'Diagnostics',
          translations: zh('诊断'),
          items: [
            {
              label: 'WHEA evidence chain',
              translations: zh('WHEA 证据链'),
              slug: 'hardware/diag/whea-bugcheck',
            },
            {
              label: 'BSOD: 0x124 and friends',
              translations: zh('蓝屏 0x124 等'),
              slug: 'hardware/diag/bsod-hardware',
            },
            {
              label: 'Repair or replace',
              translations: zh('修还是换'),
              slug: 'hardware/diag/lifecycle-replace',
            },
            {
              label: 'Retire and wipe',
              translations: zh('退役与擦除'),
              slug: 'hardware/diag/retire-wipe',
            },
            {
              label: 'Measurement discipline',
              translations: zh('测量纪律'),
              slug: 'hardware/diag/measurement-method',
            },
          ],
        },
        {
          label: 'Vendors',
          translations: zh('厂商'),
          items: [
            {
              label: 'Hygon & Moore Threads',
              translations: zh('海光与摩尔线程'),
              slug: 'hardware/hygon-moore-threads',
            },
          ],
        },
      ],
    },
    {
      label: 'Lab',
      translations: zh('实验室'),
      items: [
        {
          label: 'Lab overview',
          translations: zh('实验室概览'),
          slug: 'lab',
        },
        {
          label: 'Test method',
          translations: zh('测试方法'),
          slug: 'lab/method',
        },
      ],
    },
  ],
} as SiteMeta;

export default meta;
