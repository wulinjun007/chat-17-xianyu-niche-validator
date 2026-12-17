# chat-17-xianyu-niche-validator · 闲鱼细分市场验证台

线上：https://wulinjun007.github.io/chat-17-xianyu-niche-validator/

来自用户 Grok 对话「闲鱼品类市场调研与细分机会」。对话没能进入闲鱼（网页版「非法访问」拦截），20 个细分和数字都是 **来源：用户 Grok 对话，未独立核验**，证据链接没有保存。

本站做三件事：

1. **证据阶梯**：把 20 个细分按 7 级信号排开——9 个停在 L2「想要人数」，3 个到 L5「状态标识」，没有一个到 L6 评价文字或 L7 成交金额。
2. **验证台**：A 看板（共享对数刻度价格条）/ B 手动抽样录入（12 个字段，已下架不计成交，拦截联系方式，只收 goofish.com 链接）/ C 按细分汇总（四道阈值圆环 + 价格散点带）/ D 样本清单（导入、导出 CSV / JSON）。数据只存在本机浏览器。
3. **调研与设计参照**：GitHub 上可借机制的 18 个仓库、闲鱼生态 14 个仓库（只读元数据，全部未运行）、全球参照 6 条（逐条打开核对）、GitHub 星标前 50 的设计系统与组件库，以及本站实际取用的字体、圆角、颜色、动效令牌。

视觉是 Apple 发布会「便当格」风格：纯黑首屏，白 / 米白 / 黑色块交替，卡片只有 1px 发丝线，单一交互蓝 `#0066cc` / `#0071e3`。零依赖、无网络字体、无第三方脚本、无插图；可视化全部由 HTML / CSS / 内联 SVG 画出。

## 文件

- `index.html` / `styles.css` / `app.js`：页面、样式、交互
- `lib/niche-core.js`：核心逻辑（证据阶梯、校验、汇总、CSV），浏览器与 Node 通用
- `data/segments.js`：20 个细分（转录自对话，带来源标注）
- `data/condition-slang.js`：成色暗语 7 条（摘自 awesome-chinese-secondhand-slang，MIT）
- `data/repos-snapshot.tsv` → `data/repos.js`：仓库元数据快照（18 + 14 + 2）
- `data/design-systems.tsv` → `data/design-systems.js`：GitHub 星标前 50 的设计系统与组件库
- `samples/demo-samples.csv`：25 条虚构示例（型号写成「示例A/B/C」）
- `report.md`：完整文字报告；`iterations/ROUND_LOG.md`：六轮去 AI 味记录
- `trials/`：测试与抓取脚本

## 本地预览与测试

```sh
python3 -m http.server 8765 --bind 127.0.0.1      # 然后打开 http://127.0.0.1:8765/
sh trials/run_local.sh 8765                        # t1 工具回归 + t5 无障碍与溢出 + t6 设计检查
```

数据快照（只读公开元数据）：

```sh
sh trials/fetch_repos.sh                # 仓库星标、许可证、最近推送、简介
sh trials/fetch_design_systems.sh       # 设计系统候选池 → 按星标取前 50
node trials/build_data.mjs              # 合并成 data/repos.js、data/design-systems.js
```

测试需要 `playwright-core`、`axe-core`（见 `trials/package.json`）和一个 Chromium / Chrome（`CHROME` 环境变量或系统 Chrome）。t6 校验 GitHub 链接时需要已登录的 `gh` CLI，用于避开匿名接口限流。

## 边界

不抓取、不联系卖家、不下单、不发布。涉及自动访问或自动联系的仓库只列出、不运行。代码 MIT 许可。
