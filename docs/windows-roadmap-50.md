# Windows 桌面专区：50 个方向

进度：**用户选定 34 篇，已全部完成**（2026-10-29），分 3 个 Phase 交付。

- **Phase 1（11 篇）**：1 资源管理器、3 OneDrive 按需文件、4 存储感知、5 符号链接与长路径、6 开机时间、7 任务管理器数字、8 计划任务、9 服务、10 睡眠/休眠/快速启动、14 就地升级、15 预览体验计划
- **Phase 2（12 篇）**：16 本地 vs 微软账户、17 Hello/PIN、18 配置文件损坏、19 家庭安全、21 核心隔离、22 SmartScreen、23 受控文件夹访问、24 BitLocker 恢复演练、27 触摸板与笔、28 打印与扫描、29 蓝牙音频、30 USB 设备
- **Phase 3（11 篇）**：32 色彩管理、33 字体与 CJK、34 录屏、35 视频编解码、36 RDP 主机、37 快速助手、38 SMB 共享、39 手机互联、46 PowerToys、49 Windows 沙盒、50 时间同步

未选：2、11、12、13、20、25、26、31、40、41、42、43、44、45、47、48。
证据：33 篇 E1 + 1 篇含实验室环境说明；全部页面含 `## Lab boundary`。

- 证据预期：**E1** = 官方文档；**E2** = 可在本站 PVE/PVE 虚拟机中复现的观察（VM 360 LTSC 2024 / VM 361 Pro 26H2）。
- 所有页面遵循既有规范：中英成对、frontmatter 必填、`## Lab boundary` 说明证据边界、来源只用官方/vendor 链接。

---

## A. 文件与资源管理器（files）

| # | slug | 标题（中 / 英） | pageType | 证据 | 覆盖要点 |
|---|---|---|---|---|---|
| 1 | `files/explorer` | 资源管理器：标签页、右键菜单与 Win11 的真实变化 / Explorer in Windows 11: tabs, context menus and what actually changed | concept | E1 | 标签页、新的右键菜单与"显示更多选项"、地址栏、库与快速访问、拖放行为、常见"我的菜单不见了" |
| 2 | `files/search-index` | 搜索与索引：为什么找不到明明存在的文件 / Windows Search and the index: why a file you can see is not found | troubleshoot | E1+E2 | 索引位置、索引重建、`Get-WinEvent` 里的 Search 事件、Outlook/OneDrive 索引、第三方索引器的冲突 |
| 3 | `files/onedrive-files-on-demand` | OneDrive 按需文件：文件到底在哪、占不占空间 / OneDrive Files On-Demand: where the bytes actually are | concept | E1 | 三种状态（仅云端/本地可用/始终保留）、"释放空间"的语义、离开账户后的数据、与备份文件夹的关系 |
| 4 | `files/storage-sense` | 存储感知与磁盘清理：哪些能删、哪些删了会疼 / Storage Sense and Disk Cleanup: what is safe to delete | task | E1+E2 | 存储感知策略、`cleanmgr`、WinSxS 清理（`/StartComponentCleanup`）、旧 Windows 安装、休眠文件与页面文件的实际占用 |
| 5 | `files/symlinks-long-paths` | 符号链接、目录联接与长路径 / Symlinks, junctions and the long-path limit | method | E1 | `New-Item -ItemType SymbolicLink/Junction`、权限与开发者模式、长路径开关与 `\\?\` 前缀、备份工具如何处理链接 |

## B. 性能与启动（perf）

| # | slug | 标题 | pageType | 证据 | 覆盖要点 |
|---|---|---|---|---|---|
| 6 | `perf/boot-time` | 开机那一分钟去哪了 / Where the boot minute goes | method | E1+E2 | 启动应用与影响评级、登录脚本、`Get-WinEvent` 的 Diagnostic-Performance 事件（100–199）、快速启动对"开机时间"的误导 |
| 7 | `perf/task-manager-numbers` | 任务管理器里四个读不懂的数字 / Four Task Manager numbers people misread | concept | E1 | "内存"与"提交大小"、GPU 各引擎、"磁盘 100%"的含义、CPU 的"利用率"与"有效频率"、为什么总量加不起来 |
| 8 | `perf/scheduled-tasks` | 计划任务与唤醒定时器：谁在半夜叫醒你的电脑 / Scheduled tasks and wake timers | task | E1+E2 | `Get-ScheduledTask`、`WakeToRun`、`powercfg /waketimers`、任务历史、被禁用的任务为何仍运行 |
| 9 | `perf/services` | 服务：哪些能关、哪些别碰 / Services: what is safe to disable | method | E1 | 依赖树、`sc qc`/`Get-Service`、常见"优化清单"为什么有害、延迟启动、失败恢复设置 |
| 10 | `perf/sleep-hibernate-faststartup` | 睡眠、休眠与快速启动：三个容易混淆的开关 / Sleep, hibernate and Fast Startup | concept | E1+E2 | 各自状态、`powercfg /a`、快速启动与双系统/更新的冲突、休眠文件大小、混合睡眠 |

## C. 更新与版本（update）

| # | slug | 标题 | pageType | 证据 | 覆盖要点 |
|---|---|---|---|---|---|
| 11 | `update/defer-pin` | 功能更新：暂停、推迟与钉住版本 / Feature updates: pause, defer and pin | task | E1 | 设置里的暂停窗口、组策略/注册表的目标版本、`TargetReleaseVersion`、为什么"检查更新"会绕过暂停 |
| 12 | `update/repair-layers` | 更新失败的三层修复 / Three layers of update repair | troubleshoot | E1 | 重置更新组件（停服务→清 `SoftwareDistribution`）→ 就地升级 → 回滚；每层的适用条件与风险 |
| 13 | `update/uninstall-rollback` | 卸载与回滚更新 / Uninstalling and rolling back updates | task | E1+E2 | 10 天卸载窗口、`wusa /uninstall`、累积更新不可单独卸载、启用包（eKB）的特殊性 |
| 14 | `update/inplace-upgrade` | 就地升级修复：什么时候值得花那 40 分钟 / In-place upgrade repair | method | E1 | 保留文件/应用的前提、ISO 版本必须不低于当前、失败时的 `setuperr.log`、与"重置此电脑"的区别 |
| 15 | `update/insider` | 预览体验计划：Dev / Beta / Release 的代价 / The Insider Programme: what each channel costs | concept | E1 | 三个通道的稳定性与退出路径、退出需要重装、虚拟机里试的正确姿势、与 LTSC 的区别 |

## D. 账号与登录（account）

| # | slug | 标题 | pageType | 证据 | 覆盖要点 |
|---|---|---|---|---|---|
| 16 | `account/local-vs-msa` | 本地账户与微软账户：实际差别 / Local account vs Microsoft account | concept | E1 | 设备加密、找回、跨设备设置同步、商店与订阅、离线安装的现状、切换的代价 |
| 17 | `account/hello-pin` | Windows Hello、PIN 与密码：三者什么关系 / Hello, PIN and password | concept | E1 | PIN 绑定设备与 TPM、密码仍是恢复手段、`dsregcmd`、忘记 PIN 的恢复路径、安全密钥 |
| 18 | `account/profile-corruption` | 配置文件损坏：新建用户并完整迁移 / A corrupt profile: create a user and migrate | task | E1+E2 | 判定（临时配置文件事件 1511/1515）、新建管理员、迁移 `AppData` 的边界、重新绑定 OneDrive/商店应用 |
| 19 | `account/family-safety` | 家庭安全与儿童账户 / Family safety and child accounts | task | E1 | 家庭组、屏幕时间与内容限制、需要联网的部分、家长端与孩子端的权限差异 |
| 20 | `account/shared-kiosk` | 共享电脑、Kiosk 与受指派访问 / Shared PC, kiosk and assigned access | task | E1 | 共享电脑模式、单应用 kiosk、`AssignedAccess` 配置、退出 kiosk 的方法、适合与不适合的场景 |

## E. 安全加固（hardening）

| # | slug | 标题 | pageType | 证据 | 覆盖要点 |
|---|---|---|---|---|---|
| 21 | `hardening/core-isolation` | 核心隔离、HVCI 与 LSA 保护：开与不开 / Core isolation, HVCI and LSA protection | concept | E1 | 各自防什么、性能代价的真实量级、驱动不兼容的表现、`Systeminfo`/注册表核对方法 |
| 22 | `hardening/smartscreen` | SmartScreen 与"未知发布者"到底在拦什么 / What SmartScreen is actually blocking | concept | E1 | 声誉机制、MotW 标记、为什么自己编译的程序也被拦、绕过前该想什么 |
| 23 | `hardening/controlled-folder-access` | 受控文件夹访问与勒索软件防护 / Controlled folder access | task | E1 | 保护范围、允许应用的维护成本、误报处理、与备份的关系、家庭版可用性 |
| 24 | `hardening/bitlocker-recovery-drill` | BitLocker 恢复演练：密钥在哪、怎么用 / A BitLocker recovery drill | checklist | E1 | 恢复密钥的四个存放位置、`manage-bde -protectors`、触发恢复的常见原因、演练步骤与验证 |
| 25 | `hardening/asr-home` | 攻击面减少规则：家庭环境能用哪几条 / ASR rules that make sense at home | method | E1 | 规则清单里适合个人的几条、审计模式先行的做法、与第三方软件的冲突、回滚 |

## F. 外设与输入（peripherals）

| # | slug | 标题 | pageType | 证据 | 覆盖要点 |
|---|---|---|---|---|---|
| 26 | `peripherals/keyboard-ime` | 键盘布局、输入法与中日韩输入 / Keyboard layouts, IMEs and CJK input | task | E1 | 布局与语言的关系、切换热键、微软拼音/五笔、候选窗与兼容性、乱码的两种成因 |
| 27 | `peripherals/touchpad-pen` | 触摸板、触控笔与 Precision 驱动 / Touchpads, pens and Precision drivers | concept | E1 | Precision vs 旧式驱动、手势设置归属、笔的压感与驱动、`Get-PnpDevice` 核对、外接鼠标时的行为 |
| 28 | `peripherals/printing` | 打印机与扫描：后台处理程序排障 / Printing and scanning: spooler triage | troubleshoot | E1 | 队列卡死、清空 spooler 的正确顺序、通用驱动与厂商驱动、扫描到 PC 的路径、网络打印机的端口 |
| 29 | `peripherals/bluetooth-audio` | 蓝牙音频：编解码器、LE Audio 与延迟 / Bluetooth audio: codecs, LE Audio and latency | concept | E1 | SBC/AAC/aptX 与系统侧的关系、LE Audio 需要什么、通话与音乐两种模式的差异、延迟的真实来源 |
| 30 | `peripherals/usb-device` | USB 设备识别不了：电源管理与控制器 / USB devices that are not recognised | troubleshoot | E1+E2 | 选择性暂停、控制器与 Hub 分组、`Get-PnpDevice` 里的错误码、前置面板与供电、复位而非重装 |

## G. 音频、视频与显示（media）

| # | slug | 标题 | pageType | 证据 | 覆盖要点 |
|---|---|---|---|---|---|
| 31 | `media/audio-endpoints` | 音频端点、独占模式与爆音 / Audio endpoints, exclusive mode and crackle | troubleshoot | E1 | 默认设备与端点、独占模式的影响、采样率不匹配、增强/APO 的副作用、`Get-AudioDevice` 类工具 |
| 32 | `media/colour-management` | 色彩管理：ICC 配置文件与广色域 / Colour management: ICC profiles and wide gamut | concept | E1 | 系统级 vs 应用级色彩管理、ICC 关联、广色域屏过饱和的原因、HDR 与 SDR 的映射关系 |
| 33 | `media/fonts-cjk` | 字体与 CJK 渲染：缺字、模糊与缓存 / Fonts and CJK rendering | troubleshoot | E1 | 字体缓存重建、缺字回退、ClearType 与缩放的关系、字体许可、安装字体的正确位置 |
| 34 | `media/capture` | 屏幕录制与游戏栏捕获 / Screen recording and Game Bar capture | task | E1 | Game Bar 录制、`Win + G` 的边界、为什么某些窗口录不到、硬件编码与文件体积、录制的隐私风险 |
| 35 | `media/codecs` | 视频解码与编解码器：为什么有些视频不播 / Video codecs: why some files will not play | concept | E1 | 内置支持与需付费的扩展（HEVC）、硬件解码与 GPU 的关系、播放器选择、`dxdiag` 里的解码能力 |

## H. 远程与互联（remote）

| # | slug | 标题 | pageType | 证据 | 覆盖要点 |
|---|---|---|---|---|---|
| 36 | `remote/rdp-host` | 远程桌面的主机端设置 / Remote Desktop host configuration | setup | E1 | 专业版/家庭版差异、启用与用户授权、NLA、端口与防火墙、证书警告、局域网外的安全做法 |
| 37 | `remote/quick-assist` | Quick Assist 与远程协助 / Quick Assist and remote assistance | task | E1 | 发起与接受流程、权限范围、与 RDP 的区别、钓鱼风险与"别接陌生人的协助请求" |
| 38 | `remote/smb-shares` | 局域网共享与 SMB 版本 / LAN shares and SMB versions | setup | E1 | 共享权限 vs NTFS 权限、SMB1 移除的影响、来宾访问被禁、`Get-SmbSession`、凭据管理器 |
| 39 | `remote/phone-link` | 手机互联：Phone Link 与跨设备 / Phone Link and cross-device | task | E1 | 配对与权限、短信/通知/相册的能力边界、与安卓/iPhone 的差异、企业环境下的限制 |
| 40 | `remote/proxy-winhttp` | 网络位置、代理与 WinHTTP / Network location, proxy and WinHTTP | troubleshoot | E1 | 公用/专用网络的影响、系统代理 vs 应用代理、`netsh winhttp` 与 IE 代理的区别、PAC 文件 |

## I. 诊断工具箱（diag）

| # | slug | 标题 | pageType | 证据 | 覆盖要点 |
|---|---|---|---|---|---|
| 41 | `diag/event-viewer` | 事件查看器：三分钟定位一次故障 / Event Viewer: triage in three minutes | method | E1+E2 | 只看两个日志（System/Application）、按级别与时间过滤、关键 ID 速查（41/1001/6008/7000/1511）、别被信息级淹没 |
| 42 | `diag/reliability-wer` | 可靠性监视器与 WER 报告 / Reliability Monitor and WER reports | method | E1 | 可靠性图表读法、WER 报告位置与字段、上传与隐私、从崩溃报告找到故障模块 |
| 43 | `diag/winre-toolbox` | WinRE 工具箱：BCD、启动修复与离线命令 / The WinRE toolbox | task | E1 | 进入方式、`bootrec` 各开关的真实作用、离线 `sfc`/`dism`、命令提示符下的盘符偏移、重置与刷新的区别 |
| 44 | `diag/sysinternals` | Sysinternals 入门：Process Explorer 与 Procmon / Sysinternals for desktop triage | method | E1 | 官方下载与签名校验、Process Explorer 替代任务管理器的场景、Procmon 过滤器的写法、日志体积控制 |
| 45 | `diag/dpc-latency` | DPC/ISR 延迟与音频爆音 / DPC/ISR latency and audio crackle | troubleshoot | E1 | 延迟的来源（驱动、电源管理、USB）、LatencyMon 类工具的读法、定位到驱动的方法、常见元凶排序 |

## J. 效率与定制（customise）

| # | slug | 标题 | pageType | 证据 | 覆盖要点 |
|---|---|---|---|---|---|
| 46 | `customise/powertoys` | PowerToys：值得开的模块 / PowerToys: the modules worth enabling | task | E1 | FancyZones、PowerToys Run、Keyboard Manager、Text Extractor、Advanced Paste；资源占用与快捷键冲突 |
| 47 | `customise/notifications-focus` | 通知、专注助手与勿扰 / Notifications, Focus and do-not-disturb | task | E1 | 通知优先级、专注会话与自动规则、全屏时抑制、通知在锁屏上的暴露、企业策略覆盖 |
| 48 | `customise/taskbar-start` | 任务栏与开始菜单布局（含策略） / Taskbar and Start layout, including policy | task | E1 | Win11 布局变化与限制、布局导入导出（`Export-StartLayout` 的现状）、多显示器任务栏、被策略锁定的表现 |
| 49 | `customise/sandbox` | Windows 沙盒：装可疑软件的正确姿势 / Windows Sandbox | setup | E1 | 前提（专业版/虚拟化）、一次性环境、映射文件夹、网络与剪贴板策略、与虚拟机/容器的取舍 |
| 50 | `customise/time-sync` | 时间同步与时区（含双系统 UTC 问题） / Time sync, time zones and the dual-boot UTC trap | troubleshoot | E1+E2 | `w32tm` 命令、域/工作组差异、双系统时间差 8 小时的成因与两种修法、时区自动更新的坑 |

---

## 建议的交付节奏

| Phase | 分组 | 篇数 | 说明 |
|---|---|---|---|
| 1 | A 文件 + B 性能 | 10 | 日常最高频，先落地 |
| 2 | C 更新 + D 账号 | 10 | 与现有 install/security 形成闭环 |
| 3 | E 加固 + F 外设 | 10 | 外设是最容易搜到的长尾 |
| 4 | G 媒体 + H 远程 | 10 | 音视频与远程协助 |
| 5 | I 诊断 + J 定制 | 10 | 工具箱收尾，并回填全站交叉链接 |

每 Phase 结束：构建、来源 URL 全绿、1280/390 QA、全站内链审计 0 断链，然后一次提交 `feat(windows): ... (phase N)`。
