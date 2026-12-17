# 对话 17｜闲鱼细分市场验证台：证据阶梯与手动抽样

> 来源对话：Grok「闲鱼品类市场调研与细分机会」。用户想让 Grok 用自己已登录的闲鱼账号，调研显示器、平板、数码配件、家具、办公用品、摆摊设备、设计服务 7 类，逐条记录型号、成色、价格、日期、地区、交付方式、评价、竞争和已售证据，并且要求严格区分挂牌价、想要人数、评价、已售标识和真实成交金额；不联系卖家、不下单、不发布、不收集联系方式；最后给出 20 个细分并附证据链接。Grok 回复说网页版登录后弹出「非法访问」拦截，它改用搜索引擎收录的闲鱼页面整理了 20 个细分，但证据链接只写成「goofish.com/item」，没有完整网址。本站所有来自对话的价格、想要人数都是 **来源：用户 Grok 对话，未独立核验**。本站没有访问闲鱼，也没有补充任何价格或销量。

## 01 方案

### 专家 4 问

1. **用户真正要的是什么？** 不是一份 20 行的清单，而是「哪个细分我投入小、能卖得动」的判断。判断要靠证据，而对话交出来的是 0 条可打开的链接。所以最有用的东西是一套能自己补证据、并且不会把「想要」误当「成交」的流程。
2. **对话里的证据到了哪一级？** 把信号从弱到强排成 7 级：挂牌价 → 想要人数 → 卖家信用 → 卖家宣称销量 → 状态标识（卖掉了 / 已下架）→ 公开评价文字 → 真实成交金额。20 个细分里最高只到第 5 级（S02、S04、S08 提到了「卖掉了」或已售），没有一个到「评价文字」或「成交金额」。S20 连价格都没有。
3. **合规边界在哪？** 用户自己划了线：不联系、不下单、不发布、不收集联系方式。再加两条：不绕过平台的反爬拦截（Grok 碰到的「非法访问」就是边界），不批量抓取。所以工具只做「你自己看、你自己记」，并且在录入时拦下疑似手机号、微信号、QQ 号。
4. **怎么知道一个细分值得做？** 同一细分抽样 ≥ 8 条（建议值），看「卖掉了」占比、评价数、卖家是否多件同类持续在售、价格是否集中。想要人数高只能说明有人感兴趣，也可能说明竞争者多。

### 重写后的需求（①–⑤）

① **用户和触发点**：想在闲鱼做个人副业、手里没有本钱压库存的人；触发点是「看到某类东西好像很多人想要，想知道是不是真的能卖」。（推断）

② **MVP**：本站验证台。A 看板：对话里的 20 个细分，标出每个停在证据阶梯第几级、可打开链接数（都是 0）；B 抽样录入：12 个字段，挂牌价、想要人数、状态、评价数分开记，只收 goofish.com 链接，拦截联系方式，标题里的二手暗语会提示；C 按细分汇总：挂牌价中位数、价格离散度、「卖掉了」占比、已下架不计成交、证据完整度、建议结论（待抽样 / 弱信号 / 值得深挖 / 证据较充分），阈值可调；D 导入导出 CSV / JSON。数据只存在本机浏览器。

③ **定价阶梯（建议值）**：工具免费；¥19 「抽样模板 + 7 类品类检查清单」；¥99 一个细分的抽样复核（用户提供自己抽的样本表，帮看结论是否站得住）。都是建议值，未验证。

④ **7 天验证**：D1 从看板挑 3 个细分（建议从对话列为高优先、但证据只到 L2–L3 的开始，比如 S01 便携屏、S06 耳机补配、S07 固态硬盘）；D2–D4 每天在自己账号里手动看，每个细分记 ≥ 8 条；D5 看汇总，淘汰「弱信号」；D6 对「值得深挖」的细分再补 8 条，重点记评价数和卖家多件在售；D7 决定是否小批量试卖。阈值（建议值）：「卖掉了」占比 ≥ 25%、评价数中位数 ≥ 3、多件在售卖家 ≥ 30%、留了链接的样本 ≥ 80% 才算证据较充分。

⑤ **标题、展示结构、风险**：标题「闲鱼细分市场验证台」；首屏先说清「对话没能进入闲鱼」，再是看板和录入；最大风险是「卖掉了」标识可能是卖家自己标的，所以结论只决定「要不要继续抽样」，不决定「能赚多少」。

## 02 年薪四档的 AI 思维（推断）

| 档位 | 怎么用 AI 做这件事 | 评估闭环 | 对抗检查 | 目标函数 |
|---|---|---|---|---|
| 30–80w | 让 AI 列出「闲鱼上好卖的东西」 | 看清单读起来顺不顺 | 无 | 清单长度 |
| 100–300w | 给 AI 固定字段表，要求每条附链接；人工抽查 | 每周抽 5 条链接能否打开、价格是否对得上 | 问「这个想要人数是成交吗」 | 有链接的条目占比 |
| 500w–千万 | 把证据分级写成规则：AI 只能整理，结论由抽样数据算；每个细分记录「证据停在哪一级」 | 每个细分的判断在 2 周后回看：真的卖出去了吗，误判率多少 | 专门找反例：同细分「已下架」多、价格离散大、卖家单件偶发 | 误判率 × 投入成本最小 |
| 上亿 | 把「验证细分」做成可复制的流程和数据资产：不同城市、不同品类、不同时间的抽样可比较 | 用真实试卖结果回校阈值 | 平台规则、反爬、数据伪造（刷想要、假已售）都当作攻击面 | 可复用的验证准确度 |

以上全部是推断，用来说明「同一件事，差别在评估闭环和对抗检查有多硬」。

## 03 GitHub 仓库调研

查询时间 2026-12-17（上海时间），每个仓库都用 GitHub 接口读了默认分支最新提交和许可证文件，调用包在 flock /tmp/sidebiz-github.lock 内串行。★ 为查询时的数字。评分：适配 40 / 协同 30 / 追踪恢复 20 / 维护许可 10，评分是编者判断。

| # | 仓库 | ★ | 许可 | 最新提交 | 适配 | 协同 | 追踪 | 维护 | 总分 | 状态 | 可借机制 | 说明 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | [simonw/datasette](https://github.com/simonw/datasette) | 11,823 | Apache-2.0 | 1b5acfa 2026-12-16 | 28 | 26 | 16 | 10 | **80** | 实测通过 | 把 CSV 变成可查询、可分享的只读数据站，自带 JSON API | t3：25 条虚构样本导入 SQLite 后按细分聚合 |
| 2 | [Domainsun/awesome-chinese-secondhand-slang](https://github.com/Domainsun/awesome-chinese-secondhand-slang) | 946 | MIT | 8497083 2026-10-19 | 34 | 24 | 12 | 9 | **79** | 实测通过 | 二手黑话 / 成色暗语词典，带买家建议和风险等级 | t3：149 条 / 5,082 个变体 / 27 类；只用成色类 |
| 3 | [Usagi-org/ai-goofish-monitor](https://github.com/Usagi-org/ai-goofish-monitor) | 22,355 | MIT | 7b9f9e5 2026-12-13 | 36 | 20 | 14 | 8 | **78** | 实测受限 | Playwright + AI 定时监控闲鱼关键词 | 需要闲鱼登录态和 AI 接口密钥，属自动访问，未运行 |
| 4 | [frictionlessdata/frictionless-py](https://github.com/frictionlessdata/frictionless-py) | 864 | MIT | a89290d 2026-11-24 | 26 | 24 | 16 | 9 | **75** | 实测通过 | 给表格定 schema 并校验 | t3 附加：示例表 12 字段 25 行 0 错误 |
| 5 | [ArchiveBox/ArchiveBox](https://github.com/ArchiveBox/ArchiveBox) | 29,226 | MIT | 81a9c9a 2026-12-17 | 26 | 22 | 16 | 9 | **73** | 源码或文档可见 | 网页证据快照（HTML / PDF / 截图） | 最值得移植：证据快照 |
| 6 | [dgtlmoon/changedetection.io](https://github.com/dgtlmoon/changedetection.io) | 36,476 | Apache-2.0 | 6d7089f 2026-12-16 | 24 | 22 | 16 | 10 | **72** | 源码或文档可见 | 网页变化监测 | 只适合监测自己有权访问的页面 |
| 7 | [simonw/sqlite-utils](https://github.com/simonw/sqlite-utils) | 2,292 | Apache-2.0 | ede1f8f 2026-12-14 | 22 | 24 | 14 | 10 | **70** | 实测通过 | CSV 一行命令进 SQLite | t3 中与 datasette 一起用 |
| 8 | [OpenRefine/OpenRefine](https://github.com/OpenRefine/OpenRefine) | 12,235 | BSD-3-Clause | 40ebddc 2026-12-15 | 24 | 22 | 12 | 10 | **68** | 源码或文档可见 | 聚类清洗不一致的型号名 | 100× 时做型号标准化 |
| 9 | [fancyboi999/goofish-cli](https://github.com/fancyboi999/goofish-cli) | 574 | Apache-2.0 | 2cfc679 2026-12-14 | 30 | 18 | 12 | 7 | **67** | 源码或文档可见 | 闲鱼命令行 / MCP 自动化 | 需要登录态，涉及平台规则，未运行 |
| 10 | [great-expectations/great_expectations](https://github.com/great-expectations/great_expectations) | 11,992 | Apache-2.0（仓库已迁到 fivetran/great_expectations） | 8af0e83 2026-12-15 | 20 | 22 | 14 | 9 | **65** | 源码或文档可见 | 数据质量断言 | 比 frictionless 重 |
| 11 | [duckdb/duckdb](https://github.com/duckdb/duckdb) | 44,044 | MIT | 91843ab 2026-12-16 | 18 | 22 | 14 | 10 | **64** | 源码或文档可见 | 本地分析型 SQL | 样本上万时用 |
| 12 | [pandas-dev/pandas](https://github.com/pandas-dev/pandas) | 50,800 | BSD-3-Clause | 3260ed1 2026-12-17 | 18 | 22 | 12 | 10 | **62** | 源码或文档可见 | 表格分析 |  |
| 13 | [microsoft/playwright](https://github.com/microsoft/playwright) | 102,712 | Apache-2.0 | d4b2d94 2026-12-17 | 14 | 22 | 16 | 10 | **62** | 源码或文档可见 | 浏览器自动化 | 本站只用它测自己的页面 |
| 14 | [streamlit/streamlit](https://github.com/streamlit/streamlit) | 46,802 | Apache-2.0 | 95e35ac 2026-12-17 | 16 | 22 | 12 | 10 | **60** | 源码或文档可见 | Python 快速做数据小应用 |  |
| 15 | [webrecorder/browsertrix-crawler](https://github.com/webrecorder/browsertrix-crawler) | 1,217 | AGPL-3.0 | 09aa8fe 2026-12-11 | 18 | 20 | 14 | 6 | **58** | 源码或文档可见 | 高保真网页归档爬虫 | AGPL；批量爬取不符合本方向边界 |
| 16 | [apache/echarts](https://github.com/apache/echarts) | 67,970 | Apache-2.0 | 51b1f21 2026-12-15 | 16 | 20 | 10 | 10 | **56** | 源码或文档可见 | 图表 |  |
| 17 | [metabase/metabase](https://github.com/metabase/metabase) | 50,977 | AGPL-3.0（主体，见 LICENSE-AGPL.txt）+ 企业版目录另授权 | c48e07f 2026-12-17 | 16 | 20 | 12 | 6 | **54** | 源码或文档可见 | 自助 BI | 多人协作时才需要 |
| 18 | [shaxiu/XianyuAutoAgent](https://github.com/shaxiu/XianyuAutoAgent) | 10,069 | GPL-3.0 | 540bbc2 2026-06-10 | 10 | 14 | 10 | 5 | **39** | 源码或文档可见 | 闲鱼自动客服机器人 | 反面例子：自动对话与「不联系」冲突 |

> 第 6 轮改版撤下了每仓一张的 SVG 评分卡和三分支图（与「证据」主题无关的装饰），仓库信息改由首页的评分条列表呈现。

### Top 3 实测

1. **simonw/datasette（+ sqlite-utils）— 实测通过**。命令：python3 -m venv v && v/bin/pip install datasette sqlite-utils && sh trials/t3_datasette.sh。把 25 条虚构样本导入 SQLite，用 Datasette 的 JSON 接口按细分聚合：S01 共 9 条、平均挂牌价 1012 元、卖掉了 3 条；S06 共 8 条、平均挂牌价 26 元、卖掉了 3 条；S09 共 8 条、平均挂牌价 270 元、卖掉了 0 条。数据是虚构的，只证明「导出的 CSV 可以直接进数据库查询」。版本 datasette 0.65.7。
2. **Domainsun/awesome-chinese-secondhand-slang — 实测通过**。命令：git clone --depth 1 https://github.com/Domainsun/awesome-chinese-secondhand-slang.git slang && python3 trials/t3_slang.py。读 data/slang-dictionary.json：149 条、5082 个变体、27 个类别，和本方向品类相关的 20 条。README 里自报的数字前后不一致（4,476+ / 4,569+ / 徽章 5,082,569+），以实测为准。该仓库也收录「规避平台审核」类条目，本站只取 condition-slang 类 7 条做验货提示。
3. **Usagi-org/ai-goofish-monitor — 实测受限**。原因：它要用闲鱼登录态（cookie）和 AI 接口密钥，用 Playwright 定时自动访问闲鱼。按规范本站不读取或使用任何 cookie / 密钥，也不自动访问闲鱼，所以没运行。若你自己决定试用，可复制命令（官方 README 方式）：git clone https://github.com/Usagi-org/ai-goofish-monitor.git && cd ai-goofish-monitor && cp .env.example .env（自己填写，勿外传）&& docker compose up -d。请先确认符合闲鱼用户协议。
附加：**frictionless-py — 实测通过**。frictionless validate demo-samples.csv：通过，12 个字段、25 行、0 个错误。第一次运行报「path is not safe」（frictionless 默认拒绝上级目录路径），改为先复制到当前目录再校验。版本 5.21.0。

### 闲鱼生态里的 14 个仓库（2026-12-18 快照）

按星标排列。这一组只读了元数据和仓库自己的简介，**全部未运行**。数据在 `data/repos-snapshot.tsv` / `data/repos.js`。

| # | 仓库 | ★ | 许可 | 最近推送 | 类型 | 与本站边界的关系 |
|---|---|---|---|---|---|---|
| 1 | [Usagi-org/ai-goofish-monitor](https://github.com/Usagi-org/ai-goofish-monitor) | 22,384 | MIT | 2026-12-13 | 自动访问 | 用登录态定时监控闲鱼。按本站边界不运行。 |
| 2 | [shaxiu/XianyuAutoAgent](https://github.com/shaxiu/XianyuAutoAgent) | 10,072 | GPL-3.0 | 2026-06-10 | 自动客服 | 自动回复买家。和「不联系」直接冲突，只作为反面例子。 |
| 3 | [zhinianboke/xianyu-auto-reply](https://github.com/zhinianboke/xianyu-auto-reply) | 8,712 | AGPL-3.0 | 2026-12-15 | 自动客服 | 自动回复与议价。同上。 |
| 4 | [GuDong2003/xianyu-auto-reply-fix](https://github.com/GuDong2003/xianyu-auto-reply-fix) | 3,206 | AGPL-3.0 | 2026-12-17 | 自动客服 | 多账号自动回复、自动发货确认。同上。 |
| 5 | [Christ9038/Ydisks-Xianyu-Helper](https://github.com/Christ9038/Ydisks-Xianyu-Helper) | 2,713 | Apache-2.0 | 2026-12-16 | 自动发货 | 多账号自动发货与消息回复。同上。 |
| 6 | [cv-cat/XianYuApis](https://github.com/cv-cat/XianYuApis) | 1,855 | 无 | 2026-08-18 | 接口逆向 | 闲鱼算法与接口逆向。涉及平台规则，不采用。 |
| 7 | [23Star/xianyu-super-butler](https://github.com/23Star/xianyu-super-butler) | 1,630 | AGPL-3.0 | 2026-12-17 | 自动发货 / 养号 | 自动发货、评价、擦亮等。同上。 |
| 8 | [Domainsun/awesome-chinese-secondhand-slang](https://github.com/Domainsun/awesome-chinese-secondhand-slang) | 946 | MIT | 2026-10-19 | 暗语词典 | 只取成色类 7 条做验货提示，已用于录入表单。 |
| 9 | [superboyyy/xianyu_spider](https://github.com/superboyyy/xianyu_spider) | 941 | 无 | 2026-09-18 | 爬虫 | 商品搜索接口与并发抓取。和「不批量抓取」冲突。 |
| 10 | [pbeenigg/LittleCrawler](https://github.com/pbeenigg/LittleCrawler) | 765 | MIT | 2026-08-09 | 多平台抓取 | 抓取小红书、知乎、闲鱼公开信息。同上。 |
| 11 | [achun1107/xianyu-auto-listing](https://github.com/achun1107/xianyu-auto-listing) | 725 | 无 | 2026-12-02 | 自动上架 | 一句指令自动出图并发布。和「不发布」冲突。 |
| 12 | [chemmhi/FishAgent](https://github.com/chemmhi/FishAgent) | 722 | AGPL-3.0 | 2026-12-17 | 卖家运营自动化 | AI 客服、商品与订单管理、卡密发货。同上。 |
| 13 | [cv-cat/catbus](https://github.com/cv-cat/catbus) | 719 | MIT | 2026-12-16 | 多平台命令行 | 一个命令操作多个内容平台。涉及各平台规则，未运行。 |
| 14 | [fancyboi999/goofish-cli](https://github.com/fancyboi999/goofish-cli) | 579 | Apache-2.0 | 2026-12-14 | 自动化 CLI / MCP | 为 AI Agent 提供闲鱼命令行。需要登录态，未运行。 |

### 全球参照（2026-12-18 逐条打开核对）

| 参照 | 页面自己的说法 | 对本站的启发 |
|---|---|---|
| [eBay · Product research（Terapeak）](https://www.ebay.com/help/selling/selling-tools/terapeak-research-and-SEO?id=4853) | 可查「the last 3 years of eBay sales data」，包括平均成交价、成交价区间、售出率（90 天内）和卖出过该商品的卖家数 | 平台把 L5–L7 做成了产品。闲鱼没有公开数据，只能手动抽样 |
| [Yahoo! JAPAN Auctions 落札相場](https://auctions.yahoo.co.jp/closedsearch/closedsearch?p=%E3%83%A2%E3%83%8B%E3%82%BF%E3%83%BC) | 已结束拍卖的落札价格检索，结果页标题「すべての落札相場・落札価格」 | 成交价可检索是成熟二手市场的基本功能 |
| [WatchCount](https://www.watchcount.com/) | 「eBay's Sold Item Prices & Most Popular Live Listings」 | 成交数据公开后，第三方工具才成立 |
| [PriceCharting](https://www.pricecharting.com/) | 「Price Guides for Games, Cards & Comics」 | 成交记录 → 价格指南，和「样本 → 中位数」同一种计算 |
| [GRADE](https://www.gradeworkinggroup.org/) | 2000 年成立的证据分级工作组，先给证据确定性分级、再给推荐强度 | 证据阶梯的思路来源 |
| [The Mom Test](https://momtestbook.com/) | 别问「你会买吗」，看对方已经做了什么 | 「想要 ≠ 成交」是同一个坑 |

GitHub 上的同类项目：[driscoll42/ebayMarketAnalyzer](https://github.com/driscoll42/ebayMarketAnalyzer)（278 ★，抓 eBay 已成交列表算均价 / 中位数，2022 年 12 月后未更新，无许可证）、[MaxKmet/idea-validation-agents](https://github.com/MaxKmet/idea-validation-agents)（538 ★，MIT，AI 当风险分析师做想法验证）。只读简介，未运行。

### 最值得移植的机制

**ArchiveBox 的「证据快照」**：每条样本不只存链接，还存抓取时间和页面快照，链接失效后还能回看当时看到的价格和状态。对话的问题正是证据链接丢了。下一步可以在录入时让用户手动保存页面截图或 PDF（不自动抓取），样本表里加「快照文件名 + 记录时间」两列。

其次是 **frictionless 的表结构校验**：样本表有固定字段和类型，导入前先校验（本站已做了简单版，t3 里用 frictionless 校验了示例表 12 个字段、25 行、0 错误）。

反面例子：**XianyuAutoAgent** 是自动回复买家的客服机器人，和「不联系卖家、不自动化」相冲突，只列出来说明不该走的方向；**ai-goofish-monitor** 和 **goofish-cli** 需要登录态自动访问闲鱼，涉及平台规则，本站不运行。

## 04 第一性原理 7 问

1. **「有市场」最底层是什么？** 有人在某个价格上真的付了钱，而且不止一次。
2. **公开页面能看到「付钱」吗？** 基本看不到成交金额。能看到的最接近的是「卖掉了」标识和买家评价。
3. **想要人数代表什么？** 点了收藏或「想要」的人数。可能是潜在买家，也可能是同行在看价格。它和成交之间没有稳定换算。
4. **最小的可信样本是什么？** 同一细分、同一时段、同一成色档的若干条在售与已售记录。8 条是建议值，不是统计意义上的充分。
5. **我手里真正的约束是什么？** 不能自动抓、不能联系、个人时间有限。所以要能「一天记 10 条、10 分钟看结论」。
6. **对话最大的缺口是什么？** 证据链接没保存。没有链接，所有数字都无法回查。
7. **什么会让结论翻转？** 「卖掉了」是卖家自标的、评价是刷的、价格离散极大（说明不是一个市场）。工具把这些单列出来，不合成一个分数。

**结论行动**：先不相信清单，相信抽样。用验证台从 3 个细分开始，每个记满 8 条带链接的样本，第 5 天看汇总再决定是否继续。所有对话数字保留「未独立核验」标注，直到你自己的样本替代它们。

## 05 网站与工具

- 交互工具：本页顶部「验证台」（A 看板 / B 录入 / C 汇总 / D 导入导出），代码在 lib/niche-core.js 和 app.js，零依赖，数据存 localStorage。
- 20 个细分数据：data/segments.js，全部转录自对话并带来源标注。
- 成色暗语：data/condition-slang.js，摘自 awesome-chinese-secondhand-slang（MIT）condition-slang 类 7 条，只用于提示买家验货。该仓库还收录了「规避平台审核」类条目，本站不采用。
- 虚构示例：samples/demo-samples.csv，25 条，型号写成「示例A/B/C」，不代表真实市场。
- 数据快照：`data/repos.js`（可借机制 18 / 闲鱼生态 14 / 全球同类 2）、`data/design-systems.js`（GitHub 星标前 50 的设计系统与组件库），由 `trials/fetch_repos.sh`、`trials/fetch_design_systems.sh`、`trials/build_data.mjs` 生成。
- 视觉风格（第 6 轮）：Apple 发布会「便当格」——纯黑首屏，白、米白、黑色块交替，卡片只有 1px 发丝线，单一交互蓝。令牌与动效取值全部来自 GitHub 上的头部设计系统源码，列在首页「设计参照」和第 11 节。
- 无插图、无网络字体、无第三方脚本；页面可视化全部由 HTML / CSS / 内联 SVG 画出。

## 06 100 倍放大（只分析，不改代码）

| 放大的东西 | 1× 现在 | 100× 时会出什么问题 | 该怎么准备 |
|---|---|---|---|
| 样本量 | 几十条，localStorage | 几千条后浏览器存储上限约 5MB，表格渲染变慢 | 换 IndexedDB 或 SQLite（t3 已验证 sqlite-utils + Datasette 能直接吃导出的 CSV） |
| 用户数 | 1 人 | 多人抽同一细分，样本重复 | 用商品链接里的 id 去重 |
| 细分数 | 20 | 2000 个细分，人工命名不一致 | 品类树 + 型号标准化（OpenRefine 式聚类） |
| 时间跨度 | 一周 | 价格随季节和新品发布漂移 | 每条样本带记录日期，汇总按周切片 |
| 证据 | 链接 | 链接大量失效 | 证据快照（ArchiveBox 机制），人工保存 |
| 平台规则 | 手动查看 | 有人想自动化 | 明确不做自动抓取；规则变更时首页公告 |
| 数据伪造 | 不考虑 | 刷想要、假已售 | 价格离散度、卖家多件在售、评价文字作交叉检查 |
| 付费 | 无 | 有人为结论付费 | 结论只写「是否继续抽样」，不承诺收益 |

## 07 20 项风险（对照 HMI 主线）

用户主线是从游戏交互设计转向汽车 HMI / 智能座舱。这个站是副业验证工具，下面检查它和主线的冲突与可复用点。

| # | 风险 | 对 HMI 主线的影响 | 处理 |
|---|---|---|---|
| 1 | 时间被抽样吃掉 | 挤占作品集时间 | 每天上限 30 分钟（建议值） |
| 2 | 闲鱼副业和求职形象不搭 | 面试官看到可能疑惑 | 作品集只展示「证据分级 + 表单设计」，不展示买卖 |
| 3 | 触碰平台规则 | 账号风险 | 只手动查看，不自动化 |
| 4 | 误把想要当成交 | 决策失误 | 工具里分开字段，已下架不计成交 |
| 5 | 记录了他人隐私 | 法律与声誉 | 不录昵称和联系方式，表单拦截 |
| 6 | 对话数据被当事实引用 | 误导 | 每条带来源标注 |
| 7 | 示例数据被当真 | 误导 | 型号写「示例」，页面标虚构 |
| 8 | 样本太少就下结论 | 误判 | 少于 8 条一律「待抽样」 |
| 9 | 阈值拍脑袋 | 误判 | 标建议值、可调、2 周后回校 |
| 10 | 只看显示器类 | 和 HMI 显示屏知识混淆 | 不混；但显示器参数知识对座舱屏有帮助（推断） |
| 11 | 工具不维护 | 资产贬值 | 零依赖，静态站 |
| 12 | 浏览器换了数据丢 | 白干 | 每次结束导出 CSV |
| 13 | 品类太散 | 精力分散 | 一次最多 3 个细分 |
| 14 | 被认为是爬虫工具 | 声誉 | 首页写明不抓取 |
| 15 | 交互设计能力没体现 | 作品集价值低 | 把「证据阶梯」作为信息设计案例写一页复盘（可复用到座舱告警分级） |
| 16 | 中文暗语词表含规避审核条目 | 合规 | 只用成色类 7 条 |
| 17 | 移动端难录入 | 实际不用 | 已测 390px 无横向溢出；表单单列 |
| 18 | 结论被当投资建议 | 责任 | 结论只决定是否继续抽样 |
| 19 | 链接域名被伪造 | 钓鱼 | 只收 goofish.com |
| 20 | 和 HMI 学习无关的副业持续扩大 | 主线偏航 | 每月复盘一次，主线优先 |

## 08 心智模型

1. **证据阶梯**：信号分级，弱信号不能当强信号用。
2. **幸存者偏差**：搜索引擎收录的是热门页面，冷门成交看不到。
3. **代理指标陷阱**：想要人数是代理，不是目标。
4. **基率**：先问这个品类整体有多少在售，再看单条想要。
5. **样本量与方差**：8 条只够排除明显不行的。
6. **中位数优于均值**：二手价格有极端值。
7. **离散度**：价格太散说明不是同一个市场。
8. **竞争即证据**：多个卖家持续在售同类，说明有人赚到钱（推断）。
9. **反事实**：「已下架」可能是没卖掉。
10. **最小可行验证**：先手动，后工具。
11. **可证伪**：每个结论写清什么数据会推翻它。
12. **机会成本**：抽样时间换作品集时间。
13. **边际成本**：个人副业要看每单耗时。
14. **规则即约束**：平台规则是硬约束，不是障碍。
15. **数据血缘**：每个数字都要能回到来源。
16. **古德哈特定律**：盯着想要数，卖家就会刷想要。
17. **先验更新**：对话给先验，抽样给似然。
18. **一页纸决策**：汇总一屏看完。
19. **逆向思维**：先找「这个细分为什么做不成」。
20. **飞轮**：样本越多阈值越准，但只在真实试卖结果回流时成立。

额外模型：**信息架构里的「置信标签」**——每个数字旁边写来源和级别。这和座舱里「告警分级 + 来源可追溯」的设计是同一个思路（推断），可以写进 HMI 作品集。

## 09 6 轮去 AI 味

每轮修的都是做的过程中实际发现的问题，详见 [iterations/ROUND_LOG.md](iterations/ROUND_LOG.md)。

- R1：S01 便携屏被算到证据第 5 级「状态标识」，把「已下架」当成了成交证据
- R2：虚构示例太少（每个细分 3–4 条），载入后全部显示「待抽样」，看不出判定规则的差别
- R3：手机上整页横向溢出到 406px
- R4：frictionless 校验示例表时报「path is not safe」，第一次的 t3 结果是假失败
- R5：虚构示例里 S01、S06 一条链接都没留，汇总却盖了「证据较充分」的章，和页面反复强调的「没有链接就无法回查」自相矛盾
- R6：整站的 AI 味——快递面单拟物（2px 黑边框、胶带黄导航、条码、红章）+ 3 张 AI 生成插图（344KB 内嵌 base64）+ 12,971px 长的文字墙；换成 Apple 发布会「便当格」，插图换成数据图（证据阶梯楼梯图、共享对数价格条、阈值圆环、价格散点带），表格拆成可扫读的卡片

## 10 验证 {#verify}

| 检查 | 结果 | 记录 |
|---|---|---|
| t1 核心单元 + 页面端到端（本地 Chromium） | 59/59 | trials/t1_result.json |
| t1 页面端到端（线上 GitHub Pages） | 59/59 | trials/t1_live_result.json |
| t3 Top 3 实测 | datasette 实测通过 / 暗语词典 实测通过 / ai-goofish-monitor 实测受限；frictionless 附加实测通过 | trials/t3_*_result.json |
| t5 页面检查（本地）：axe WCAG 2.1 / 2.2 AA 违规 0；390 / 480 / 734 / 768 / 1024 / 1068 / 1280 / 1440 八个宽度横向溢出 无；脚本错误 0；对外请求 0 | 通过 | trials/t5_result.json |
| t5 页面检查（线上）：axe 违规 0；八个宽度无横向溢出；脚本错误 0；对外请求 0 | 通过 | trials/t5_live_result.json |
| t6 设计检查（线上） | 9/9 通过（对比度最低 4.59；外链 97/97） | trials/t6_live_result.json |
| t6 设计检查（本地）：文字对比度 1,842 处最低 4.59；过渡只动 8 个非重排属性、最长 600ms；无 CSS 关键帧动画；减少动态效果下时长为 0；390px 下 79 个触控目标均 ≥ 44px；外链 97 条全部可达 | 9/9 通过 | trials/t6_result.json |
| curl HEAD 全部文件 | 46/46 返回 200 | trials/head_check.txt |

## 11 设计参照（第 6 轮改版）

- **风格来源**：appleslides.com 的「近黑画布 + 便当格卡片 + 系统字体」；Apple DESIGN.md（VoltAgent/awesome-design-md 收录，MIT）的颜色、字体阶梯、圆角、间距、组件规则；Apple HIG · Typography / Motion。
- **动效令牌**：四档时长 100 / 150 / 250 / 400ms（圆环 600ms）、三条缓动 `cubic-bezier(0.1,0.9,0.2,1)` / `cubic-bezier(0.9,0.1,1,0.2)` / `cubic-bezier(0.33,0,0.67,1)`，取自 Fluent 的 curveDecelerateMax / curveAccelerateMax / curveEasyEase；时长档位参照 Fluent durations.ts 与 Polaris motion.ts，并收窄到四档。
- **组件库做法**：Headless UI / Radix Primitives / Base UI 的「行为与样式分层」；每个控件定义 hover、active、focus-visible、disabled、empty、error；按下 `scale(0.95)`，聚焦 2px 实线环 + 2px 偏移。
- **不透明度与阴影**：卡片不加阴影，只用 1px 发丝线；层次靠白 / 米白 / 黑交替，色块本身就是分隔。
- **GitHub 星标前 50 的设计系统与组件库**：完整表在 `data/design-systems.tsv` 与首页「设计参照」；品牌规范排名偏低（Carbon 第 49、FAST 第 50，Polaris / Lightning / Orbit / TDesign 未进前 50），所以令牌取材不只取前 50。
- **验证**：t5（axe 0 违规、八宽度无溢出）、t6（对比度、动效属性、减少动态效果、触控目标、外链）全部通过，见第 10 节。

## 需要你本人确认

- 对话里的 20 个细分和数字都没核验过，用之前请用验证台自己抽样。
- 如果你决定去闲鱼抽样，请只在你自己的账号里手动查看，并自己确认符合闲鱼的用户协议。
- ai-goofish-monitor 和 goofish-cli 需要登录态自动访问闲鱼，本站没有运行；要不要用由你决定。
