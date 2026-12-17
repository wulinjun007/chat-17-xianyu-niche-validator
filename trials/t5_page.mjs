// t5：axe（WCAG 2.1 / 2.2 AA）、多宽度横向溢出、脚本错误、对外请求。用法：BASE=... OUT=... CHROME=... node t5_page.mjs
import { chromium } from 'playwright-core';
import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const BASE = process.env.BASE; const host = new URL(BASE).host;
const b = await chromium.launch({ executablePath: process.env.CHROME });
const out = { widths: {}, axe: {}, pageErrors: [], external: [] };

// 1) 各宽度横向溢出（载入示例前后各测一次）
for (const w of [390, 480, 734, 768, 1024, 1068, 1280, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  p.on('pageerror', e => out.pageErrors.push(String(e)));
  p.on('request', r => { const u = r.url(); if (!u.startsWith('data:') && !u.startsWith('blob:') && new URL(u).host !== host) out.external.push(u); });
  await p.goto(BASE, { waitUntil: 'networkidle' });
  const before = await p.evaluate(() => document.documentElement.scrollWidth);
  await p.click('#b-demo'); await p.waitForFunction(() => document.querySelectorAll('#ledger tbody tr').length === 25);
  await p.waitForTimeout(800);
  const after = await p.evaluate(() => document.documentElement.scrollWidth);
  out.widths[w] = { before, after, ok: before <= w && after <= w };
  if (w === 390) await p.screenshot({ path: 'shot-mobile.png' });
  await p.close();
}

// 2) axe：桌面 + 手机，载入示例后跑，明暗两种色块都覆盖
for (const [name, w, h] of [['desktop', 1280, 900], ['mobile', 390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on('pageerror', e => out.pageErrors.push(String(e)));
  await p.goto(BASE, { waitUntil: 'networkidle' });
  await p.click('#b-demo'); await p.waitForFunction(() => document.querySelectorAll('#ledger tbody tr').length === 25);
  await p.evaluate(() => document.querySelectorAll('details.th').forEach(d => d.open = true));
  // 先让所有进场区块显示出来（否则还在 opacity:0 的过渡初始态，axe 会把整块文字判成对比度不足）
  await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 240) { window.scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 70)); } window.scrollTo({ top: 0, behavior: 'instant' }); });
  const revealed = await p.waitForFunction(() => [...document.querySelectorAll('.reveal')].every(e => e.classList.contains('in')), null, { timeout: 5000 }).then(() => true, () => false);
  await p.waitForTimeout(1500);
  out['revealed-' + name] = revealed;
  await p.addScriptTag({ content: axeSrc });
  const ax = await p.evaluate(async () => {
    const r = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
    return { v: r.violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, targets: v.nodes.slice(0, 4).map(n => n.target.join(' ')) })), passes: r.passes.length, incomplete: r.incomplete.length };
  });
  out.axe[name] = ax;
  await p.close();
}
await b.close();

out.axeViolations = out.axe.desktop.v.length + out.axe.mobile.v.length;
out.overflow = Object.values(out.widths).every(x => x.ok) ? '无（390 / 480 / 734 / 768 / 1024 / 1068 / 1280 / 1440）' : '有：' + JSON.stringify(out.widths);
out.pageErrors = [...new Set(out.pageErrors)]; out.external = [...new Set(out.external)];
out.pass = out.axeViolations === 0 && Object.values(out.widths).every(x => x.ok) && out.pageErrors.length === 0 && out.external.length === 0;
fs.writeFileSync(process.env.OUT || 't5_result.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify({ axeViolations: out.axeViolations, desktop: out.axe.desktop.v, mobile: out.axe.mobile.v, incomplete: [out.axe.desktop.incomplete, out.axe.mobile.incomplete], widths: out.widths, pageErrors: out.pageErrors, external: out.external, pass: out.pass }, null, 1).slice(0, 3000));
