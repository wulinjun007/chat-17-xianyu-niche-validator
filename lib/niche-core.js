/* niche-core.js — 闲鱼细分市场验证台核心（零依赖，浏览器与 Node 通用）。阈值全部是「建议值」。 */
(function (root) {
  'use strict';
  // 证据阶梯：越往下越接近真实成交
  var LADDER = [
    { key: 'price', cn: '挂牌价', note: '卖家想卖的价，不是成交价' },
    { key: 'wants', cn: '想要人数', note: '兴趣 / 竞争的代理指标，≠ 成交' },
    { key: 'credit', cn: '卖家信用', note: '平台信用等级，说明卖家经营过，不说明这个品' },
    { key: 'claim', cn: '卖家宣称销量', note: '卖家自己说的，无法核对' },
    { key: 'status', cn: '状态标识', note: '「卖掉了」接近成交；「已下架」可能只是撤回' },
    { key: 'reviews', cn: '公开评价文字', note: '买家写的，最接近「真实购买反馈」' },
    { key: 'deal', cn: '真实成交金额', note: '公开页面几乎看不到' }
  ];
  var TH = { minN: 8, soldStrong: 0.25, soldWeak: 0.1, wantsWeak: 100, reviewsStrong: 3, multiStrong: 0.3, linkMin: 0.8 }; // 建议值
  var FIELDS = ['segment', 'model', 'condition', 'list_price', 'wants', 'status', 'days_listed', 'region', 'delivery', 'reviews', 'multi_listing', 'link'];
  var FIELD_CN = { segment: '细分', model: '型号', condition: '成色', list_price: '挂牌价', wants: '想要人数', status: '状态', days_listed: '发布天数', region: '地区（省）', delivery: '交付方式', reviews: '评价数', multi_listing: '卖家多件同类在售', link: '商品链接' };
  var STATUS = ['在售', '卖掉了', '已下架'];
  // 隐私：拒收手机号、微信号、QQ 号
  var PRIV = [
    { re: /(^|\D)1[3-9]\d{9}(\D|$)/, why: '疑似手机号' },
    { re: /(微信|威信|薇信|v信|vx|wx|wechat)\s*[:：号]?\s*[A-Za-z][-_A-Za-z0-9]{5,19}/i, why: '疑似微信号' },
    { re: /(qq|扣扣)\s*[:：号]?\s*\d{5,11}/i, why: '疑似 QQ 号' }
  ];
  function privacyCheck(s) { s = String(s == null ? '' : s); for (var i = 0; i < PRIV.length; i++) if (PRIV[i].re.test(s)) return PRIV[i].why; return null; }
  function linkCheck(u) {
    u = String(u || '').trim(); if (!u) return { ok: true, empty: true };
    var m = /^https?:\/\/([^\/?#]+)/i.exec(u); if (!m) return { ok: false, why: '不是网址' };
    var host = m[1].toLowerCase();
    var ok = /(^|\.)goofish\.com$/.test(host) || /(^|\.)2\.taobao\.com$/.test(host) || host === 'm.tb.cn';
    return ok ? { ok: true } : { ok: false, why: '只收闲鱼商品页链接（goofish.com）' };
  }
  function num(v) { var n = parseFloat(String(v).replace(/[,，¥元\s]/g, '')); return isFinite(n) ? n : null; }
  function quantile(a, q) { if (!a.length) return null; var s = a.slice().sort(function (x, y) { return x - y; }); var p = (s.length - 1) * q, lo = Math.floor(p), hi = Math.ceil(p); return s[lo] + (s[hi] - s[lo]) * (p - lo); }
  /** 校验一条样本，返回 { ok, errors[] } */
  function validate(r) {
    var e = [];
    if (!r.segment) e.push('缺细分');
    if (num(r.list_price) == null) e.push('挂牌价要是数字');
    if (r.wants !== '' && r.wants != null && num(r.wants) == null) e.push('想要人数要是数字');
    if (STATUS.indexOf(r.status) < 0) e.push('状态只能是 在售 / 卖掉了 / 已下架');
    FIELDS.forEach(function (f) { var w = privacyCheck(r[f]); if (w) e.push(FIELD_CN[f] + '：' + w + '，不能录入'); });
    var lc = linkCheck(r.link); if (!lc.ok) e.push('链接：' + lc.why);
    return { ok: !e.length, errors: e };
  }
  /** 汇总一个细分的样本 */
  function summarize(rows, th) {
    th = th || TH; var n = rows.length;
    var prices = rows.map(function (r) { return num(r.list_price); }).filter(function (x) { return x != null; });
    var wants = rows.map(function (r) { return num(r.wants); }).filter(function (x) { return x != null; });
    var reviews = rows.map(function (r) { return num(r.reviews); }).filter(function (x) { return x != null; });
    var sold = rows.filter(function (r) { return r.status === '卖掉了'; }).length;
    var off = rows.filter(function (r) { return r.status === '已下架'; }).length;
    var active = rows.filter(function (r) { return r.status === '在售'; }).length;
    var multi = rows.filter(function (r) { return /^(是|y|yes|true|1)$/i.test(String(r.multi_listing).trim()); }).length;
    var links = rows.filter(function (r) { return linkCheck(r.link).ok && !linkCheck(r.link).empty; }).length;
    var med = quantile(prices, 0.5), iqr = prices.length ? quantile(prices, 0.75) - quantile(prices, 0.25) : null;
    var s = { n: n, priceMedian: med, priceIQR: iqr, dispersion: med ? iqr / med : null, wantsMedian: quantile(wants, 0.5), reviewsMedian: quantile(reviews, 0.5),
      soldRatio: n ? sold / n : 0, offRatio: n ? off / n : 0, activeRatio: n ? active / n : 0, multiRatio: n ? multi / n : 0, linkRatio: n ? links / n : 0, sold: sold, off: off, active: active };
    var v, why = [];
    if (n < th.minN) { v = '待抽样'; why.push('样本 ' + n + ' 条，少于 ' + th.minN + ' 条'); }
    else if (s.soldRatio >= th.soldStrong && (s.reviewsMedian || 0) >= th.reviewsStrong && s.multiRatio >= th.multiStrong && s.linkRatio >= th.linkMin) { v = '证据较充分'; why.push('「卖掉了」占比、评价数、卖家持续在售、留链接四项都过线'); }
    else if (s.soldRatio >= th.soldStrong && (s.reviewsMedian || 0) >= th.reviewsStrong && s.multiRatio >= th.multiStrong) { v = '值得深挖'; why.push('三项信号过线，但留链接的样本只有 ' + Math.round(s.linkRatio * 100) + '%，没法回查，最多算「值得深挖」'); }
    else if (s.soldRatio >= th.soldWeak || (s.wantsMedian || 0) >= th.wantsWeak) { v = '值得深挖'; if (s.soldRatio >= th.soldWeak) why.push('「卖掉了」占比 ' + Math.round(s.soldRatio * 100) + '%'); if ((s.wantsMedian || 0) >= th.wantsWeak) why.push('想要人数中位数 ' + s.wantsMedian + '（只是兴趣）'); }
    else { v = '弱信号'; why.push('成交标识和兴趣都偏低'); }
    if (n && s.linkRatio < 1) why.push('有 ' + (n - links) + ' 条没留链接，证据链不完整');
    if (s.offRatio > 0) why.push('「已下架」' + off + ' 条没算作成交');
    s.verdict = v; s.why = why; return s;
  }
  function bySegment(rows) { var m = {}; rows.forEach(function (r) { (m[r.segment] = m[r.segment] || []).push(r); }); return m; }
  /** 对话里每个细分达到的最高证据阶 */
  function chatLevel(seg) { var lv = 0; LADDER.forEach(function (l, i) { if (l.key === 'price' && seg.price !== '未给') lv = Math.max(lv, 1); if (seg.signals.indexOf(l.key) >= 0) lv = Math.max(lv, i + 1); }); return lv; }
  function slangHits(title, slang) { title = String(title || ''); var out = []; (slang || []).forEach(function (s) { s.variants.forEach(function (v) { if (v && title.indexOf(v) >= 0 && out.indexOf(s.name) < 0) out.push(s.name); }); }); return out; }
  function parseCSV(text) {
    text = String(text).replace(/^\ufeff/, ''); var rows = [], row = [], cur = '', q = false;
    for (var i = 0; i < text.length; i++) { var ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
      else if (ch === '"') q = true; else if (ch === ',') { row.push(cur); cur = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; } else cur += ch; }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    rows = rows.filter(function (r) { return r.some(function (c) { return c.trim() !== ''; }); }); if (!rows.length) return [];
    var head = rows[0].map(function (h) { return h.trim(); });
    return rows.slice(1).map(function (r) { var o = {}; head.forEach(function (h, j) { o[h] = (r[j] || '').trim(); }); return o; });
  }
  function csvCell(v) { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function toCSV(rows) { return '\ufeff' + FIELDS.join(',') + '\n' + rows.map(function (r) { return FIELDS.map(function (f) { return csvCell(r[f]); }).join(','); }).join('\n') + '\n'; }
  var api = { LADDER: LADDER, TH: TH, FIELDS: FIELDS, FIELD_CN: FIELD_CN, STATUS: STATUS, privacyCheck: privacyCheck, linkCheck: linkCheck, validate: validate, summarize: summarize, bySegment: bySegment, chatLevel: chatLevel, slangHits: slangHits, parseCSV: parseCSV, toCSV: toCSV, quantile: quantile };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NicheCore = api;
})(this);
