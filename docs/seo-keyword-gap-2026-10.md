# SEO 关键词缺口分析（2026-10-29，DataForSEO）

## 0. 结论

- 站点现状：**207 个页面**（windows 82 / server 62 / hardware 56 / downloads 5），域名 **0 个排名关键词**，没有任何自然流量基线。
- 因此本次不做「排名优化」，只做**从零选词**：找「有量、低难度、SERP 里有论坛/零售商、我们能写出更好答案」的词。
- 结论：**12 个关键词簇、约 58 万月搜索量**值得落地，其中 **6 个词难度 ≤ 10**（新站三个月内可进前 20）。
- 明确放弃：`windows 11`（KD 75 / 36.8 万）、`windows 11 download`（KD 63 / 13.5 万，微软自有）、以及一切灰色激活词。

## 1. 方法与口径

| 项 | 值 |
|---|---|
| 工具 | DataForSEO Labs + SERP（`keywords_for_site`, `keyword_ideas`, `bulk_keyword_difficulty`, `serp/google/organic/live/advanced`, `keyword_overview`） |
| 市场 | United States / en（主站英文区） |
| 竞品样本 | pureinfotech.com、elevenforum.com、winaero.com、minitool.com（合计 2000 条 Windows 相关词） |
| 候选池 | 1108 个去重词（KD ≤ 40、量 ≥ 300），再与 207 个页面标题/描述做 token 匹配，分 COVERED / PARTIAL / GAP |
| 匹配结果 | COVERED 261 / PARTIAL 228 / **GAP 202** |
| 中文市场 | Google Ads 接口对 `location_name: China` + `language_code: zh` 返回字段错误，**中文侧无可靠 Google 量**，本报告的中文判断基于英文结论 + 词形，不虚构数字 |

## 2. 值得落地的 12 个词簇

> 评分口径：机会分 = √量 × 100 ÷ (KD + 12)，即「量够大、难度够低」优先。SERP 一栏记录的是我实测的前 10 名构成。

| # | 目标词 | 月量 | KD | SERP 现状 | 我们的动作 |
|---|---|---|---|---|---|
| 1 | **screenshot on windows**（+ `windows 11 screenshot shortcut` 1.3k） | 165,000 | 21 | malwarebytes / learn / cnet / techsmith / youtube | **新建**：`windows/customise/screenshot`（截图的 6 种方式、剪贴板、录屏边界） |
| 2 | **windows 11 installation assistant** + **windows 11 update assistant** | 74,000 + 12,100 | 7 / 7 | 微软自有 + 下载站 | **新建**：`windows/install/assistant`（助手 vs ISO vs 就地升级，什么时候用哪个） |
| 3 | **windows 11 iso** | 49,500 | 31 | 下载站、微软 | **改写/新增**：`install/iso` 补 ISO 直链政策、校验、与 26H2 版本对应 |
| 4 | **dell command update** | 33,100 | **2** | 戴尔自有 | **新建**：`hardware/build/firmware-vendors`（Dell Command / HP Image Assistant / ASUS EZ Flash 三条路径） |
| 5 | **windows disk cleanup** | 22,200 | 18 | 教程站 | **改写**：`files/storage-sense` 增加「磁盘清理（cleanmgr）逐项」小节并调标题 |
| 6 | **mini itx case**（+ `mini itx motherboard` 8.1k） | 18,100 | 8 | 电商、评测 | **新建**：`hardware/build/mini-itx`（SFF 的取舍：散热、显卡长度、SFX 电源） |
| 7 | **windows memory diagnostic tool** | 14,800 | 10 | reddit / 微软 / crucial / memtest86 | **新建**：`hardware/diag/memory-diagnostic`（mdsched 怎么读、什么时候该上 MemTest86） |
| 8 | **windows 11 home vs pro** + **windows home vs pro** | 14,800 + 4,400 | 12 / 5 | **tiktok / reddit / bestbuy / royalcdkeys** | **新建**：`windows/start/home-vs-pro`（功能差、BitLocker/组策略/远程桌面/上限，明确不卖密钥） |
| 9 | **asus bios update** + **hp bios update** | 12,100 + 6,600 | 4 / 8 | 厂商支持页 | 并入 #4 的厂商固件页（三厂商一节一个） |
| 10 | **windows 11 update**（长尾载体） | 18,100 | 40 | 微软 + 新闻站 | 不新建，用 `fixes/update-stuck` 与 `update/insider` 内链承接 |
| 11 | **windows 11 activation** | 无 KD 数据 | — | 灰色站主导 | **新建但不做“激活教程”**：`windows/security/activation` 讲数字许可证/硬件变更/换了主板怎么办，明确不碰 KMS |
| 12 | **horizontal lines on monitor / monitor no signal** | 60,500（合并簇） | 0–unknown | 论坛、问答 | **新建**：`hardware/diag/display-faults`（先分线材/端口/面板/驱动四层） |

合计可寻址量：**≈ 581,000/月**（不含 #11、#12 的未标定部分）。

## 3. 优先级：先做哪三个

| 顺序 | 词 | 理由 |
|---|---|---|
| 1 | `windows 11 home vs pro` | KD 12、量 1.9 万、**SERP 里是 TikTok/BestBuy/灰key站**——一个诚实的功能对照表就能进前 5 |
| 2 | `windows memory diagnostic tool` | KD 10、量 1.5 万、SERP 被 Reddit 和内存厂商占着，缺「怎么读结果」的实操 |
| 3 | `dell command update` + 三厂商固件 | KD 2–8、量 5.2 万、我们已有 `hardware/build/firmware-updates` 打底，扩成厂商版几乎零成本 |

## 4. 不追的词（以及为什么）

| 词 | 量 | KD | 原因 |
|---|---|---|---|
| windows 11 | 368,000 | 75 | 微软+维基+新闻站垄断，新站无胜算 |
| windows 11 download / iso 下载 | 135,000 | 63 | 微软自有 + 下载站，且我们不做镜像分发 |
| windows 11 pro product key | 8,100 | 12 | 商业意图指向灰市密钥，违反编辑政策 |
| windows update white screen 等「白屏」簇 | 165,000 | unknown | 意图极混杂（登录/更新/驱动都能白屏），先靠 `fixes/update-stuck` 承接 |
| makemkv / 激活工具类 | — | 1–2 | 盗版工具，永久排除 |

## 5. 中文侧怎么做

Google 无中国区可靠量，因此**不按量选词，按结构对齐**：上述 12 个簇逐一给中文页配对应标题（`Win11 截图快捷键`、`Win11 家庭版和专业版区别`、`戴尔 BIOS 更新`、`内存诊断工具怎么用`），优先抢「工具名 + 怎么用/区别」这类百度长尾，而不是与门户站抢「Win11 下载」。

## 6. 二次筛查：9 个未做簇，哪些不用新页

2026-10-29 复查：把剩余 9 个簇逐一对照现有 207 页，按「改标题/补小节 vs 必须新建」分类。

| 簇 | 现有页面 | 判定 | 处理 |
|---|---|---|---|
| windows 11 installation assistant + update assistant | `install/boot-media`（MCT/Rufus/Ventoy） | **补小节** | ✅ 已加「先问一句：你需要介质吗」+ 三工具对照 + aliases |
| windows disk cleanup | `files/storage-sense`（标题已含 Disk Cleanup） | **补小节** | ✅ 已加 `cleanmgr` 双档说明、`/sageset`/`/sagerun`、两项需决策的条目 |
| windows 11 iso | `install/iso`（E2，标题已含 ISO） | 已达标 | 不动 |
| windows 11 update | `fixes/update-stuck` | 已达标（泛词，靠内链） | 不动 |
| screenshot on windows | 无（`gaming/measure` 仅顺带提） | **必须新建** | ✅ `windows/customise/screenshot` |
| monitor no signal / horizontal lines | `display/monitor-choice`（选购，非排障） | **必须新建** | ✅ `hardware/display/display-faults` |
| windows 11 activation | 无（`security/*` 未覆盖激活） | **必须新建** | ✅ `windows/security/activation` |
| mini itx case / motherboard | `homelab/mini-pc-host` 是 PVE 选型，非 SFF 装机 | **必须新建（低优先）** | ✅ `hardware/build/mini-itx` |
| dell/asus/hp bios | 已由 `hardware/build/firmware-vendors` 落地 | 已完成 | — |

结论：9 个簇里 **2 个只需补小节**（已做）、**2 个原本就达标**、**4 个确实要新页**（已全部落地）。行情合计新增 8 页（4 篇 × 中英）。这也修正了第一轮的判断——`install/iso`、`fixes/update-stuck`、`ram/diagnostics` 三处都是「内容已有、标题没蹭词」的假 GAP，说明 token 匹配对标题相似度的依赖偏高。

## 7. 下一步（待批）

1. 先写 3 篇（第 3 节），每篇中英双语 + 侧边栏 + 站内互链，约 6 页。
2. 观察 4 周：有没有进前 50、有没有被收录；没有就说明是站龄问题而不是选词问题。
3. 再放量到 12 个簇（约 24 页），并把 #5、#9、#10 做成「改写现有页」而不是新页，避免内容互食。
