# Windows Lab 环境记录（2026-10-28）

用途：Windows.Homes 的 E2 实验环境。两台 Windows 克隆同时运行，一台中文、一台英文，供界面、版本、DLL、设置类页面复现与截图。

## 宿主

- PVE 9.2.2，16 核 / 31.2GB 内存。
- 两台 VM 同时运行时：used ~24GB，available ~6.7GB，swap used ~4.7GB。
- 不要再加第三台 8GB Windows；如需第三台，先释放内存或降到 4GB。

## 两台 VM

| | 中文机 | 英文机 |
|---|---|---|
| VMID | 360 | 361 |
| 名称 | `win11-zh-lab` | `win11-26h2-en` |
| 计算机名 | `WIN11-ZH-LAB` | `WIN11-26H2-EN` |
| IP | `192.168.50.51` | `192.168.50.105` |
| 配置 | 8GB / 4 vCPU / 256GB thin | 8GB / 4 vCPU / 256GB thin + 128GB 数据盘 |
| 系统 | Windows 11 Enterprise LTSC 2024 | Windows 11 Pro 26H2 |
| Build | `26100.1742` | `26300.9457` |
| UI | 简体中文 | English (en-US) |
| RDP | `3389` 已开 | `3389` 已开（局域网） |

公共配置：

- 360：q35 / OVMF / vTPM 2.0 / VirtIO SCSI / VirtIO 网卡 / QEMU Guest Agent。
- 361：q35 / OVMF / vTPM 2.0 / SATA 系统盘 / VirtIO 网卡 / vioser；guest agent 运行。2026-10-28 增加 `sata3` 128GB 数据盘，D: 格式化为 ReFS Dev Drive。
- 360 来源：VM 100 的干净快照 `yuans`，full clone 到 `local-lvm`。
- 361 来源：2026-10-28 用 26H2 ISO 原盘重装；LTSC 旧状态保留在快照 `base-20261028`。WSL2 实验前快照 `win26h2-pre-wsl`。
- VirtIO ISO：`virtio-win-0.1.302.iso`（PVE Wiki 当前推荐 0.1.271；本环境先用 0.1.302，涉及驱动的结论需注明）。
- 本地管理员：`winlab`，已加入 Administrators 与 Remote Desktop Users。
- 自动登录：`winlab`；密码在 `.fleet/tmp/winlab-pass.txt`（`.fleet/tmp/` 已 gitignore，未入库）。
- 英文机 DNS 临时改为 `1.1.1.1 / 8.8.8.8`：路由器 DNS 不解析外网域名；不改则 `Install-Language`/Windows Update 失败。

## 已完成

- 两台从快照克隆并启动；OOBE 已走完，进入桌面。
- 中文机保持 zh-CN；英文机安装 en-US 语言包并切换 UI/系统区域为 en-US。
- 两台都启用 RDP、创建 `winlab`、配置自动登录、改机器名。
- 宿主 OOM 风险已缓解：两台 8GB 同时运行后仍有 ~6.7GB available。

### WSL2 + Dev Drive（VM 361，2026-10-28）

- 数据盘：`sata3` 128GB；D: 127.9GB ReFS，卷标 `DevDrive`，`fsutil devdrv query` 显示 trusted、WdFilter。
- WSL：3.0.3.0，默认 Version 2；Ubuntu 24.04 LTS；内核 `6.18.54.1-microsoft-standard-WSL2`；默认用户 `dev`。
- VHDX：`D:\WSL\Ubuntu\ext4.vhdx`，首次启动后 1.25GB；`df -h /` 显示 `/dev/sdd` 1007G 虚拟容量。
- 失败/绕行：干净镜像无 Store WSL 包，`wsl --install` 退出 1；DISM 启用功能后仍缺 WSL 包，改用官方 WSL 3.0.3 MSI（SHA-256 核对）。发行版列表被 `raw.githubusercontent.com` 重置，改用 Ubuntu 官方 24.04 rootfs（SHA-256 核对）+ `wsl --import`。
- 嵌套虚拟化：`qemu64` 基线报 `HCS_E_HYPERV_NOT_INSTALLED`；`--cpu host` 后 WSL2 可启动。SYSTEM 身份运行 `wsl` 会报 `WSL_E_LOCAL_SYSTEM_NOT_SUPPORTED`，改用 `winlab` 的交互式最高权限任务。
- 截图：`sites/windows-homes/src/assets/lab/win11-26h2-wsl2-devdrive.webp`。
- 完成态快照：`win26h2-wsl2-devdrive`（2026-10-28 16:15，含 128GB 数据盘与 CPU host 配置）。
- 限制：未做性能测试；不声称 Dev Drive 加速 Linux 文件（微软明确说不应期待）；Docker/VS Code/Node/Claude Code 未测；迁移已有发行版未测。

### 内存完整性 / HVCI（VM 361，2026-10-28）

- 基线：VBS 运行（`VirtualizationBasedSecurityStatus=2`），但 `SecurityServicesRunning={0}`，即 HVCI 未启用。
- 开启后：`SecurityServicesConfigured={2}`、`SecurityServicesRunning={2}`；Windows 安全中心显示内存完整性 On（策略管理，开关只读）。
- 基准：`winsat cpu -encryption`、`-compression`、`mem`，HVCI 关/开各 3 轮，XML 指标取中位数。
  - AES256：4245.6 → 4246.3 MB/s（+0.02%）
  - LZW：457.7 → 461.3 MB/s（+0.78%）
  - 内存：33878.6 → 34033.8 MB/s（+0.46%）
  - 差异均在轮次波动内；不声称 HVCI 提速，也不外推到游戏/驱动/开机。
- HVCI 开启时 WSL2 Ubuntu 仍能启动（`dev`，内核 6.18；有嵌套 VM 警告）。
- 截图：`sites/windows-homes/src/assets/lab/win11-26h2-hvci-ui.webp`。

### DLL / VC++ 运行库（VM 360，2026-10-28）

- 页面：`windows/fixes/dll-runtime`。
- 复现：中文 Enterprise LTSC 2024，`26100.1742`；`System32` 与 `SysWOW64` 下的 `vcruntime140.dll` 均不存在。
- 截图：`sites/windows-homes/src/assets/lab/win11-26100-vcruntime-missing-zh.webp`（修复前）。
- 说明：截图只记录“缺失”状态；页面表格里的 `14.44.35211.0` 是同一路径在官方 VC++ 2015–2022 x64/x86 安装后的结果。本轮未重新安装，避免把未完成状态写成新证据。

### 首启基线 / first-hour（VM 361，2026-10-28）

- 页面：`windows/start/first-hour`。
- 截图：Settings → System → About，`Windows 11 Pro`、`26H2`、`OS build 26300.9457`、安装日期 `10/28/2026`。
- 资产：`sites/windows-homes/src/assets/lab/win11-26h2-about-settings.webp`。
- 裁剪：只保留 Settings 顶部的 Windows info 区域，去掉右下角未激活水印；不覆盖、不修改系统状态。
- 说明：这是更新步骤之前的基线；该轮未完成 Windows Update / BitLocker / 备份，页面仍按 E2 只声明安装与驱动部分。
- 配方：`content/labs/win11-26h2-hvci.md`。
- 快照：`win26h2-hvci-off`（基线）、`win26h2-hvci-on`（开启并完成测量）。

## 限制

- 这是 **LTSC 2024（26100.1742）**，不是 26H2（26300）。26H2 页面需要单独的 26H2 ISO。
- 没有 GPU 直通；不能做 FPS/帧时间结论，只能做 UI/配置/兼容性 E2。
- VM 100 原机未动：保持 `stopped`，内存配置 8196，快照 `yuans` 保留。
- 两台虚拟机同名用户 `ivmm` 仍存在；日常测试用 `winlab`，不要改 `ivmm`。

## 下一步

1. 用中文机复现 `windows/start/versions` 的 LTSC 章节：`winver`、系统信息、激活状态、语言/版本界面，截图并记 E2。
2. 用英文机复现 DLL/0xc000007b 页面：安装/检查 VC++ 运行库、位数、`sfc`/`DISM` 输出。
3. 需要 26H2 页面时，先准备 26H2 ISO，再建第三台或替换英文机；不要在当前 LTSC 上假装 26H2。

## E2 结果（2026-10-28）

### 版本 / LTSC（VM 360）

- Edition `EnterpriseS`，DisplayVersion `24H2`，Build **26100.1742**，x64。
- TPM 2.0 ready，Secure Boot true。
- 安装日期 2026-09-01；补丁 KB5043113 / KB5043080 / KB5042098。
- LicenseStatus 5，宽限期 0：实验 ISO **未激活**，页面已注明。
- 快照：`base-20261028`（OOBE 完成、winlab/RDP 就绪，含 RAM 状态）。

### DLL / VC++ 运行库（VM 361）

- 全新 LTSC 26100.1742 的 `System32` / `SysWOW64` 均没有 `vcruntime140.dll`、`msvcp140.dll`，只有 CLR 变体。
- 安装官方 VC++ 2015–2022 x64/x86 redist 后：两处 DLL 均为 **14.44.35211.0**。
- `DISM /CheckHealth`：No component store corruption detected。
- `SFC /verifyonly`：**found integrity violations**（CBS.log 有细节，未修复）。
- 未复现 `0xc000007b` 弹窗、破解 DLL 或位数错配；页面已明确边界。
- 快照：`base-20261028`（同上）。

### Windows Admin Center（VM 361，2026-10-29）

- 安装 WAC 2606，HTTPS 6516，自签证书，网关装在 Windows 11 Pro 26H2 上。
- `https://aka.ms/WACDownload` 本次下载为 PE 安装器（`MZ` 头），不是 MSI；用 `/VERYSILENT /HTTPSPortNumber=6516 /SSL_CERTIFICATE_OPTION=generate` 安装。
- 服务 `WindowsAdminCenter` 运行，6516 监听；防火墙仅放行管理网。
- 真实截图：登录页、连接列表、服务器概览、PowerShell 工具。
- 限制：只管理网关自身；没有第二台 Server 节点、域、Azure Arc、HA、CredSSP 或企业 CA。
- 配方：`content/labs/win11-26h2-wac.md`。

### IIS Web 服务器（VM 361，2026-10-29）

- 安装 IIS（Windows 客户端 `Enable-WindowsOptionalFeature`），重启后 `W3SVC` 运行。
- `C:\inetpub\lab`；`labpool`（No Managed Code）；`Lab` 站点 `http/*:8080:`。
- `Invoke-WebRequest http://localhost:8080/` 返回 200。
- 截图：IIS Manager 首页、站点列表、Lab 站点、应用池、绑定。
- 边界：Windows 11 UI 参考，不是 Server 2025 E2；Server 2025 VM 362 待建。
- 配方：`content/labs/win11-26h2-iis.md`。
- 2026-10-29 追加 Nginx 1.28.0：`C:\nginx`，默认页 `http://localhost:8081` 返回 200；截图 `nginx-welcome.webp`。仅 HTTP，不含 TLS/HTTP3。
- 2026-10-29 追加 PHP 8.4.27 NTS + IIS FastCGI：`C:\PHP\8.4`，`info.php` 返回 200，phpinfo 显示 `CGI/FastCGI`；截图 `php-info.webp`。VC++ 2015-2022 x64 运行库必需。

### 26H2 Pro（VM 361，2026-10-28 重装）

- ISO：`Windows11_Client_x64_en-us_26300_9457.iso`，9,047,330,816 bytes，SHA-256 `BD4307DF32BC8AF33B39CCECB1174AEB345386630F89A2B86C7A4E36B55EA650`（与公开英文 26H2 哈希匹配）。
- 安装：26H2 Pro，en-US；系统盘先用 SATA 装（VirtIO SCSI 在安装器里不可见），装完安装 VirtIO 驱动。
- `msinfo32`：Microsoft Windows 11 Pro，`10.0.26300 Build 26300`；`DisplayVersion=26H2`，`EditionID=Professional`，`UBR=0x24f1`（9457）。
- UEFI，Secure Boot State **On**；`tpm.msc` 显示 **“The TPM is ready for use.”**（IBM vTPM）。
- 安装日期 2026-10-28 03:40；IP `192.168.50.105`；计算机名 `WIN11-26H2-EN`。
- 快照：`win26h2-net-20261028`（agent + RDP 就绪，含 RAM）；`win26h2-base-20261028`（纯桌面）；LTSC 旧状态仍在 `base-20261028`。
- 后续：`qemu-ga` 运行，`qm agent 361 get-osinfo` 返回 `kernel-release 26300`；RDP 3389 在 guest 监听，局域网工作机可连。`virtio-win-gt-x64.msi` 没有生成 vioser 服务，改用 `pnputil /add-driver F:\vioserial\w11\amd64\vioser.inf /install` 绑定 `PCI\VEN_1AF4&DEV_1003`，重启 qemu-ga 后连通。
- 计划任务：`WinHomesNet`（SYSTEM / Highest / AtStartup）运行 `C:\ProgramData\WinHomes\winhomes-net.cmd`，`LastTaskResult=0`；任务在 `win26h2-net-20261028` 快照之后创建，回滚后按配方重建。
- WSL2 实验：`qm set 361 --cpu host` 暴露嵌套虚拟化；加 128GB `sata3`；D: 为 127.9GB ReFS DevDrive；WSL 3.0.3 + Ubuntu 24.04；`ext4.vhdx` 在 `D:\WSL\Ubuntu`。配方见 `content/labs/win11-26h2-wsl2-devdrive.md`。
- 限制：VM 名已改为 `win11-26h2-en`；未评估激活；25H2/ARM 未测。PVE 宿主直连 guest 3389 被网络策略挡，不是 guest 防火墙问题。

### Windows Server 2028 Preview（Build 29706.1000，VM 362 / 363 / 364，2026-12-02）

- ISO（中英原生双镜像）：
  - 中文：`Windows_InsiderPreview_Server_vNext_zh-cn_29706_1000.iso`（6.3 GiB，SHA-256 `22f14c572c2ce295bad8a0f86a0c942196a7a360c4798f6ad555d6c7e280e6fa`）
  - 英文：`Windows_InsiderPreview_Server_vNext_en-us_29706_1000.iso`（6.1 GiB，SHA-256 `e7c53ac46c2fa681205f51573718f97f3cb39effeddb8a347ae20b959bd8c23b`）
- VM 清单（均为 q35 / OVMF / Secure Boot / vTPM 2.0 / `--cpu host` / 4 vCPU / 6 GB RAM / 80 GB VirtIO SCSI，串行开机，测完均已关机留干净快照）：
  - **VM 362 (`win2028-zh`)**：Datacenter Desktop Experience（zh-CN），快照 `base-29706`、`updated-clean`（已完成 MSRT + Defender + KB4052623，0 待装更新）。
  - **VM 363 (`win2028-en`)**：Datacenter Desktop Experience（en-US），快照 `base-29706`、`updated-clean`（0 待装更新）。
  - **VM 364 (`win2028-core-refs`)**：Datacenter Hardened Server Core（先后实测 zh-CN 与 en-US）+ **ReFS Boot**（`C:` ReFS 76.12 GB + 独立 NTFS WinRE 3.56 GB）+ QEMU NVMe 原生 `NvmeDisk`/`nvmedisk.sys` 驱动栈验证，快照 `core-refs-en`。
- 关键实测结论：
  - `winver` 实测过期时间：`2027-10-31 23:43 UTC`（北京时间 `2027/11/1 7:43`）。
  - Hardened Server Core 对比 Desktop Experience：默认强制 SMB 签名与加密（`RequireSecuritySignature=True`、`EncryptData=True`）、全三配置文件防火墙 `Block`、PowerShell 脚本块日志与进程命令行审计默认开启，且 TLS ECC 曲线首位升级为 `secp384r1_mlkem1024`（Desktop Experience 为 `X25519_MLKEM768`）。
  - PowerShell 7.6.9 以 MSIX（`Microsoft.PowerShell_7.6.9.0_x64__8wekyb3d8bbwe`）预装在用户 `WindowsApps\pwsh.exe`（非交互 SYSTEM 会话默认不在 PATH）；SMB Policy Controller 在 29706.1000 中尚未包含（需 29707+ FoD）。
  - 嵌套 Hyper-V 最高支持 VM 版本 `12.5`（默认 `12.3`），成功创建 Gen2 + Secure Boot + vTPM + 状态/迁移加密 VM。
- 截图资产：`sites/windows-homes/src/assets/lab/server-2028/` 下共 **25 对（50 张）** 原生中英文 WebP 截图（Wave 1 13 对 + Wave 2 12 对）。
- Wave 2 增补 E2 实测（2026-12-02，测完均已销毁临时 VM 369、拆除临时 `nvmet-tcp` 目标并回滚 VM 362/363/364 至干净快照）：
  - **Server 2025 → 2028 就地升级**（临时 VM 369，中英双测）：Eval → `ServerDatacenter`、`0xC1900215`（`/imageindex 4`）、`0xC1900208`（`bcdedit /set flightsigning on`），全程 761s（英）/ 636s（中），IIS HTTP 200 与标记文件完整留存。
  - **QMR 与 16 项废弃组件 + SeaBIOS**：实测 `reagentc /getrecoverysettings` 报 `Error 57` 需用 `/path`；SeaBIOS 配合 `--cpu host`（POPCNT）在预览版仍可进入安装器而 `kvm64` 重启循环。
  - **原生 NVMe-oF/TCP**：PVE `nvmet-tcp`（TCP/4420）↔ `stornvmeofi.sys` 实测 `-qc 1 -qs 32` 稳定挂载读写并记录默认多队列 `storport.sys` `0xD1` 蓝屏边界。
  - **ReFS 3.14 去重/完整性流 + SMB 加密/QUIC**：实测 `Enable-ReFSDedup`（ZSTD/LZ4）回收 654–816 MiB（需在 PS 5.1 查看状态）；Linux `smbclient` 触发审计事件 `3022`；UDP/443 SMB over QUIC 在标准 Datacenter 挂载成功。
  - **OpenSSH + 内置 Sysmon + IIS 后量子 TLS + AD DS Schema 93 / dMSA + AI 盘点**：定位 `OpenSSH-Server-In-TCP` 仅限 `Private` 坑点；内置 `Sysmon` 免下载激活；Linux OpenSSL `3.5.7` 直连 IIS 协商出 `X25519MLKEM768` 并验证 `Disable-TlsEccCurve` 秒级回退；临时隔离 AD 林验证 `Windows2028Forest` / `Windows2028Domain` / Schema `93` / 32K 页 / `dMSA`；客观盘点内置 DirectML/ONNX/Windows ML DLL 与 WinGet AI 现状。
- 完整配方见 `content/labs/win2028-29706-pve.md`。
