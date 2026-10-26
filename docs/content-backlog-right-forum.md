# Router.Homes 内容 Backlog：来自 right.com.cn 的 10 篇选题

调查日期：2026-10-26  
来源：恩山无线论坛（`www.right.com.cn`）公开版块 + 两轮站内搜索  
样本：15 个版块、约 200 条帖子标题；不登录、不抓权限页  
用途：需求信号，不是 E2/E3 证据；固件发布帖可能含推广/转帖

## 方法与边界

- 抓取版块：OpenWrt 编译、软路由/X86、小米/红米、TP-Link、华为、中兴、CPE、N1、Docker、NAS、Home Assistant、光猫/弱电箱、硬件改造、救砖、捡漏。
- 版块列表按“最后回复”排序，不是随机抽样；页面热度数字不等于可靠性。
- 论坛用户偏折腾、价格敏感、设备特定；不能代表普通家庭用户。
- 本 backlog 只采用“重复出现的需求/痛点”作为选题信号；具体技术结论仍需官方文档 + E2/E3 验证。

## 结论先行

论坛的核心诉求不是“更多 OpenWrt 教程”，而是：

> **便宜设备 + 现成固件 + 少折腾 + 坏了能救 + 一机多能。**

现有站点强在版本/证据/恢复边界，弱在设备决策、光猫/旁路由/IPTV 拓扑、刷机救砖和多用途应用。下面 10 篇按“需求强度 / 现有覆盖 / E3 可行性”排序。

## Backlog（10 篇）

| # | 选题 | 现有覆盖 | 需求 | E3 可行性 | 建议证据 | 风险/依赖 | 估算 |
|---|---|---|---|---|---|---|---|
| 1 | 光猫桥接 + PPPoE + VLAN：从拨号失败到可上网（E1 初稿，2026-10-26） | `network/wan-connectivity` 仅 DHCP/PPPoE 概览；`wireless-vlan/dsa-vlan` 是通用 VLAN | 高 | 中：E2 可做 VLAN/PPPoE 实验；E3 需真实光猫/运营商 | E2 + E1 运营商差异；关键结论 E3 | ISP/ONT 差异大；改错会失联；R1 | 4–6 天 |
| 2 | 旁路由拓扑：主路由保留、网关/DNS/DHCP 与回退（E1 拓扑矩阵 + E2 WAN-enabled，2026-10-26） | `network/bypass-gateway` 已扩展 | 高 | 高：VM + netns 可做 E2；E3 用真实主路由 | E2；真实主路由 E3 | 网关/DNS/回退边界；R1 | 3–4 天 |
| 3 | 2026 设备选择矩阵：x86、硬路由、N1、RAX3000M、运营商退网机（E1 初稿，2026-10-26） | `getting-started/device-matrix` 新增 | 高 | 中：E1 可先做；E3 需多台设备 | E1 规格 + E2 单机；E3 样机 | 价格/型号时效；不能写“最强” | 3–4 天 |
| 4 | IPTV 单线复用：VLAN、IGMP/组播、旁路与回退（E1 初稿，2026-10-26） | `network/iptv-single-line` 新增 | 高 | 中：E2 可做 VLAN/IGMP 实验；E3 需 IPTV 线路 | E2 + E3 线路 | 运营商 VLAN 差异；不碰盗源/破解；R1 | 3–5 天 |
| 5 | N1 / K2P / RAX3000M：刷机、U-Boot、救砖与原厂恢复 | 只有通用 recovery；无设备页 | 高 | 低：E3 必须真机；当前无设备 | E3 真机；无设备只能 E1 | R2；无独立评审只能官方来源/导航；砖机风险 | 5–7 天/机型 |
| 6 | Docker on OpenWrt：AdGuard Home、HA、NAS、资源与恢复 | `software/adguard-home`、`openclash`、`sqm` 有单应用；无 Docker 平台页 | 高 | 高：VM 可做 E2；E3 需存储/USB | E2；存储/重启 E3 | 53 端口、host 网络、存储/内存限制；R1 | 4–5 天 |
| 7 | U-Boot / TTL / 编程器 / 分区备份：刷坏后的最后一条路 | `recovery/backup-restore`、`firmware-upgrade` 是系统内恢复 | 高 | 低：E3 必须真机/编程器 | E3；无设备 E1 | R2；高风险；不要写未验证的针脚/电压 | 4–6 天 |
| 8 | AP mesh / 漫游：软路由 + 多 AP 的接线与断线排查 | `network/ap-mode` 只有有线/无线 AP 基础 | 高 | 低：E3 需多 AP/Wi-Fi 硬件 | E3 | 802.11r/k/v、厂商 mesh 差异；R1 | 3–5 天 |
| 9 | IPv6 / DDNS / CGNAT 远程访问：没有公网 IPv4 怎么办 | `network/ipv6` E2 partial；WireGuard 两页无 DDNS/CGNAT | 高 | 高：E2 可做 DDNS/WireGuard；E3 需真实 ISP | E2；CGNAT/IPv6 运营商 E3 | CGNAT、防火墙、DNS；R1 | 3–4 天 |
| 10 | 固件选择与信任：官方 / ImmortalWrt / iStoreOS / 闭源驱动 / NSS | `which-openwrt`、`firmware-download`、feature 页有零散信息 | 高 | 高：E1 可先做；E3 按设备 | E1 + 设备 E3 | 不转载固件；不写“最强”；闭源驱动合规 | 3–4 天 |

## 优先级说明

### P1：下一批先做（不需要新硬件即可启动）

1. **光猫桥接 + PPPoE + VLAN**：论坛最高频的“上不了网”根因之一，现有 WAN 页覆盖不足。
2. **旁路由拓扑**：已有 E2 基础，扩成“主路由保留 + 网关/DNS/DHCP + 回退”的完整路径。
3. **2026 设备选择矩阵**：把“买什么/为什么”讲清楚，承接论坛大量“求推荐”。
4. **IPTV 单线复用**：与第 1 篇共享 VLAN 基础，但用户任务不同，值得独立成页。

这四篇可以先用 E1/E2 启动；真实光猫/IPTV/主路由部分标 E3 待验证。

### P2：需要真机/线路后再升级

5. **N1/K2P/RAX3000M 设备页**：先选一台实际设备，不要一次铺三台。
6. **Docker on OpenWrt**：E2 可做，但存储/重启/资源限制要真实设备补 E3。
7. **U-Boot/TTL/编程器**：高风险 R2；没有真机和独立评审时只做官方来源/导航。
8. **AP mesh/漫游**：需要至少两台 AP 和真实无线环境。
9. **IPv6/DDNS/CGNAT**：E2 可做，运营商 CGNAT/IPv6 必须 E3。
10. **固件选择与信任**：E1 可做；不要变成固件下载站。

## 每篇的验收模板

每篇至少包含：

- 适用设备/固件/包管理器/执行位置；
- “完成后的可观察结果”；
- 失败分支与回退（管理口、failsafe、备份、原厂固件）；
- E1/E2/E3 标注与 TestRecord；
- 7 语言翻译 + `pnpm i18n stamp`；
- 搜索契约新增 3–5 条查询（含症状/别名）；
- 不把论坛帖子当证据；引用官方文档/实测记录。

## 论坛证据（节选）

### 固件/设备热度

- [OpenWrt 编译区](https://www.right.com.cn/forum/forum-72-1.html)
- [软路由/X86 区](https://www.right.com.cn/forum/forum-169-1.html)
- [Docker/插件区](https://www.right.com.cn/forum/forum-318-1.html)
- [N1/K2P 区](https://www.right.com.cn/forum/forum-158-1.html)
- [x86 每日固件帖](https://www.right.com.cn/forum/forum.php?mod=viewthread&tid=8480683)
- [x86 Docker/AGH 固件帖](https://www.right.com.cn/forum/forum.php?mod=viewthread&tid=4062018)
- [K2P 刷机包合集](https://www.right.com.cn/forum/forum.php?mod=viewthread&tid=8465827)

### 光猫/PPPoE/VLAN/IPTV

- [iStoreOS 软路由拨号失败](https://www.right.com.cn/forum/forum.php?mod=viewthread&tid=8490153)
- [桥接光猫无法上网：先查 VLAN](https://www.right.com.cn/forum/forum.php?mod=viewthread&tid=8482177)
- [上海电信 IPTV 单线复用](https://www.right.com.cn/forum/forum.php?mod=viewthread&tid=8449697)
- [光猫单线复用 + OpenWrt 单臂拨号](https://www.right.com.cn/forum/forum.php?mod=viewthread&tid=8487041)
- [IPTV 组播转单播求助](https://www.right.com.cn/forum/forum.php?mod=viewthread&tid=8459662)

### 旁路由/漫游

- [OpenWrt 做旁路由](https://www.right.com.cn/forum/forum.php?mod=viewthread&tid=8460636)
- [旁路由转发到主路由](https://www.right.com.cn/forum/forum.php?mod=viewthread&tid=8428591)
- [N1 旁路由网速减半](https://www.right.com.cn/forum/forum.php?mod=viewthread&tid=4455169)
- [软路由 + 两个 AP 漫游](https://www.right.com.cn/forum/forum.php?mod=viewthread&tid=8426723)
- [无线漫游设置](https://www.right.com.cn/forum/forum.php?mod=viewthread&tid=8419611)

### Docker/多用途/救砖

- [J4125 iKuai + AGH + MosDNS](https://www.right.com.cn/forum/forum.php?mod=viewthread&tid=8459941)
- [N1 做家庭影院轻 NAS](https://www.right.com.cn/forum/forum.php?mod=viewthread&tid=8393401)
- [玩客云 Armbian + HA](https://www.right.com.cn/forum/forum.php?mod=viewthread&tid=8356307)
- [N1 救砖](https://www.right.com.cn/forum/forum.php?mod=viewthread&tid=8464674)
- [360t7 刷机/救砖/U-Boot](https://www.right.com.cn/forum/forum.php?mod=viewthread&tid=8436865)

## 不建议做的内容

- 固件转载/网盘合集；
- IPTV 盗源、破解、绕过运营商限制；
- 未验证的“最强固件/最强设备”排名；
- 把论坛帖子直接当 E2/E3 证据；
- 在没有真机/独立评审时写 R2 第一人称刷机步骤。

## 下一步建议

先做 P1 的 **光猫桥接 + PPPoE + VLAN** 和 **旁路由拓扑**；两篇都能复用现有 `wan-connectivity` / `bypass-gateway`，且不依赖新硬件即可完成 E1/E2 主体。设备矩阵和 IPTV 紧随其后。
