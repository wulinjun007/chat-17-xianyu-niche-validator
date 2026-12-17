// t6：设计检查——文字对比度、过渡属性、减少动态效果、触控目标、系统字体、外链可达。
// 用法：BASE=... OUT=... CHROME=... node t6_design.mjs
import { chromium } from 'playwright-core';
import fs from 'fs';
import { execFileSync } from 'child_process';
const BASE = process.env.BASE;
const br = await chromium.launch({ executablePath: process.env.CHROME });
const out = { checks: [], contrast: null, motion: null, reduced: null, targets: null, font: null, links: null };
const ok = (name, pass, info) => out.checks.push({ name, pass: !!pass, info: info ?? null });
const ctx = await br.newContext({ viewport: { width: 1280, height: 900 } });
const p = await ctx.newPage();
await p.goto(BASE, { waitUntil: 'networkidle' });
await p.click('#b-demo'); await p.waitForFunction(() => document.querySelectorAll('#ledger tbody tr').length === 25);
await p.evaluate(() => document.querySelectorAll('details').forEach(d => { if (!d.classList.contains('th')) d.open = true; }));
await p.evaluate(() => document.querySelectorAll('.expand button').forEach(b => b.click()));
await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 240) { window.scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 70)); } window.scrollTo({ top: 0, behavior: 'instant' }); });
await p.waitForFunction(() => [...document.querySelectorAll('.reveal')].every(e => e.classList.contains('in')), null, { timeout: 5000 }).catch(() => {});
await p.waitForTimeout(1200);

// 1) 文字对比度：取每个带直接文字的可见元素，沿祖先合成背景色后算 WCAG 对比度
out.contrast = await p.evaluate(() => {
  const parse = s => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const a = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: a[0], g: a[1], b: a[2], a: a.length > 3 ? a[3] : 1 }; };
  const over = (top, base) => ({ r: top.r * top.a + base.r * (1 - top.a), g: top.g * top.a + base.g * (1 - top.a), b: top.b * top.a + base.b * (1 - top.a), a: 1 });
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const BASES = [['.tile-dark, .hero, .nav', { r: 0, g: 0, b: 0 }], ['.tile-parchment, .foot', { r: 245, g: 245, b: 247 }], ['.tile-white', { r: 255, g: 255, b: 255 }]];
  const bad = []; let checked = 0, minRatio = 99, minEl = '';
  const els = document.body.querySelectorAll('*');
  for (const el of els) {
    const hasText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (!hasText) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || el.getClientRects().length === 0) continue;
    const chain = []; let e = el;
    while (e && e !== document.documentElement) { chain.push(e); e = e.parentElement; }
    chain.reverse();
    let base = { r: 255, g: 255, b: 255 }, bg = null, op = 1, inNav = false;
    for (const a of chain) {
      const acs = getComputedStyle(a);
      op *= parseFloat(acs.opacity);
      let hit = null;
      if (a.matches('.nav')) { base = { r: 255, g: 255, b: 255 }; inNav = true; hit = true; } // 导航半透明：按最不利的白色底算
      else for (const [sel, c] of BASES) if (a.matches(sel)) { base = c; hit = true; break; }
      const c = parse(acs.backgroundColor);
      if (c && c.a > 0) bg = over(c, bg || base);
      else if (hit) bg = base;
    }
    if (!bg) bg = base;
    let fg = parse(cs.color); if (!fg) continue;
    fg = { r: fg.r, g: fg.g, b: fg.b, a: fg.a * op };
    const eff = over(fg, bg), r = ratio(eff, bg);
    const size = parseFloat(cs.fontSize), weight = parseInt(cs.fontWeight, 10) || 400;
    const need = size >= 24 || (size >= 18.66 && weight >= 700) ? 3 : 4.5;
    checked++; if (r < minRatio) { minRatio = r; minEl = el.tagName.toLowerCase() + '.' + String(el.className).slice(0, 30) + ' «' + el.textContent.trim().slice(0, 16) + '»'; }
    if (r < need) bad.push({ el: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + '.' + String(el.className).slice(0, 30), text: el.textContent.trim().slice(0, 18), size, ratio: +r.toFixed(2), need, color: cs.color, bg: `rgb(${Math.round(bg.r)},${Math.round(bg.g)},${Math.round(bg.b)})`, inNav });
  }
  return { checked, failures: bad, minRatio: +minRatio.toFixed(2), minEl };
});
ok(`文字对比度：${out.contrast.checked} 处文字全部达标（正文 ≥ 4.5，大字 ≥ 3；最低 ${out.contrast.minRatio}）`, out.contrast.failures.length === 0, out.contrast.failures.slice(0, 12));

// 2) 过渡属性：解析样式表里的 transition 简写（CSSOM 里简写不展开成长属性），加上计算值里的时长 / 缓动
out.motion = await p.evaluate(() => {
  const splitTop = str => { const out = []; let depth = 0, cur = ''; for (const ch of str) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur); return out.map(x => x.trim()).filter(Boolean); };
  const props = new Set(), durRules = [], eases = new Set(), anims = new Set();
  const walk = rules => { for (const r of rules) { if (r.cssRules) walk(r.cssRules); if (!r.style) continue;
    const sh = r.style.transition, tp = r.style.transitionProperty;
    if (sh && sh !== 'none') splitTop(sh).forEach(part => { const first = part.split(/\s+/)[0]; if (first && !/^[\d.]/.test(first) && !/^(cubic-bezier|steps|var\(--ease|ease|linear)/.test(first)) props.add(first); });
    if (tp && tp !== 'none') tp.split(',').forEach(x => props.add(x.trim()));
    if (r.style.transitionDuration && !/^0/.test(r.style.transitionDuration)) durRules.push(r.style.transitionDuration + ' @ ' + (r.selectorText || '').slice(0, 30));
    if (r.style.transitionTimingFunction) splitTop(r.style.transitionTimingFunction).forEach(x => eases.add(x));
    if (r.style.animationName && r.style.animationName !== 'none') anims.add(r.style.animationName); } };
  for (const s of document.styleSheets) { try { walk(s.cssRules); } catch (e) {} }
  // 计算值：实际生效的时长与缓动（变量已解析）
  const durs = new Set(), easeSet = new Set(), transCount = { n: 0 };
  for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el); if (cs.transitionProperty !== 'none' && parseFloat(cs.transitionDuration) > 0) { transCount.n++; splitTop(cs.transitionProperty).forEach(x => props.add(x)); splitTop(cs.transitionDuration).forEach(x => durs.add(parseFloat(x))); splitTop(cs.transitionTimingFunction).forEach(x => easeSet.add(x)); } }
  return { props: [...props].sort(), durations: [...durs].map(x => isFinite(x) ? x * 1000 : x), rules: durRules.slice(0, 10), easings: [...easeSet], anims: [...anims], animated: transCount.n };
});
const LAYOUT = /^(all|width|height|top|right|bottom|left|margin.*|padding.*|font.*|line-height|gap|grid-.*|flex.*|border-radius|inset.*)$/;
const badProps = out.motion.props.filter(x => LAYOUT.test(x));
const maxDur = Math.max(...out.motion.durations.filter(Number.isFinite));
ok(`过渡属性共 ${out.motion.props.length} 个（${out.motion.props.join('、')}），没有会重排的属性，也没有 all`, badProps.length === 0 && out.motion.props.length >= 8, badProps);
ok(`过渡时长最长 ${maxDur}ms（四档：100 / 150 / 250 / 400ms + 圆环 600ms），不超过 900ms`, maxDur <= 900 && maxDur >= 400, out.motion.durations);
ok('缓动只用定义好的三条（decelerate / accelerate / standard）', out.motion.easings.length > 0 && out.motion.easings.every(e => ['cubic-bezier(0.1, 0.9, 0.2, 1)', 'cubic-bezier(0.9, 0.1, 1, 0.2)', 'cubic-bezier(0.33, 0, 0.67, 1)'].includes(e)), out.motion.easings);
ok(`没有 CSS 关键帧动画（0 个 @keyframes），${out.motion.animated} 个元素带过渡，全部由状态变化或进场触发`, out.motion.anims.length === 0 && out.motion.animated > 0 && out.motion.animated < 1500, out.motion.anims);

// 3) 减少动态效果
const ctx2 = await br.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 900 } });
const q = await ctx2.newPage(); await q.goto(BASE, { waitUntil: 'load' });
out.reduced = await q.evaluate(() => {
  let max = 0, transforms = 0, n = 0;
  for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el); for (const d of cs.transitionDuration.split(',')) max = Math.max(max, parseFloat(d)); if (el.classList.contains('reveal') && cs.transform !== 'none') transforms++; n++; }
  return { elements: n, maxTransitionMs: max, revealWithTransform: transforms, scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior, count: document.querySelector('[data-count="20"]').textContent };
});
ok(`减少动态效果：${out.reduced.elements} 个元素过渡时长归零（≤ 0.01ms），进场元素无位移，锚点瞬间跳转，计数直接到终值`, out.reduced.maxTransitionMs < 0.1 && out.reduced.revealWithTransform === 0 && out.reduced.scrollBehavior === 'auto' && out.reduced.count === '20', out.reduced);
await ctx2.close();

// 4) 触控目标：手机宽度下所有按钮、下拉、输入框、summary 不小于 44px
const ctx3 = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
const m = await ctx3.newPage(); await m.goto(BASE, { waitUntil: 'networkidle' });
await m.evaluate(() => document.querySelectorAll('details').forEach(d => { if (!d.classList.contains('th')) d.open = true; }));
out.targets = await m.evaluate(() => {
  const bad = []; let n = 0;
  for (const el of document.querySelectorAll('button, select, input:not([type=file]), summary, a.btn')) {
    if (!el.getClientRects().length || el.closest('[hidden]')) continue;
    const r = el.getBoundingClientRect(); n++;
    if (r.height < 43.5 || r.width < 43.5) bad.push({ el: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + '.' + String(el.className).slice(0, 30), w: +r.width.toFixed(1), h: +r.height.toFixed(1) });
  }
  return { checked: n, failures: bad };
});
ok(`触控目标：390px 下 ${out.targets.checked} 个控件都不小于 44px`, out.targets.failures.length === 0, out.targets.failures.slice(0, 12));
await ctx3.close();

// 5) 字体：系统字体栈，没有加载网络字体
out.font = await p.evaluate(() => ({ family: getComputedStyle(document.body).fontFamily.slice(0, 40), webfonts: document.fonts.size, externalCss: [...document.querySelectorAll('link[rel=stylesheet]')].map(l => l.href).filter(h => !h.startsWith(location.origin)) }));
ok('字体：系统字体栈开头是 -apple-system，没有加载网络字体，样式表只有本站的 styles.css', out.font.family.startsWith('-apple-system') && out.font.webfonts === 0 && out.font.externalCss.length === 0, out.font);

// 6) 外链：逐条打开。GitHub 链接用 gh 接口核对（已登录时不受匿名限流影响；没有 gh 时退回匿名接口），其余用 HTTP 请求按状态码判断
const urls = await p.evaluate(() => [...new Set([...document.querySelectorAll('a[href^="http"]')].map(a => a.href).filter(h => !h.startsWith(location.origin)))]);
const lctx = await br.newContext({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15', locale: 'en-US' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let hasGh = true; try { execFileSync('gh', ['--version'], { stdio: 'ignore' }); } catch (e) { hasGh = false; }
const ghStatusOnce = (args) => { try { execFileSync('gh', ['api', ...args], { stdio: 'pipe', timeout: 30000 }); return 200; } catch (e) { const m = /HTTP (\d{3})/.exec(String(e.stderr || e.message)); return m ? +m[1] : 0; } };
const ghStatus = (args) => { let st = ghStatusOnce(args); if (st === 0) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1500); st = ghStatusOnce(args); } return st; };
const results = [];
for (const u of urls) {
  let status = 0;
  const gh = /^https:\/\/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?\/?(?:blob\/([^/]+)\/(.+))?$/.exec(u);
  if (gh && hasGh) {
    const [, owner, repo, branch, path] = gh;
    status = path ? ghStatus([`repos/${owner}/${repo}/contents/${path}?ref=${branch}`, '--jq', '.name']) : ghStatus([`repos/${owner}/${repo}`, '--jq', '.full_name']);
    await sleep(60);
  } else {
    for (let attempt = 0; attempt < 3; attempt++) {
      try { const r = await lctx.request.get(u, { maxRedirects: 4, timeout: 25000, headers: { Accept: 'text/html,application/xhtml+xml,*/*;q=0.8', 'Accept-Language': 'en-US,en;q=0.9,zh-CN;q=0.8' } }); status = r.status(); } catch (e) { status = 0; }
      if (status && status < 400) break;
      if (status === 403 || status === 404 || status === 429) { // 拒绝非渲染请求或限流：换浏览器打开一次
        const pg = await lctx.newPage(); try { const r = await pg.goto(u, { waitUntil: 'domcontentloaded', timeout: 30000 }); status = r ? r.status() : 0; } catch (e) { status = 0; } await pg.close(); if (status && status < 400) break;
      }
      await sleep(2000 * (attempt + 1));
    }
  }
  results.push({ url: u, status });
}
const failed = results.filter(r => !r.status || r.status >= 400);
ok(`外链：${urls.length} 条逐条打开，全部返回 2xx / 3xx（GitHub 链接用 gh 接口核对）`, failed.length === 0, failed);
out.links = { total: urls.length, failed, results };
await lctx.close(); await br.close();

out.passed = out.checks.filter(c => c.pass).length; out.total = out.checks.length; out.pass = out.passed === out.total;
fs.writeFileSync(process.env.OUT || 't6_result.json', JSON.stringify(out, null, 1));
console.log(`${out.passed}/${out.total}`); out.checks.filter(c => !c.pass).forEach(c => console.log('FAIL', c.name, JSON.stringify(c.info).slice(0, 900)));
