// 把 GitHub 元数据快照（TSV）和评分（samples/ranked-repos.json）合并成页面直接读取的 data/repos.js、data/design-systems.js。
// 用法：node trials/build_data.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const tsv = t => t.split('\n').filter(Boolean).map(l => l.split('\t'));

// —— 仓库 ——
const snapshot = read('data/repos-snapshot.tsv').split('\n').filter(Boolean).map(l => {
  const [group, name, stars, lic, pushed, archived, desc, url] = l.split('\t');
  return { group, name, stars: +stars, lic, pushed, archived: archived === 'true', desc, url };
});
const byName = Object.fromEntries(snapshot.map(r => [r.name, r]));
// 与本站边界的关系：按仓库自己的简介判断，全部只读元数据与简介、未运行
const XY_REL = {
  'Usagi-org/ai-goofish-monitor': ['自动访问', 'warn', '用登录态定时监控闲鱼。按本站边界不运行。'],
  'fancyboi999/goofish-cli': ['自动化 CLI / MCP', 'warn', '为 AI Agent 提供闲鱼命令行。需要登录态，未运行。'],
  'shaxiu/XianyuAutoAgent': ['自动客服', 'no', '自动回复买家。和「不联系」直接冲突，只作为反面例子。'],
  'zhinianboke/xianyu-auto-reply': ['自动客服', 'no', '自动回复与议价。同上。'],
  'GuDong2003/xianyu-auto-reply-fix': ['自动客服', 'no', '多账号自动回复、自动发货确认。同上。'],
  'Christ9038/Ydisks-Xianyu-Helper': ['自动发货', 'no', '多账号自动发货与消息回复。同上。'],
  '23Star/xianyu-super-butler': ['自动发货 / 养号', 'no', '自动发货、评价、擦亮等。同上。'],
  'chemmhi/FishAgent': ['卖家运营自动化', 'no', 'AI 客服、商品与订单管理、卡密发货。同上。'],
  'achun1107/xianyu-auto-listing': ['自动上架', 'no', '一句指令自动出图并发布。和「不发布」冲突。'],
  'cv-cat/XianYuApis': ['接口逆向', 'no', '闲鱼算法与接口逆向。涉及平台规则，不采用。'],
  'superboyyy/xianyu_spider': ['爬虫', 'no', '商品搜索接口与并发抓取。和「不批量抓取」冲突。'],
  'pbeenigg/LittleCrawler': ['多平台抓取', 'no', '抓取小红书、知乎、闲鱼公开信息。同上。'],
  'cv-cat/catbus': ['多平台命令行', 'warn', '一个命令操作多个内容平台。涉及各平台规则，未运行。'],
  'Domainsun/awesome-chinese-secondhand-slang': ['暗语词典', 'ok', '只取成色类 7 条做验货提示，已用于录入表单。'],
};
const XY_NOTE = { 'Usagi-org/ai-goofish-monitor': 't3 实测受限：需要闲鱼登录态和 AI 接口密钥', 'Domainsun/awesome-chinese-secondhand-slang': 't3 实测通过：149 条 / 5,082 个变体 / 27 类' };
const ranked = JSON.parse(read('samples/ranked-repos.json'));
const mech = ranked.map(r => {
  const s = byName[r.name] || {};
  return { rank: r.rank, name: r.name, stars: s.stars ?? r.stars, lic: s.lic ?? r.lic, pushed: s.pushed ?? r.date, archived: !!s.archived, status: r.status, score: r.score,
    parts: { fit: r.fit, col: r.col, run: r.run, mt: r.mt }, mech: r.mech, note: r.note, url: s.url || 'https://github.com/' + r.name, desc: s.desc || '' };
});
const xy = snapshot.filter(r => r.group === 'xy').map(r => ({ name: r.name, stars: r.stars, lic: r.lic, pushed: r.pushed, archived: r.archived, desc: r.desc, url: r.url,
  rel: XY_REL[r.name] ? XY_REL[r.name][0] : '未分类', tone: XY_REL[r.name] ? XY_REL[r.name][1] : 'warn', why: XY_REL[r.name] ? XY_REL[r.name][2] : '', note: XY_NOTE[r.name] || '' })).sort((a, b) => b.stars - a.stars);
const global = snapshot.filter(r => r.group === 'global').map(r => ({ name: r.name, stars: r.stars, lic: r.lic, pushed: r.pushed, archived: r.archived, desc: r.desc, url: r.url }));
const at = read('trials/../data/repos-snapshot.tsv') && new Date().toISOString().slice(0, 10);
const out = `/* GitHub 仓库元数据快照：${at} 用 GitHub 接口读取星标、许可证、最近推送与简介。只读元数据，未克隆、未运行任何仓库。
   评分（适配 40 / 协同 30 / 追踪恢复 20 / 维护许可 10）是编者判断，见 samples/ranked-repos.json。 */
var REPOS = ${JSON.stringify({ at, mech, xy, global }, null, 1)};
if (typeof window !== 'undefined') window.REPOS = REPOS;
`;
fs.writeFileSync(path.join(ROOT, 'data/repos.js'), out);

// —— 设计系统 ——
const ds = tsv(read('data/design-systems.tsv')).slice(1).map(l => ({ rank: +l[0], kind: l[1], name: l[2], stars: +l[3], lic: l[4], pushed: l[5], archived: l[6] === 'true', desc: l[7], url: l[8] }));
const out2 = `/* GitHub 上星标最高的 50 个设计系统与组件库（候选池 ${read('trials/design-system-candidates.txt').split('\n').filter(l => l && !l.startsWith('#')).length} 个，按星标取前 50）。
   快照日期 ${at}，由 trials/fetch_design_systems.sh 生成。只读元数据。 */
var DESIGN_SYSTEMS_AT = ${JSON.stringify(at)};
var DESIGN_SYSTEMS = ${JSON.stringify(ds, null, 1)};
if (typeof window !== 'undefined') window.DESIGN_SYSTEMS = DESIGN_SYSTEMS;
`;
fs.writeFileSync(path.join(ROOT, 'data/design-systems.js'), out2);
console.log('repos', mech.length, xy.length, global.length, '| design systems', ds.length);
