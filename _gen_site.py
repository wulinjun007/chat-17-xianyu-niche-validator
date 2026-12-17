# -*- coding: utf-8 -*-
import sys, json, os, re
sys.path.insert(0, '/workspace/chat-sites/_shared1718')
from common import *
LIC_NOTE['metabase/metabase'] = 'AGPL-3.0（主体，见 LICENSE-AGPL.txt）+ 企业版目录另授权'
LIC_NOTE['great-expectations/great_expectations'] = 'Apache-2.0（仓库已迁到 fivetran/great_expectations）'
ROOT = '/workspace/chat-sites/17-xianyu-niche-validator'
REPOS = [
 ('simonw/datasette', 28, 26, 16, 10, '实测通过', '把 CSV 变成可查询、可分享的只读数据站，自带 JSON API', 't3：25 条虚构样本导入 SQLite 后按细分聚合'),
 ('Domainsun/awesome-chinese-secondhand-slang', 34, 24, 12, 9, '实测通过', '二手黑话 / 成色暗语词典，带买家建议和风险等级', 't3：149 条 / 5,082 个变体 / 27 类；只用成色类'),
 ('Usagi-org/ai-goofish-monitor', 36, 20, 14, 8, '实测受限', 'Playwright + AI 定时监控闲鱼关键词', '需要闲鱼登录态和 AI 接口密钥，属自动访问，未运行'),
 ('frictionlessdata/frictionless-py', 26, 24, 16, 9, '实测通过', '给表格定 schema 并校验', 't3 附加：示例表 12 字段 25 行 0 错误'),
 ('ArchiveBox/ArchiveBox', 26, 22, 16, 9, '源码或文档可见', '网页证据快照（HTML / PDF / 截图）', '最值得移植：证据快照'),
 ('dgtlmoon/changedetection.io', 24, 22, 16, 10, '源码或文档可见', '网页变化监测', '只适合监测自己有权访问的页面'),
 ('simonw/sqlite-utils', 22, 24, 14, 10, '实测通过', 'CSV 一行命令进 SQLite', 't3 中与 datasette 一起用'),
 ('OpenRefine/OpenRefine', 24, 22, 12, 10, '源码或文档可见', '聚类清洗不一致的型号名', '100× 时做型号标准化'),
 ('fancyboi999/goofish-cli', 30, 18, 12, 7, '源码或文档可见', '闲鱼命令行 / MCP 自动化', '需要登录态，涉及平台规则，未运行'),
 ('great-expectations/great_expectations', 20, 22, 14, 9, '源码或文档可见', '数据质量断言', '比 frictionless 重'),
 ('duckdb/duckdb', 18, 22, 14, 10, '源码或文档可见', '本地分析型 SQL', '样本上万时用'),
 ('pandas-dev/pandas', 18, 22, 12, 10, '源码或文档可见', '表格分析', ''),
 ('microsoft/playwright', 14, 22, 16, 10, '源码或文档可见', '浏览器自动化', '本站只用它测自己的页面'),
 ('streamlit/streamlit', 16, 22, 12, 10, '源码或文档可见', 'Python 快速做数据小应用', ''),
 ('webrecorder/browsertrix-crawler', 18, 20, 14, 6, '源码或文档可见', '高保真网页归档爬虫', 'AGPL；批量爬取不符合本方向边界'),
 ('apache/echarts', 16, 20, 10, 10, '源码或文档可见', '图表', ''),
 ('metabase/metabase', 16, 20, 12, 6, '源码或文档可见', '自助 BI', '多人协作时才需要'),
 ('shaxiu/XianyuAutoAgent', 10, 14, 10, 5, '源码或文档可见', '闲鱼自动客服机器人', '反面例子：自动对话与「不联系」冲突'),
]
P = dict(bg='#ffffff', ink='#111111', ink2='#3d3f42', accent='#b0101f', soft='#e8e8e4', soft2='#55585c', ok='#1d6b3a', warn='#8a6a00', font='PingFang SC, Noto Sans CJK SC, sans-serif', stroke=3)
rs = rows(REPOS)
os.makedirs(ROOT + '/media/repos', exist_ok=True)
for x in rs: open(ROOT + '/media/repos/%02d.svg' % x['rank'], 'w').write(repo_svg(x, P))
open(ROOT + '/media/branches.svg', 'w').write(branches_svg('一个细分从线索到结论的三条分支', dict(start='对话里的一条细分线索',
  normal=['手动抽样满 8 条', '汇总过线（建议值）', '补 8 条再确认', '小批量试卖'],
  timeout=['7 天仍不足 8 条', '标「证据不足」', '换关键词或换细分', '保留样本不删'],
  back=['复核发现链接失效', '退回「待抽样」', '记录退回原因', '补快照后重算']), P))
json.dump(rs, open(ROOT + '/samples/ranked-repos.json', 'w'), ensure_ascii=False, indent=1)
json.dump({k: RAW[k] for k in [r[0] for r in REPOS]}, open(ROOT + '/samples/raw-info.json', 'w'), ensure_ascii=False, indent=1)
def J(p):
    try: return json.load(open(ROOT + '/trials/' + p))
    except Exception: return None
ds = J('t3_datasette_result.json'); sl = J('t3_slang_result.json'); fr = J('t3_frictionless_result.json')
t1 = J('t1_result.json'); t1l = J('t1_live_result.json'); t5 = J('t5_result.json'); t5l = J('t5_live_result.json')
top3 = []
if ds:
    top3.append('1. **simonw/datasette（+ sqlite-utils）— 实测通过**。命令：python3 -m venv v && v/bin/pip install datasette sqlite-utils && sh trials/t3_datasette.sh。把 25 条虚构样本导入 SQLite，用 Datasette 的 JSON 接口按细分聚合：' + '；'.join('%s 共 %d 条、平均挂牌价 %.0f 元、卖掉了 %d 条' % (r['segment'], r['n'], r['avg_price'], r['sold']) for r in ds) + '。数据是虚构的，只证明「导出的 CSV 可以直接进数据库查询」。版本 datasette 0.65.7。')
if sl:
    top3.append('2. **Domainsun/awesome-chinese-secondhand-slang — 实测通过**。命令：git clone --depth 1 https://github.com/Domainsun/awesome-chinese-secondhand-slang.git slang && python3 trials/t3_slang.py。读 data/slang-dictionary.json：%d 条、%d 个变体、%d 个类别，和本方向品类相关的 %d 条。README 里自报的数字前后不一致（4,476+ / 4,569+ / 徽章 5,082,569+），以实测为准。该仓库也收录「规避平台审核」类条目，本站只取 condition-slang 类 7 条做验货提示。' % (sl['entries'], sl['variants'], sl['categories'], sl['relevantEntries']))
top3.append('3. **Usagi-org/ai-goofish-monitor — 实测受限**。原因：它要用闲鱼登录态（cookie）和 AI 接口密钥，用 Playwright 定时自动访问闲鱼。按规范本站不读取或使用任何 cookie / 密钥，也不自动访问闲鱼，所以没运行。若你自己决定试用，可复制命令（官方 README 方式）：git clone https://github.com/Usagi-org/ai-goofish-monitor.git && cd ai-goofish-monitor && cp .env.example .env（自己填写，勿外传）&& docker compose up -d。请先确认符合闲鱼用户协议。')
if fr:
    t = fr['tasks'][0]['stats']
    top3.append('附加：**frictionless-py — 实测通过**。frictionless validate demo-samples.csv：%s，%d 个字段、%d 行、%d 个错误。第一次运行报「path is not safe」（frictionless 默认拒绝上级目录路径），改为先复制到当前目录再校验。版本 5.21.0。' % ('通过' if fr['valid'] else '未通过', t['fields'], t['rows'], t['errors']))
md = open(ROOT + '/_content.md').read()
rounds = ''
if os.path.exists(ROOT + '/iterations/ROUND_LOG.md'):
    rl = open(ROOT + '/iterations/ROUND_LOG.md').read()
    rounds = '\n'.join('- ' + m.group(1) + '：' + m.group(2) for m in re.finditer(r'## (R\d)｜[^\n]*\n\n- 问题：([^\n]+)', rl))
V = ['| 检查 | 结果 | 记录 |', '|---|---|---|']
if t1: V.append('| t1 核心单元 + 页面端到端（本地 Chromium） | %d/%d | trials/t1_result.json |' % (t1['passed'], t1['total']))
if t1l: V.append('| t1 页面端到端（线上 GitHub Pages） | %d/%d | trials/t1_live_result.json |' % (t1l['passed'], t1l['total']))
V.append('| t3 Top 3 实测 | datasette 实测通过 / 暗语词典 实测通过 / ai-goofish-monitor 实测受限；frictionless 附加实测通过 | trials/t3_*_result.json |')
for nm, t in (('本地', t5), ('线上', t5l)):
    if t: V.append('| t5 页面检查（%s）：axe WCAG 2.1 AA 违规 %s；390px 横向溢出 %s；脚本错误 %s；对外请求 %s | %s | trials/t5_%sresult.json |' % (nm, t['axeViolations'], t['overflow'], t['pageErrors'], t['external'], '通过' if t['pass'] else '未通过', 'live_' if nm == '线上' else ''))
if os.path.exists(ROOT + '/trials/head_check.txt'):
    hc = [l for l in open(ROOT + '/trials/head_check.txt').read().split('\n') if l.strip()]
    V.append('| curl HEAD 全部文件 | %d/%d 返回 200 | trials/head_check.txt |' % (sum(1 for l in hc if l.startswith('200 ')), len(hc)))
md = md.replace('{{REPOS_TABLE}}', table_md(rs)).replace('{{TOP3}}', '\n'.join(top3)).replace('{{ROUNDS}}', rounds or '（进行中）').replace('{{VERIFY}}', '\n'.join(V))
open(ROOT + '/report.md', 'w').write(md)
body = md2html(md.split('\n', 2)[2])
body = re.sub(r'<h2>10 验证 ?</h2>', '<h2 id="verify">10 验证</h2>', body)
body = re.sub(r'<h2>(\d\d) ', lambda m: '<h2 id="s%s">%s ' % (m.group(1), m.group(1)), body)
body = body.replace('<img alt="三分支图" src="media/branches.svg" />', '<figure class="fig"><img alt="三分支图：正常、超时、人工退回" src="media/branches.svg" width="680" height="470" loading="lazy"><figcaption>一个细分从线索到结论的三条分支（SVG 示意图）</figcaption></figure>')
figs = ''.join('<figure><img src="media/repos/%02d.svg" alt="%s 评分卡" width="560" height="260" loading="lazy"></figure>' % (x['rank'], esc(x['name'])) for x in rs)
body = body.replace('<h3>Top 3 实测</h3>', '<details class="rcards"><summary>展开 %d 张仓库评分卡（SVG）</summary><div class="rgrid">%s</div></details><h3>Top 3 实测</h3>' % (len(rs), figs))
doc = open(ROOT + '/_shell.html').read().replace('{{TOOL}}', open(ROOT + '/_tool.html').read()).replace('{{BODY}}', body)
open(ROOT + '/index.html', 'w').write(doc)
print('ok', len(doc), [(x['name'], x['score']) for x in rs[:4]])
