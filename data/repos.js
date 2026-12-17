/* GitHub 仓库元数据快照：2026-12-17 用 GitHub 接口读取星标、许可证、最近推送与简介。只读元数据，未克隆、未运行任何仓库。
   评分（适配 40 / 协同 30 / 追踪恢复 20 / 维护许可 10）是编者判断，见 samples/ranked-repos.json。 */
var REPOS = {
 "at": "2026-12-17",
 "mech": [
  {
   "rank": 1,
   "name": "simonw/datasette",
   "stars": 11823,
   "lic": "Apache-2.0",
   "pushed": "2026-12-16",
   "archived": false,
   "status": "实测通过",
   "score": 80,
   "parts": {
    "fit": 28,
    "col": 26,
    "run": 16,
    "mt": 10
   },
   "mech": "把 CSV 变成可查询、可分享的只读数据站，自带 JSON API",
   "note": "t3：25 条虚构样本导入 SQLite 后按细分聚合",
   "url": "https://github.com/simonw/datasette",
   "desc": "An open source multi-tool for exploring and publishing data"
  },
  {
   "rank": 2,
   "name": "Domainsun/awesome-chinese-secondhand-slang",
   "stars": 946,
   "lic": "MIT",
   "pushed": "2026-10-19",
   "archived": false,
   "status": "实测通过",
   "score": 79,
   "parts": {
    "fit": 34,
    "col": 24,
    "run": 12,
    "mt": 9
   },
   "mech": "二手黑话 / 成色暗语词典，带买家建议和风险等级",
   "note": "t3：149 条 / 5,082 个变体 / 27 类；只用成色类",
   "url": "https://github.com/Domainsun/awesome-chinese-secondhand-slang",
   "desc": "🐟 中国二手交易暗语全书与避坑合规指南 (闲鱼 / 转转 / 小红书 4,476+ 条实战暗号变体、卖家潜台词透视与买家验货防割指南)"
  },
  {
   "rank": 3,
   "name": "Usagi-org/ai-goofish-monitor",
   "stars": 22384,
   "lic": "MIT",
   "pushed": "2026-12-13",
   "archived": false,
   "status": "实测受限",
   "score": 78,
   "parts": {
    "fit": 36,
    "col": 20,
    "run": 14,
    "mt": 8
   },
   "mech": "Playwright + AI 定时监控闲鱼关键词",
   "note": "需要闲鱼登录态和 AI 接口密钥，属自动访问，未运行",
   "url": "https://github.com/Usagi-org/ai-goofish-monitor",
   "desc": "基于 Playwright 和AI实现的闲鱼多任务实时/定时监控与智能分析系统，配备了功能完善的后台管理UI。帮助用户从闲鱼海量商品中，找到心仪产品。商业版请访问 https://mygoofish.com/"
  },
  {
   "rank": 4,
   "name": "frictionlessdata/frictionless-py",
   "stars": 865,
   "lic": "MIT",
   "pushed": "2026-11-24",
   "archived": false,
   "status": "实测通过",
   "score": 75,
   "parts": {
    "fit": 26,
    "col": 24,
    "run": 16,
    "mt": 9
   },
   "mech": "给表格定 schema 并校验",
   "note": "t3 附加：示例表 12 字段 25 行 0 错误",
   "url": "https://github.com/frictionlessdata/frictionless-py",
   "desc": "Data management framework for Python that provides functionality to describe, extract, validate, and transform tabular data"
  },
  {
   "rank": 5,
   "name": "ArchiveBox/ArchiveBox",
   "stars": 29229,
   "lic": "MIT",
   "pushed": "2026-12-17",
   "archived": false,
   "status": "源码或文档可见",
   "score": 73,
   "parts": {
    "fit": 26,
    "col": 22,
    "run": 16,
    "mt": 9
   },
   "mech": "网页证据快照（HTML / PDF / 截图）",
   "note": "最值得移植：证据快照",
   "url": "https://github.com/ArchiveBox/ArchiveBox",
   "desc": "🗃 Open source self-hosted web archiving. Takes URLs/browser history/bookmarks/Pocket/Pinboard/etc., saves HTML, JS, PDFs, media, and more..."
  },
  {
   "rank": 6,
   "name": "dgtlmoon/changedetection.io",
   "stars": 36487,
   "lic": "Apache-2.0",
   "pushed": "2026-12-17",
   "archived": false,
   "status": "源码或文档可见",
   "score": 72,
   "parts": {
    "fit": 24,
    "col": 22,
    "run": 16,
    "mt": 10
   },
   "mech": "网页变化监测",
   "note": "只适合监测自己有权访问的页面",
   "url": "https://github.com/dgtlmoon/changedetection.io",
   "desc": "Best and simplest tool for website change detection, web page monitoring, and website change alerts. Perfect for tracking content changes, price drops, restock "
  },
  {
   "rank": 7,
   "name": "simonw/sqlite-utils",
   "stars": 2292,
   "lic": "Apache-2.0",
   "pushed": "2026-12-14",
   "archived": false,
   "status": "实测通过",
   "score": 70,
   "parts": {
    "fit": 22,
    "col": 24,
    "run": 14,
    "mt": 10
   },
   "mech": "CSV 一行命令进 SQLite",
   "note": "t3 中与 datasette 一起用",
   "url": "https://github.com/simonw/sqlite-utils",
   "desc": "Python CLI utility and library for manipulating SQLite databases"
  },
  {
   "rank": 8,
   "name": "OpenRefine/OpenRefine",
   "stars": 12237,
   "lic": "BSD-3-Clause",
   "pushed": "2026-12-15",
   "archived": false,
   "status": "源码或文档可见",
   "score": 68,
   "parts": {
    "fit": 24,
    "col": 22,
    "run": 12,
    "mt": 10
   },
   "mech": "聚类清洗不一致的型号名",
   "note": "100× 时做型号标准化",
   "url": "https://github.com/OpenRefine/OpenRefine",
   "desc": "OpenRefine is a free, open source power tool for working with messy data and improving it"
  },
  {
   "rank": 9,
   "name": "fancyboi999/goofish-cli",
   "stars": 579,
   "lic": "Apache-2.0",
   "pushed": "2026-12-14",
   "archived": false,
   "status": "源码或文档可见",
   "score": 67,
   "parts": {
    "fit": 30,
    "col": 18,
    "run": 12,
    "mt": 7
   },
   "mech": "闲鱼命令行 / MCP 自动化",
   "note": "需要登录态，涉及平台规则，未运行",
   "url": "https://github.com/fancyboi999/goofish-cli",
   "desc": "闲鱼 CLI · 原生支持 MCP · 为 AI Agent 而生 | Goofish (Xianyu) automation CLI · MCP-ready · Built for AI Agents"
  },
  {
   "rank": 10,
   "name": "great-expectations/great_expectations",
   "stars": 11992,
   "lic": "Apache-2.0（仓库已迁到 fivetran/great_expectations）",
   "pushed": "2026-12-15",
   "archived": false,
   "status": "源码或文档可见",
   "score": 65,
   "parts": {
    "fit": 20,
    "col": 22,
    "run": 14,
    "mt": 9
   },
   "mech": "数据质量断言",
   "note": "比 frictionless 重",
   "url": "https://github.com/great-expectations/great_expectations",
   "desc": ""
  },
  {
   "rank": 11,
   "name": "duckdb/duckdb",
   "stars": 44060,
   "lic": "MIT",
   "pushed": "2026-12-17",
   "archived": false,
   "status": "源码或文档可见",
   "score": 64,
   "parts": {
    "fit": 18,
    "col": 22,
    "run": 14,
    "mt": 10
   },
   "mech": "本地分析型 SQL",
   "note": "样本上万时用",
   "url": "https://github.com/duckdb/duckdb",
   "desc": "DuckDB is a high-performance analytical database system"
  },
  {
   "rank": 12,
   "name": "pandas-dev/pandas",
   "stars": 50807,
   "lic": "BSD-3-Clause",
   "pushed": "2026-12-17",
   "archived": false,
   "status": "源码或文档可见",
   "score": 62,
   "parts": {
    "fit": 18,
    "col": 22,
    "run": 12,
    "mt": 10
   },
   "mech": "表格分析",
   "note": "",
   "url": "https://github.com/pandas-dev/pandas",
   "desc": "Flexible and powerful data analysis / manipulation library for Python, providing labeled data structures similar to R data.frame objects, statistical functions,"
  },
  {
   "rank": 13,
   "name": "microsoft/playwright",
   "stars": 102745,
   "lic": "Apache-2.0",
   "pushed": "2026-12-17",
   "archived": false,
   "status": "源码或文档可见",
   "score": 62,
   "parts": {
    "fit": 14,
    "col": 22,
    "run": 16,
    "mt": 10
   },
   "mech": "浏览器自动化",
   "note": "本站只用它测自己的页面",
   "url": "https://github.com/microsoft/playwright",
   "desc": "Playwright is a framework for Web Testing and Automation. It allows testing Chromium, Firefox and WebKit with a single API. "
  },
  {
   "rank": 14,
   "name": "streamlit/streamlit",
   "stars": 46805,
   "lic": "Apache-2.0",
   "pushed": "2026-12-17",
   "archived": false,
   "status": "源码或文档可见",
   "score": 60,
   "parts": {
    "fit": 16,
    "col": 22,
    "run": 12,
    "mt": 10
   },
   "mech": "Python 快速做数据小应用",
   "note": "",
   "url": "https://github.com/streamlit/streamlit",
   "desc": "Streamlit — The agent-native framework for data apps and dashboards."
  },
  {
   "rank": 15,
   "name": "webrecorder/browsertrix-crawler",
   "stars": 1217,
   "lic": "AGPL-3.0",
   "pushed": "2026-12-16",
   "archived": false,
   "status": "源码或文档可见",
   "score": 58,
   "parts": {
    "fit": 18,
    "col": 20,
    "run": 14,
    "mt": 6
   },
   "mech": "高保真网页归档爬虫",
   "note": "AGPL；批量爬取不符合本方向边界",
   "url": "https://github.com/webrecorder/browsertrix-crawler",
   "desc": "Run a high-fidelity browser-based web archiving crawler in a single Docker container"
  },
  {
   "rank": 16,
   "name": "apache/echarts",
   "stars": 67973,
   "lic": "Apache-2.0",
   "pushed": "2026-12-15",
   "archived": false,
   "status": "源码或文档可见",
   "score": 56,
   "parts": {
    "fit": 16,
    "col": 20,
    "run": 10,
    "mt": 10
   },
   "mech": "图表",
   "note": "",
   "url": "https://github.com/apache/echarts",
   "desc": "Apache ECharts is a powerful, interactive charting and data visualization library for browser"
  },
  {
   "rank": 17,
   "name": "metabase/metabase",
   "stars": 50981,
   "lic": "见仓库",
   "pushed": "2026-12-17",
   "archived": false,
   "status": "源码或文档可见",
   "score": 54,
   "parts": {
    "fit": 16,
    "col": 20,
    "run": 12,
    "mt": 6
   },
   "mech": "自助 BI",
   "note": "多人协作时才需要",
   "url": "https://github.com/metabase/metabase",
   "desc": "The easy-to-use open source Business Intelligence and Embedded Analytics tool that lets everyone work with data :bar_chart:"
  },
  {
   "rank": 18,
   "name": "shaxiu/XianyuAutoAgent",
   "stars": 10072,
   "lic": "GPL-3.0",
   "pushed": "2026-06-10",
   "archived": false,
   "status": "源码或文档可见",
   "score": 39,
   "parts": {
    "fit": 10,
    "col": 14,
    "run": 10,
    "mt": 5
   },
   "mech": "闲鱼自动客服机器人",
   "note": "反面例子：自动对话与「不联系」冲突",
   "url": "https://github.com/shaxiu/XianyuAutoAgent",
   "desc": "智能闲鱼客服机器人系统：专为闲鱼平台打造的AI值守解决方案，实现闲鱼平台7×24小时自动化值守，支持多专家协同决策、智能议价和上下文感知对话。"
  }
 ],
 "xy": [
  {
   "name": "Usagi-org/ai-goofish-monitor",
   "stars": 22384,
   "lic": "MIT",
   "pushed": "2026-12-13",
   "archived": false,
   "desc": "基于 Playwright 和AI实现的闲鱼多任务实时/定时监控与智能分析系统，配备了功能完善的后台管理UI。帮助用户从闲鱼海量商品中，找到心仪产品。商业版请访问 https://mygoofish.com/",
   "url": "https://github.com/Usagi-org/ai-goofish-monitor",
   "rel": "自动访问",
   "tone": "warn",
   "why": "用登录态定时监控闲鱼。按本站边界不运行。",
   "note": "t3 实测受限：需要闲鱼登录态和 AI 接口密钥"
  },
  {
   "name": "shaxiu/XianyuAutoAgent",
   "stars": 10072,
   "lic": "GPL-3.0",
   "pushed": "2026-06-10",
   "archived": false,
   "desc": "智能闲鱼客服机器人系统：专为闲鱼平台打造的AI值守解决方案，实现闲鱼平台7×24小时自动化值守，支持多专家协同决策、智能议价和上下文感知对话。",
   "url": "https://github.com/shaxiu/XianyuAutoAgent",
   "rel": "自动客服",
   "tone": "no",
   "why": "自动回复买家。和「不联系」直接冲突，只作为反面例子。",
   "note": ""
  },
  {
   "name": "zhinianboke/xianyu-auto-reply",
   "stars": 8712,
   "lic": "AGPL-3.0",
   "pushed": "2026-12-15",
   "archived": false,
   "desc": "闲鱼自动回复管理系统是一个基于 Python + FastAPI 开发的自动化客服系统，专为闲鱼平台设计。系统通过 WebSocket 连接闲鱼服务器，实时接收和处理消息，提供智能化的自动回复服务。同时集成闲鱼自动发货，自动评价，自动擦亮等功能，实现闲鱼虚拟商品自动化流程。",
   "url": "https://github.com/zhinianboke/xianyu-auto-reply",
   "rel": "自动客服",
   "tone": "no",
   "why": "自动回复与议价。同上。",
   "note": ""
  },
  {
   "name": "GuDong2003/xianyu-auto-reply-fix",
   "stars": 3206,
   "lic": "AGPL-3.0",
   "pushed": "2026-12-17",
   "archived": false,
   "desc": "闲鱼智能客服系统，支持多账号管理、AI自动回复、自动发货确认、多渠道消息通知，提供完整的 Web 管理后台",
   "url": "https://github.com/GuDong2003/xianyu-auto-reply-fix",
   "rel": "自动客服",
   "tone": "no",
   "why": "多账号自动回复、自动发货确认。同上。",
   "note": ""
  },
  {
   "name": "Christ9038/Ydisks-Xianyu-Helper",
   "stars": 2713,
   "lic": "Apache-2.0",
   "pushed": "2026-12-16",
   "archived": false,
   "desc": "闲鱼多账号自动发货、消息回复系统——基于 Go 与 React 构建",
   "url": "https://github.com/Christ9038/Ydisks-Xianyu-Helper",
   "rel": "自动发货",
   "tone": "no",
   "why": "多账号自动发货与消息回复。同上。",
   "note": ""
  },
  {
   "name": "cv-cat/XianYuApis",
   "stars": 1855,
   "lic": "none",
   "pushed": "2026-08-18",
   "archived": false,
   "desc": "闲鱼算法逆向，闲鱼api，websockets自动运营，咸鱼AI Agent基座",
   "url": "https://github.com/cv-cat/XianYuApis",
   "rel": "接口逆向",
   "tone": "no",
   "why": "闲鱼算法与接口逆向。涉及平台规则，不采用。",
   "note": ""
  },
  {
   "name": "23Star/xianyu-super-butler",
   "stars": 1630,
   "lic": "AGPL-3.0",
   "pushed": "2026-12-17",
   "archived": false,
   "desc": "闲鱼超级管家是一款全面升级的xy自动发货平台，自动滑块、发货、评价、要花、擦亮通通稳定支持，时刻维护！时刻更新！坚决保证使用世界上最强 AI模型(6 Astra\\\\6 Sol 、ops 5)vibecoding！ 群在最后面,不想部署用在线的xy.corleom.com（免费、最新、安全，托管账号AI自动过滑块）",
   "url": "https://github.com/23Star/xianyu-super-butler",
   "rel": "自动发货 / 养号",
   "tone": "no",
   "why": "自动发货、评价、擦亮等。同上。",
   "note": ""
  },
  {
   "name": "Domainsun/awesome-chinese-secondhand-slang",
   "stars": 946,
   "lic": "MIT",
   "pushed": "2026-10-19",
   "archived": false,
   "desc": "🐟 中国二手交易暗语全书与避坑合规指南 (闲鱼 / 转转 / 小红书 4,476+ 条实战暗号变体、卖家潜台词透视与买家验货防割指南)",
   "url": "https://github.com/Domainsun/awesome-chinese-secondhand-slang",
   "rel": "暗语词典",
   "tone": "ok",
   "why": "只取成色类 7 条做验货提示，已用于录入表单。",
   "note": "t3 实测通过：149 条 / 5,082 个变体 / 27 类"
  },
  {
   "name": "superboyyy/xianyu_spider",
   "stars": 941,
   "lic": "none",
   "pushed": "2026-09-18",
   "archived": false,
   "desc": "闲鱼爬虫，基于闲鱼网页端开发，使用 FastAPI 构建的闲鱼商品搜索接口，支持异步并发请求和自动化数据去重存储。现已支持登录。",
   "url": "https://github.com/superboyyy/xianyu_spider",
   "rel": "爬虫",
   "tone": "no",
   "why": "商品搜索接口与并发抓取。和「不批量抓取」冲突。",
   "note": ""
  },
  {
   "name": "pbeenigg/LittleCrawler",
   "stars": 765,
   "lic": "MIT",
   "pushed": "2026-08-09",
   "archived": false,
   "desc": "LittleCrawler（小爬虫），支持小红书（xhs）｜ 知乎（zh）|  闲鱼（xy）平台的公开信息抓取。",
   "url": "https://github.com/pbeenigg/LittleCrawler",
   "rel": "多平台抓取",
   "tone": "no",
   "why": "抓取小红书、知乎、闲鱼公开信息。同上。",
   "note": ""
  },
  {
   "name": "achun1107/xianyu-auto-listing",
   "stars": 725,
   "lic": "none",
   "pushed": "2026-12-02",
   "archived": false,
   "desc": "闲鱼自动化上架工具：输一句「城市 明星」自动出图、算标题/分类/规格并发布到闲鱼店铺（Xianyu / Goofish auto listing for proxy-bidding & ticketing）",
   "url": "https://github.com/achun1107/xianyu-auto-listing",
   "rel": "自动上架",
   "tone": "no",
   "why": "一句指令自动出图并发布。和「不发布」冲突。",
   "note": ""
  },
  {
   "name": "chemmhi/FishAgent",
   "stars": 722,
   "lic": "AGPL-3.0",
   "pushed": "2026-12-17",
   "archived": false,
   "desc": "闲鱼 Agent（FishAgent） 是面向闲鱼卖家的 AI 运营自动化平台，支持闲鱼 AI 客服、闲鱼消息自动回复、闲鱼商品管理、闲鱼订单管理、闲鱼卡密自动发货和多闲鱼账号管理，AI优化商品并一键发布到闲鱼。 Xianyu (Goofish) AI agent for seller automation, xian",
   "url": "https://github.com/chemmhi/FishAgent",
   "rel": "卖家运营自动化",
   "tone": "no",
   "why": "AI 客服、商品与订单管理、卡密发货。同上。",
   "note": ""
  },
  {
   "name": "cv-cat/catbus",
   "stars": 719,
   "lic": "MIT",
   "pushed": "2026-12-16",
   "archived": false,
   "desc": "一个命令操作小红书、抖音、TikTok、B 站、快手、微博、闲鱼、淘宝、京东、X：统一的命令与 JSON 输出，给人和 AI Agent 用",
   "url": "https://github.com/cv-cat/catbus",
   "rel": "多平台命令行",
   "tone": "warn",
   "why": "一个命令操作多个内容平台。涉及各平台规则，未运行。",
   "note": ""
  },
  {
   "name": "fancyboi999/goofish-cli",
   "stars": 579,
   "lic": "Apache-2.0",
   "pushed": "2026-12-14",
   "archived": false,
   "desc": "闲鱼 CLI · 原生支持 MCP · 为 AI Agent 而生 | Goofish (Xianyu) automation CLI · MCP-ready · Built for AI Agents",
   "url": "https://github.com/fancyboi999/goofish-cli",
   "rel": "自动化 CLI / MCP",
   "tone": "warn",
   "why": "为 AI Agent 提供闲鱼命令行。需要登录态，未运行。",
   "note": ""
  }
 ],
 "global": [
  {
   "name": "driscoll42/ebayMarketAnalyzer",
   "stars": 278,
   "lic": "none",
   "pushed": "2022-12-08",
   "archived": false,
   "desc": "Scrape all eBay sold listings to determine average/median pricing, plot listings over time with trend lines, and extract to excel",
   "url": "https://github.com/driscoll42/ebayMarketAnalyzer"
  },
  {
   "name": "MaxKmet/idea-validation-agents",
   "stars": 538,
   "lic": "MIT",
   "pushed": "2026-06-16",
   "archived": false,
   "desc": "AI agents that act as your personal venture analyst - from startup idea brainstorming to full validation and go-to-market strategy. Built for developers who'd r",
   "url": "https://github.com/MaxKmet/idea-validation-agents"
  }
 ]
};
if (typeof window !== 'undefined') window.REPOS = REPOS;
