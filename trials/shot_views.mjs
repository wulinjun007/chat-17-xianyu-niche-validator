// 截图：首屏 / 各分区 / 手机。用法：BASE=http://127.0.0.1:PORT/ node shot_views.mjs [outdir]
import { chromium } from 'playwright-core';
import fs from 'fs';
const BASE = process.env.BASE || 'http://127.0.0.1:8765/', OUT = process.argv[2] || 'shots';
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
await p.goto(BASE, { waitUntil: 'load' });
await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'load' });
// 让所有进场元素显示出来（模拟整页滚过一遍）
await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } window.scrollTo({ top: 0, behavior: 'instant' }); });
await p.waitForTimeout(1200);
await p.screenshot({ path: OUT + '/01-hero.png' });
for (const [id, name] of [['ladder', '02-ladder'], ['tool', '03-tool'], ['plan', '05-plan'], ['repos', '06-repos'], ['global', '07-global'], ['design', '08-design'], ['method', '09-method'], ['verify', '10-verify']]) {
  await p.evaluate(i => document.getElementById(i).scrollIntoView({ behavior: 'instant', block: 'start' }), id);
  await p.waitForTimeout(350);
  await p.screenshot({ path: `${OUT}/${name}.png` });
}
// 载入示例后的汇总
await p.click('#b-demo'); await p.waitForFunction(() => document.querySelectorAll('#ledger tbody tr').length === 25);
await p.evaluate(() => document.querySelector('#summary').scrollIntoView({ behavior: 'instant', block: 'start' })); await p.waitForTimeout(900);
await p.screenshot({ path: OUT + '/04-summary.png' });
await p.screenshot({ path: OUT + '/full-desktop.png', fullPage: true });
for (const [sel, name] of [['#s06', '09b-scale'], ['#s07', '09c-risks'], ['#s08', '09d-models'], ['#s09', '09e-deai'], ['.week', '05b-week'], ['.token-bento', '08b-tokens']]) {
  await p.evaluate(s => document.querySelector(s).scrollIntoView({ behavior: 'instant', block: 'start' }), sel); await p.waitForTimeout(900);
  await p.screenshot({ path: `${OUT}/${name}.png` });
}
const m = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, parcels: document.querySelectorAll('.parcel').length, sums: document.querySelectorAll('.sum').length, mech: document.querySelectorAll('#mech-list .repo').length, xy: document.querySelectorAll('#xy-list .repo').length, ds: document.querySelectorAll('#ds-list .ds').length }));
// 手机
await p.setViewportSize({ width: 390, height: 844 });
await p.goto(BASE, { waitUntil: 'load' });
await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { window.scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 40)); } window.scrollTo({ top: 0, behavior: 'instant' }); });
await p.waitForTimeout(900);
await p.screenshot({ path: OUT + '/m-01-hero.png' });
for (const [id, name] of [['ladder', 'm-02-ladder'], ['tool', 'm-03-tool'], ['repos', 'm-05-repos'], ['design', 'm-06-design']]) {
  await p.evaluate(i => document.getElementById(i).scrollIntoView({ behavior: 'instant', block: 'start' }), id); await p.waitForTimeout(300);
  await p.screenshot({ path: `${OUT}/${name}.png` });
  await p.evaluate(() => window.scrollBy({ top: 560, behavior: 'instant' })); await p.waitForTimeout(300);
  await p.screenshot({ path: `${OUT}/${name}-2.png` });
}
await p.click('#b-demo'); await p.waitForFunction(() => document.querySelectorAll('#ledger tbody tr').length === 25);
await p.evaluate(() => document.querySelector('#summary').scrollIntoView({ behavior: 'instant', block: 'start' })); await p.waitForTimeout(800);
await p.screenshot({ path: OUT + '/m-04-summary.png' });
const mm = await p.evaluate(() => document.documentElement.scrollWidth);
await p.screenshot({ path: OUT + '/full-mobile.png', fullPage: true });
console.log(JSON.stringify({ desktop: m, mobileScrollWidth: mm, errs }));
await b.close();
