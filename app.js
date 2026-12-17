/* app.js — 页面逻辑：证据阶梯图、看板、录入、汇总、清单、仓库与设计系统清单、进场动效。零依赖，数据存 localStorage。
   动效约定：进场只播一次（IntersectionObserver）；计数用等宽数字；开启 prefers-reduced-motion 时全部跳过。 */
(function () {
  'use strict';
  var N = window.NicheCore, SEG = window.SEGMENTS, SL = window.SLANG || [];
  var REPOS = window.REPOS || { mech: [], xy: [], global: [], at: '' }, DS = window.DESIGN_SYSTEMS || [];
  var REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var KEY = 'chat17-samples-v1', DEMO = 'samples/demo-samples.csv';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var rows = [];
  try { rows = JSON.parse(localStorage.getItem(KEY) || '[]'); if (!Array.isArray(rows)) rows = []; } catch (e) { rows = []; }

  // 品类 → 颜色与图标（图标是装饰，旁边始终有品类文字）
  var CATS = {
    '显示器': { c: '#0a84ff', g: 'monitor' },
    '平板电脑': { c: '#af52de', g: 'tablet' },
    '数码配件': { c: '#30b0c7', g: 'chip' },
    '家具': { c: '#ff9500', g: 'chair' },
    '办公用品': { c: '#34c759', g: 'printer' },
    '摆摊设备': { c: '#5e5ce6', g: 'speaker' },
    '设计服务': { c: '#ff375f', g: 'pen' },
    '其他数码（超出首批品类）': { c: '#8e8e93', g: 'laptop', short: '其他数码' }
  };
  var GLYPHS = {
    monitor: '<rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M9 20.5h6M12 16.5v4"/>',
    tablet: '<rect x="4.5" y="2.5" width="15" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
    chip: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 3.5V7M14 3.5V7M10 17v3.5M14 17v3.5M3.5 10H7M3.5 14H7M17 10h3.5M17 14h3.5"/>',
    chair: '<path d="M7 3.5h10v8H7zM5.5 11.5h13M12 11.5v9M8.5 20.5h7"/>',
    printer: '<path d="M7 8V3.5h10V8M5 8h14a2 2 0 0 1 2 2v6h-4M3 16h4M7 13.5h10v7H7z"/>',
    speaker: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><circle cx="12" cy="14.5" r="3.5"/><circle cx="12" cy="7.5" r="1"/>',
    pen: '<path d="M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10zM13.5 7l3 3"/>',
    laptop: '<rect x="4.5" y="5" width="15" height="10" rx="1.8"/><path d="M2.5 18.5h19"/>'
  };
  var state = { cat: '', lv: null, sort: 'id' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(n) { return Number(n).toLocaleString('en-US'); }
  function pct(x) { return Math.round(x * 100) + '%'; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function catOf(name) { return CATS[name] || { c: '#8e8e93', g: 'laptop', short: name }; }
  function icon(cat, cls) { var c = catOf(cat); return '<span class="' + (cls || 'cat-icon') + '" style="--c:' + c.c + '" aria-hidden="true"><svg viewBox="0 0 24 24">' + (GLYPHS[c.g] || '') + '</svg></span>'; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(rows)); } catch (e) {} }
  function th() { var o = {}; Object.keys(N.TH).forEach(function (k) { var v = parseFloat($('#th-' + k).value); o[k] = isFinite(v) ? v : N.TH[k]; }); return o; }
  function segName(id) { for (var i = 0; i < SEG.length; i++) if (SEG[i].id === id) return SEG[i].name; return id; }
  function segOf(id) { for (var i = 0; i < SEG.length; i++) if (SEG[i].id === id) return SEG[i]; return null; }
  function lvOf(s) { return N.chatLevel(s); }
  function bandOf(lv) { return lv >= 6 ? 3 : lv >= 3 ? 2 : 1; }
  function parsePrice(p) { var m = /(\d[\d,]*)\s*[–\-~]\s*(\d[\d,]*)/.exec(String(p || '')); return m ? { lo: +m[1].replace(/,/g, ''), hi: +m[2].replace(/,/g, ''), open: /\+/.test(p) } : null; }
  function logPos(x) { return Math.max(0, Math.min(100, (Math.log(x) / Math.LN10 - 1) / 3 * 100)); }
  function meter(lv, cls) { return '<span class="meter' + (cls ? ' ' + cls : '') + '" aria-hidden="true">' + N.LADDER.map(function (l, i) { return '<i class="' + (i < lv ? 'on b' + bandOf(i + 1) : '') + '"></i>'; }).join('') + '</span>'; }
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17.6l-6 3.3 1.3-6.7-5-4.7 6.8-.8z"/></svg>';
  var SHOW = 8; // 长列表默认先显示前几个，其余折叠
  var VERDICT = { '待抽样': 'v0', '弱信号': 'v1', '值得深挖': 'v2', '证据较充分': 'v3' };

  /* ---------- 证据阶梯图 ---------- */
  function renderStairs() {
    var counts = [0, 0, 0, 0, 0, 0, 0, 0]; SEG.forEach(function (s) { counts[lvOf(s)]++; });
    $('#stairs').innerHTML = N.LADDER.map(function (l, i) {
      var lv = i + 1, n = counts[lv];
      return '<li class="step' + (n ? '' : ' is-empty') + '" style="--i:' + i + ';--band:var(--band-' + bandOf(lv) + ')">' +
        '<button type="button" class="step-btn" data-level="' + lv + '" aria-pressed="' + (state.lv === lv) + '">' +
        '<span class="step-block"><span class="step-count num">' + n + '</span><span class="step-unit">' + (n ? '个细分停在这里' : '没有细分停在这里') + '</span></span>' +
        '<span class="step-meta"><b>L' + lv + ' ' + l.cn + '</b><span>' + esc(l.note) + '</span></span><span class="sr">。点按后看板只显示停在这一级的细分</span></button></li>';
    }).join('');
    $$('[data-lv-count]').forEach(function (el) { el.textContent = counts[+el.getAttribute('data-lv-count')]; });
    $$('[data-lv-sum]').forEach(function (el) { el.textContent = el.getAttribute('data-lv-sum').split(',').reduce(function (a, k) { return a + counts[+k]; }, 0); });
  }

  /* ---------- 看板 ---------- */
  var catCounts = {}, catOrder = [];
  SEG.forEach(function (s) { if (!catCounts[s.cat]) { catCounts[s.cat] = 0; catOrder.push(s.cat); } catCounts[s.cat]++; });
  catOrder.sort(function (a, b) { return catCounts[b] - catCounts[a]; });
  function renderHeroCats() {
    $('#hero-stack').innerHTML = catOrder.map(function (c) { return '<i style="--n:' + catCounts[c] + ';--c:' + catOf(c).c + '" title="' + esc(catOf(c).short || c) + ' ' + catCounts[c] + '"></i>'; }).join('');
    $('#hero-cats').innerHTML = catOrder.map(function (c) { return '<li class="cat-pill" style="--c:' + catOf(c).c + '"><span class="cat-dot"></span>' + esc(catOf(c).short || c) + ' <b>' + catCounts[c] + '</b></li>'; }).join('');
  }
  function renderChips() {
    $('#cat-chips').innerHTML = '<button type="button" class="chip' + (state.cat ? '' : ' is-on') + '" data-cat="" aria-pressed="' + !state.cat + '">全部 <span class="chip-n">' + SEG.length + '</span></button>' +
      catOrder.map(function (c) { var on = state.cat === c; return '<button type="button" class="chip' + (on ? ' is-on' : '') + '" data-cat="' + esc(c) + '" aria-pressed="' + on + '"><span class="chip-dot" style="--c:' + catOf(c).c + '"></span>' + esc(catOf(c).short || c) + ' <span class="chip-n">' + catCounts[c] + '</span></button>'; }).join('');
  }
  function renderBoard(entering) {
    var g = N.bySegment(rows), board = $('#board');
    var list = SEG.filter(function (s) { return (!state.cat || s.cat === state.cat) && (state.lv == null || lvOf(s) === state.lv); })
      .map(function (s) { return { s: s, lv: lvOf(s), n: (g[s.id] || []).length, pr: parsePrice(s.price) }; });
    if (state.sort === 'lv') list.sort(function (a, b) { return b.lv - a.lv || a.s.id.localeCompare(b.s.id); });
    else if (state.sort === 'n') list.sort(function (a, b) { return b.n - a.n || a.s.id.localeCompare(b.s.id); });
    else if (state.sort === 'lo') list.sort(function (a, b) { return (a.pr ? a.pr.lo : 1e9) - (b.pr ? b.pr.lo : 1e9) || a.s.id.localeCompare(b.s.id); });
    board.innerHTML = list.length ? list.map(function (x, i) {
      var s = x.s, pr = x.pr, lo = pr ? logPos(pr.lo) : 0, w = pr ? Math.max(1.5, logPos(pr.hi) - lo) : 0;
      var wantsNumeric = /\d/.test(s.wants);
      return '<article class="parcel" data-id="' + s.id + '" data-lv="' + x.lv + '" style="--d:' + (i * 15) + 'ms">' +
        '<header class="parcel-head">' + icon(s.cat) + '<div><h4 class="parcel-title">' + esc(s.name) + '</h4><p class="parcel-sub"><span class="mono">' + s.id + '</span> · ' + esc(catOf(s.cat).short || s.cat) + '</p></div></header>' +
        '<dl class="facts"><div class="fact"><dt>挂牌价</dt><dd class="' + (pr ? '' : 'is-missing') + '">' + (pr ? '¥' + fmt(pr.lo) + '–' + fmt(pr.hi) + (pr.open ? '+' : '') : '未给') + '</dd></div>' +
        '<div class="fact"><dt>想要人数</dt><dd class="' + (wantsNumeric ? '' : 'is-missing') + '">' + esc(s.wants) + '</dd></div></dl>' +
        (pr ? '<div class="range" role="img" aria-label="挂牌价 ' + fmt(pr.lo) + ' 到 ' + fmt(pr.hi) + ' 元"><span class="range-bar" style="--lo:' + lo.toFixed(2) + '%;--w:' + w.toFixed(2) + '%"></span></div>' : '<div class="range is-missing" aria-hidden="true"></div>') +
        '<div class="lv">' + meter(x.lv) + '<b>' + (x.lv ? '证据到 L' + x.lv : '停在 L0') + '</b><span>' + esc(x.lv ? N.LADDER[x.lv - 1].cn : '连挂牌价都没有') + '</span></div>' +
        '<p class="note">' + esc(s.note) + '</p>' +
        '<footer class="parcel-foot"><span class="mine' + (x.n ? ' has' : '') + '">我的样本 ' + x.n + ' 条</span><button type="button" class="pick" data-id="' + s.id + '">抽样这个</button></footer></article>';
    }).join('') : '<p class="board-empty">这一级没有细分。<button type="button" class="link-btn" id="lv-clear">清除筛选</button></p>';
    var lf = $('#lv-filter');
    if (state.lv != null) { var n = SEG.filter(function (s) { return lvOf(s) === state.lv; }).length; lf.hidden = false; lf.innerHTML = '只看证据最高停在 <b>L' + state.lv + ' ' + esc(N.LADDER[state.lv - 1].cn) + '</b> 的 ' + n + ' 个细分。<button type="button" class="link-btn" id="lv-clear">清除</button>'; }
    else lf.hidden = true;
    if (entering && !REDUCED) { board.classList.add('is-entering'); requestAnimationFrame(function () { requestAnimationFrame(function () { board.classList.remove('is-entering'); }); }); }
  }
  function setLevel(lv, scroll) {
    state.lv = state.lv === lv ? null : lv;
    renderStairs(); renderBoard(true);
    if (state.lv != null && scroll) $('#board-sec').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
  }

  /* ---------- 汇总 ---------- */
  // 一道门槛 = 一个圆环 + 一行说明。ratio 是实际值 ÷ 阈值，封顶 1
  function gate(value, target, valueText, label, state) {
    var r = 9, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(1, target ? value / target : 0)));
    return '<li class="gate ' + state + '"><span class="ring" aria-hidden="true"><svg viewBox="0 0 24 24" width="52" height="52"><circle class="ring-track" cx="12" cy="12" r="9" fill="none" stroke-width="3"/><circle class="ring-val" cx="12" cy="12" r="9" fill="none" stroke-width="3" stroke-linecap="round" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + (REDUCED ? off.toFixed(2) : c.toFixed(2)) + '" data-off="' + off.toFixed(2) + '"/></svg><span class="ring-n">' + esc(valueText) + '</span></span><span class="gate-l">' + label + '</span></li>';
  }
  function renderSummary(animate) {
    var g = N.bySegment(rows), t = th(), ids = Object.keys(g).sort();
    if (!ids.length) { $('#summary').innerHTML = '<p class="empty">还没有样本。点下面的「载入虚构示例（25 条）」可以先看效果。</p>'; return; }
    $('#summary').innerHTML = ids.map(function (id) {
      var s = N.summarize(g[id], t), sg = segOf(id), list = g[id], idle = s.verdict === '待抽样';
      var st = function (ok) { return idle ? 'is-idle' : ok ? 'is-pass' : 'is-fail'; };
      var prices = list.map(function (r) { var p = parseFloat(String(r.list_price).replace(/[^\d.]/g, '')); return isFinite(p) ? { p: p, s: r.status } : null; }).filter(Boolean).sort(function (a, b) { return a.p - b.p; });
      var mn = prices.length ? prices[0].p : 0, mx = prices.length ? prices[prices.length - 1].p : 0, span = mx - mn || 1;
      var pos = function (p) { return (6 + (p - mn) / span * 88).toFixed(2) + '%'; };
      var dots = prices.map(function (x, i) { return '<span class="strip-dot ' + (x.s === '卖掉了' ? 'st-sold' : x.s === '已下架' ? 'st-off' : '') + '" style="--x:' + pos(x.p) + ';--y:' + (i % 2 ? 10 : 2) + 'px"></span>'; }).join('');
      var rev = s.reviewsMedian == null ? 0 : s.reviewsMedian, revTxt = rev % 1 ? rev.toFixed(1) : String(rev);
      return '<div class="sum ' + VERDICT[s.verdict] + '" data-seg="' + id + '">' +
        '<div class="sum-head">' + icon(sg ? sg.cat : '') + '<div><h4 class="sum-title">' + id + ' ' + esc(segName(id)) + '</h4><p class="sum-sub">' + s.n + ' 条样本 · 对话证据' + (sg && lvOf(sg) ? '到 L' + lvOf(sg) : '停在 L0') + '</p></div><span class="stamp">' + s.verdict + '</span></div>' +
        '<div class="sum-stats"><div class="stat"><span class="stat-n">' + (s.priceMedian == null ? '—' : '¥' + fmt(Math.round(s.priceMedian))) + '</span><span class="stat-l">挂牌价中位数</span></div>' +
        '<div class="stat"><span class="stat-n">' + pct(s.soldRatio) + '</span><span class="stat-l">「卖掉了」占比</span></div>' +
        '<div class="stat"><span class="stat-n">' + (s.dispersion == null ? '—' : s.dispersion.toFixed(2)) + '</span><span class="stat-l">价格离散度</span></div></div>' +
        (prices.length ? '<div class="strip" role="img" aria-label="' + prices.length + ' 条样本的挂牌价分布，最低 ' + fmt(Math.round(mn)) + ' 元，最高 ' + fmt(Math.round(mx)) + ' 元"><span class="strip-line"></span>' + dots + (s.priceMedian != null ? '<span class="strip-med" style="--x:' + pos(s.priceMedian) + '"></span>' : '') + '</div><p class="strip-cap"><span>¥' + fmt(Math.round(mn)) + '</span><span>中位数 ¥' + (s.priceMedian == null ? '—' : fmt(Math.round(s.priceMedian))) + '</span><span>¥' + fmt(Math.round(mx)) + '</span></p>' : '') +
        '<ul class="gates">' +
        gate(s.soldRatio, t.soldStrong, pct(s.soldRatio), '「卖掉了」≥ ' + pct(t.soldStrong), st(s.soldRatio >= t.soldStrong)) +
        gate(rev, t.reviewsStrong, revTxt, '评价中位数 ≥ ' + t.reviewsStrong, st(rev >= t.reviewsStrong)) +
        gate(s.multiRatio, t.multiStrong, pct(s.multiRatio), '多件在售卖家 ≥ ' + pct(t.multiStrong), st(s.multiRatio >= t.multiStrong)) +
        gate(s.linkRatio, t.linkMin, pct(s.linkRatio), '留了链接 ≥ ' + pct(t.linkMin), st(s.linkRatio >= t.linkMin)) + '</ul>' +
        '<ul class="why">' + s.why.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul></div>';
    }).join('') + '<p class="sum-foot">结论按阈值（建议值）机械算出，只决定「下一步要不要继续抽样」。「卖掉了」也可能是卖家自己标的，真实成交金额公开页看不到。</p>';
    if (animate && !REDUCED) {
      var vals = $$('#summary .ring-val');
      if (vals.length) { void vals[0].getBoundingClientRect(); requestAnimationFrame(function () { vals.forEach(function (v) { v.style.strokeDashoffset = v.getAttribute('data-off'); }); }); }
    }
  }

  /* ---------- 清单 ---------- */
  function renderLedger() {
    $('#cnt').textContent = rows.length ? rows.length + ' 条' : '';
    $('#ledger tbody').innerHTML = rows.map(function (r, i) {
      var lk = r.link ? '<a href="' + esc(r.link) + '" rel="noopener noreferrer" target="_blank">打开</a>' : '<span class="miss">缺</span>';
      var stc = r.status === '卖掉了' ? 'st-sold' : r.status === '已下架' ? 'st-off' : '';
      return '<tr><td class="mono">' + esc(r.segment) + '</td><td>' + esc(r.model) + '</td><td>' + esc(r.condition) + '</td><td class="mono num">' + esc(r.list_price) + '</td><td class="mono num">' + esc(r.wants) + '</td><td><span class="status-pill ' + stc + '">' + esc(r.status) + '</span></td><td class="mono num">' + esc(r.reviews) + '</td><td>' + lk + '</td><td><button type="button" class="del" data-i="' + i + '" aria-label="删除第 ' + (i + 1) + ' 条">−</button></td></tr>';
    }).join('');
  }
  function all(animateSummary) { renderBoard(false); renderSummary(animateSummary !== false); renderLedger(); }

  /* ---------- 表单 ---------- */
  function bindForm() {
    var form = $('#form');
    $('#i-seg').innerHTML = SEG.map(function (s) { return '<option value="' + s.id + '">' + s.id + ' ' + esc(s.name) + '</option>'; }).join('');
    $('#i-model').addEventListener('input', function () { var h = N.slangHits(this.value, SL); $('#slang-warn').textContent = h.length ? '标题里有二手暗语：' + h.join('、') + '。验货时留意（词表摘自 awesome-chinese-secondhand-slang，MIT）。' : ''; });
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var r = {}; N.FIELDS.forEach(function (f) { var el = form.elements[f]; r[f] = el ? String(el.value).trim() : ''; });
      var v = N.validate(r); if (!v.ok) { $('#form-err').textContent = v.errors.join('；'); $('#form-ok').textContent = ''; return; }
      $('#form-err').textContent = ''; rows.push(r); save(); all();
      ['list_price', 'wants', 'link', 'model', 'reviews', 'days_listed'].forEach(function (f) { form.elements[f].value = ''; });
      $('#slang-warn').textContent = '';
      var msg = '已保存 1 条（' + r.segment + ' ' + segName(r.segment) + '），现在共 ' + rows.length + ' 条。';
      $('#form-ok').textContent = msg; $('#io-msg').textContent = msg;
    });
    form.addEventListener('reset', function () { setTimeout(function () { ['form-ok', 'form-err', 'slang-warn'].forEach(function (id) { $('#' + id).textContent = ''; }); }, 0); });
    form.addEventListener('input', function () { if ($('#form-ok').textContent) $('#form-ok').textContent = ''; });
  }

  /* ---------- 仓库与设计系统清单 ---------- */
  function metaLine(r) { return '<p class="repo-meta"><span class="star" aria-hidden="true">' + STAR + '</span>' + fmt(r.stars) + ' · ' + esc(r.lic === 'none' ? '无许可证' : r.lic) + ' · ' + esc(r.pushed) + (r.archived ? ' · 已归档' : '') + '</p>'; }
  function renderRepos() {
    $('#repos-at').textContent = REPOS.at || $('#repos-at').textContent;
    var metaLine = function (r) { return '<p class="repo-meta"><span class="star" aria-hidden="true">★</span>' + fmt(r.stars) + ' · ' + esc(r.lic === 'none' ? '无许可证' : r.lic) + ' · ' + esc(r.pushed) + (r.archived ? ' · 已归档' : '') + '</p>'; };
    var ml = $('#mech-list'); if (!ml) return;
    // 可借机制：每行 = 编号 | 仓库与元数据 | 评分条 | 状态；第二行是四项分值与说明
    ml.innerHTML = REPOS.mech.map(function (r) {
      var st = r.status === '实测通过' ? 'st-ok' : r.status === '实测受限' ? 'st-mid' : 'st-see';
      var parts = '适配 ' + r.parts.fit + ' · 协同 ' + r.parts.col + ' · 追踪 ' + r.parts.run + ' · 维护 ' + r.parts.mt;
      return '<li class="repo"><span class="repo-rank">' + pad2(r.rank) + '</span>' +
        '<div><p class="repo-name"><a href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.name) + '</a></p>' + metaLine(r) + '</div>' +
        '<div class="score-wrap"><div class="scorebar" role="img" aria-label="总分 ' + r.score + ' 分（满分 100）：' + parts + '"><i style="width:' + r.parts.fit + '%"></i><i style="width:' + r.parts.col + '%"></i><i style="width:' + r.parts.run + '%"></i><i style="width:' + r.parts.mt + '%"></i></div><span class="score-n">' + r.score + '</span></div>' +
        '<span class="pill ' + st + '">' + esc(r.status) + '</span>' +
        '<p class="repo-desc"><span class="repo-parts">' + parts + '</span>' + ((r.mech || r.note) ? ' <b>' + esc(r.mech) + '</b>' + (r.note ? ' — ' + esc(r.note) : '') : '') + '</p></li>';
    }).join('');
    // 闲鱼生态：编号 | 仓库与元数据 | 与本站边界的关系；第二行是仓库自己的简介
    var xl = $('#xy-list');
    if (xl) xl.innerHTML = REPOS.xy.map(function (r, i) {
      return '<li class="repo"><span class="repo-rank">' + pad2(i + 1) + '</span>' +
        '<div><p class="repo-name"><a href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.name) + '</a></p>' + metaLine(r) + '</div>' +
        '<span class="pill rel tone-' + r.tone + '" title="' + esc(r.why) + '">' + esc(r.rel) + ' · 未运行</span>' +
        '<p class="repo-desc">' + esc(r.desc) + (r.note ? ' <span class="repo-note">' + esc(r.note) + '。</span>' : '') + '</p></li>';
    }).join('');
    var gl = $('#global-list');
    if (gl) gl.innerHTML = REPOS.global.map(function (r, i) {
      var extra = r.name === 'driscoll42/ebayMarketAnalyzer' ? '平台公开成交价，所以「算中位数」可以直接自动化。' : '和那次 Grok 对话是同一类尝试，同样要回答「证据链接在哪」。';
      return '<li class="repo"><span class="repo-rank">' + pad2(i + 1) + '</span>' +
        '<div><p class="repo-name"><a href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.name) + '</a></p>' + metaLine(r) + '</div>' +
        '<p class="repo-desc"><b>只读简介，未运行。</b>' + esc(extra) + ' 仓库简介：' + esc(r.desc) + '</p></li>';
    }).join('');
  }
  // 长列表默认只显示前 SHOW 个；没有 JavaScript 时全部可见。展开状态只改类名，不重新渲染。
  function foldList(list, unit) {
    if (!list) return; var items = $$('.repo', list); if (items.length <= SHOW) return;
    items.forEach(function (li, i) { if (i >= SHOW) li.classList.add('is-more'); });
    list.classList.add('is-collapsed');
    var p = document.createElement('p'); p.className = 'expand';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-plain btn-s'; b.setAttribute('aria-expanded', 'false');
    var more = items.length - SHOW;
    b.textContent = '展开其余 ' + more + ' ' + unit;
    b.addEventListener('click', function () { var open = list.classList.toggle('is-open') ; list.classList.toggle('is-collapsed', !open); b.setAttribute('aria-expanded', open); b.textContent = open ? '收起，只看前 ' + SHOW + ' ' + unit : '展开其余 ' + more + ' ' + unit; });
    p.appendChild(b); list.parentNode.insertBefore(p, list.nextSibling);
  }
  function renderDS() {
    var list = $('#ds-list'); if (!list) return;
    var top = DS.length ? Math.log(DS[0].stars) : 1;
    list.innerHTML = DS.map(function (d) {
      var w = Math.max(6, Math.log(d.stars) / top * 100).toFixed(1);
      return '<li class="ds" data-kind="' + esc(d.kind) + '"><span class="ds-bar" style="--w:' + w + '%" aria-hidden="true"></span>' +
        '<span class="ds-rank">' + pad2(d.rank) + '</span>' +
        '<a class="ds-name" href="' + esc(d.url) + '" target="_blank" rel="noopener noreferrer">' + esc(d.name) + '</a>' +
        '<span class="ds-meta"><span class="star" aria-hidden="true">' + STAR + '</span><b>' + fmt(d.stars) + '</b><br>' + esc(d.lic === 'none' ? '无许可证' : d.lic) + ' · ' + (d.archived ? '<span class="ds-archived">已归档</span>' : esc(d.pushed.slice(0, 7))) + '</span>' +
        '<span class="ds-kind">' + esc(d.kind) + '</span></li>';
    }).join('');
    foldList($('#mech-list'), '个仓库'); foldList($('#xy-list'), '个仓库');
    $('#ds-count').textContent = DS.length + ' 个 · 星标为快照当天的数字';
    $('#ds-at').textContent = window.DESIGN_SYSTEMS_AT || $('#ds-at').textContent;
  }
  function renderScale() { // 看板价格条共用的对数刻度：¥10 → ¥10,000
    var scale = document.createElement('p'); scale.className = 'range-scale'; scale.setAttribute('aria-hidden', 'true');
    scale.innerHTML = '<span>¥10</span><span>¥100</span><span>¥1,000</span><span>¥10,000</span>';
    $('#board').parentNode.insertBefore(scale, $('#board'));
  }

  /* ---------- 进场动效 ---------- */
  function startCounts(list) {
    list.forEach(function (el) {
      if (el.dataset.counted) return; el.dataset.counted = '1';
      var target = +el.getAttribute('data-count'); if (!target) { el.textContent = target; return; }
      if (REDUCED) { el.textContent = fmt(target); return; }
      var t0 = performance.now(), D = 900;
      (function tick(t) { var p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(target * e); if (p < 1) requestAnimationFrame(tick); })(t0);
    });
  }
  function setupReveal() {
    var els = $$('.reveal');
    $$('.bento').forEach(function (b) { $$('.reveal', b).forEach(function (e, i) { e.style.setProperty('--d', (i * 40) + 'ms'); }); });
    if (REDUCED || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); startCounts($$('[data-count]')); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (!en.isIntersecting) return; en.target.classList.add('in'); startCounts($$('[data-count]', en.target)); io.unobserve(en.target); });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }
  function setupNav() {
    var nav = $('.nav'), ticking = false;
    function onScroll() { if (ticking) return; ticking = true; requestAnimationFrame(function () { ticking = false; nav.classList.toggle('is-scrolled', window.scrollY > 8); }); }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    var links = $$('.nav-links a');
    var spy = { ladder: '#ladder', tool: '#tool', plan: '#plan', repos: '#repos', global: '#global', design: '#design', method: '#method', verify: '#verify' };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (!en.isIntersecting) return; var id = en.target.id; links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + id); }); });
      }, { rootMargin: '-35% 0px -60% 0px' });
      Object.keys(spy).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
    }
    var menu = $('.nav-menu');
    if (menu) menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.removeAttribute('open'); });
  }

  // 可横向滚动的表格容器：只在真的溢出时可聚焦（键盘才能滚动），不溢出时移除 tabindex，免得多一个无意义的 Tab 停靠点
  function setupScrollRegions() {
    var els = $$('.scroll'); if (!els.length) return;
    var sync = function () { els.forEach(function (el) { if (el.scrollWidth > el.clientWidth + 1) el.setAttribute('tabindex', '0'); else el.removeAttribute('tabindex'); }); };
    sync(); window.addEventListener('resize', sync);
    if (window.ResizeObserver) { var ro = new ResizeObserver(sync); els.forEach(function (el) { ro.observe(el); }); }
  }

  // 验证区：读取 trials/ 里的结果文件，把数字填进便当格和表格；文件不在时保留页面里的静态文字。
  function loadVerify() {
    var bento = $('#verify-bento'); if (!bento || !window.fetch) return;
    var get = function (u) { return fetch(u, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }); };
    var js = function (u) { return get(u).then(function (t) { return JSON.parse(t); }).catch(function () { return null; }); };
    Promise.all([js('trials/t1_result.json'), js('trials/t1_live_result.json'), js('trials/t5_result.json'), js('trials/t5_live_result.json'), js('trials/t6_result.json'), get('trials/head_check.txt').catch(function () { return null; })]).then(function (r) {
      var t1 = r[0], t1l = r[1], t5 = r[2], t5l = r[3], t6 = r[4], hc = r[5];
      var set = function (id, text) { var el = document.getElementById(id); if (el && text) el.textContent = text; };
      if (t1) set('v-t1', t1.passed + '/' + t1.total + ' 通过');
      if (t1l) set('v-t1l', t1l.passed + '/' + t1l.total + ' 通过');
      var t5txt = function (x) { return '通过：axe 违规 ' + x.axeViolations + '；' + Object.keys(x.widths || {}).length + ' 个宽度无横向溢出；脚本错误 ' + x.pageErrors.length + '；对外请求 ' + x.external.length; };
      if (t5 && t5.pass) set('v-t5', t5txt(t5));
      if (t5l && t5l.pass) set('v-t5l', t5txt(t5l));
      if (t6) { var c = t6.contrast || {}, l = t6.links || {}; set('v-t6', t6.passed + '/' + t6.total + ' 通过：对比度 ' + c.checked + ' 处最低 ' + c.minRatio + '；触控目标 ' + (t6.targets ? t6.targets.checked : '—') + ' 个；外链 ' + (l.total - l.failed.length) + '/' + l.total + ' 条可达'); }
      if (hc) { var lines = hc.split('\n').filter(function (l) { return l.trim(); }); var okN = lines.filter(function (l) { return l.indexOf('200 ') === 0; }).length; set('v-head', okN + '/' + lines.length + ' 返回 200'); }
      var tiles = [];
      if (t1) tiles.push(['t1 本地', t1.passed + '/' + t1.total, '条断言通过', '核心单元 + 页面端到端，本地 Chromium', '']);
      if (t1l) tiles.push(['t1 线上', t1l.passed + '/' + t1l.total, '条断言通过', '部署到 GitHub Pages 后复跑', '']);
      if (t5) tiles.push(['axe 无障碍', String(t5.axeViolations), '处违规', '桌面 + 手机，WCAG 2.1 / 2.2 AA', '']);
      if (t6) { var l6 = t6.links || {}; tiles.push(['外链实测', String(l6.total - (l6.failed ? l6.failed.length : 0)), '条可达', '逐条打开；GitHub 链接用 gh 接口核对', '']); }
      if (tiles.length) bento.innerHTML = tiles.map(function (t) { return '<div class="bento-tile reveal in"><p class="tile-kicker">' + esc(t[0]) + '</p><p class="tile-num num">' + esc(t[1]) + '</p><p class="tile-label">' + esc(t[2]) + '</p><p class="tile-foot">' + esc(t[3]) + '</p></div>'; }).join('');
    });
  }

  /* ---------- 启动 ---------- */

  function init() {
    renderHeroCats(); renderStairs(); renderChips(); bindForm(); renderRepos(); renderDS(); renderScale();
    all(false); setupReveal(); setupNav(); setupScrollRegions(); loadVerify();

    $('#stairs').addEventListener('click', function (e) { var b = e.target.closest('.step-btn'); if (b) setLevel(+b.dataset.level, true); });
    document.addEventListener('click', function (e) { if (e.target.closest('#lv-clear')) { state.lv = null; renderStairs(); renderBoard(true); } });
    $('#cat-chips').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; state.cat = b.dataset.cat; renderChips(); renderBoard(true); });
    $('#f-sort').addEventListener('change', function () { state.sort = this.value; renderBoard(true); });
    $('#board').addEventListener('click', function (e) {
      var b = e.target.closest('.pick'); if (!b) return;
      $('#i-seg').value = b.dataset.id; $('#form').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }); $('#i-model').focus({ preventScroll: true });
    });
    $('#ds-chips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return; var k = b.dataset.kind;
      $$('.chip', this).forEach(function (c) { var on = c === b; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on); });
      $$('#ds-list .ds').forEach(function (li) { li.classList.toggle('is-hidden', !!k && li.dataset.kind !== k); });
      $('#ds-count').textContent = $$('#ds-list .ds:not(.is-hidden)').length + ' / ' + DS.length + ' · 星标为快照当天的数字';
    });
    $('#ledger').addEventListener('click', function (e) { var b = e.target.closest('.del'); if (!b) return; rows.splice(+b.dataset.i, 1); save(); all(false); });
    document.querySelectorAll('.th input').forEach(function (i) { i.addEventListener('input', function () { renderSummary(false); }); });

    function download(name, text, type) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
    $('#b-csv').addEventListener('click', function () { if (!rows.length) { $('#io-msg').textContent = '还没有样本可导出。'; return; } download('xianyu-samples.csv', N.toCSV(rows), 'text/csv'); $('#io-msg').textContent = '已导出 ' + rows.length + ' 条（CSV）。'; });
    $('#b-json').addEventListener('click', function () { if (!rows.length) { $('#io-msg').textContent = '还没有样本可导出。'; return; } var g = N.bySegment(rows), t = th(); download('xianyu-samples.json', JSON.stringify({ exportedAt: new Date().toISOString(), thresholds: t, samples: rows, summary: Object.keys(g).map(function (k) { var s = N.summarize(g[k], t); s.segment = k; return s; }) }, null, 2), 'application/json'); $('#io-msg').textContent = '已导出 ' + rows.length + ' 条（JSON）。'; });
    function importRows(list, label) {
      var ok = 0, bad = 0, seen = {};
      var keyOf = function (r) { return r.link || [r.segment, r.model, r.list_price].join('|'); }; // 有链接按链接去重，没链接按 细分|型号|价格
      rows.forEach(function (r) { seen[keyOf(r)] = 1; });
      list.forEach(function (r) { if (N.validate(r).ok) { var k = keyOf(r); if (seen[k]) { bad++; return; } seen[k] = 1; rows.push(r); ok++; } else bad++; });
      save(); all(true); $('#io-msg').textContent = label + '：导入 ' + ok + ' 条' + (bad ? '，跳过 ' + bad + ' 条（不合格、疑似联系方式或重复）' : '') + '。';
    }
    $('#b-import').addEventListener('change', function () { var f = this.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function () { importRows(N.parseCSV(rd.result), '导入 ' + f.name); }; rd.readAsText(f); this.value = ''; });
    $('#b-demo').addEventListener('click', function () { fetch(DEMO).then(function (r) { return r.text(); }).then(function (t) { importRows(N.parseCSV(t), '虚构示例'); }).catch(function () { $('#io-msg').textContent = '示例文件没读到。请确认 samples/demo-samples.csv 存在。'; }); });
    $('#b-clear').addEventListener('click', function () { if (rows.length && !confirm('清空这台浏览器里的全部 ' + rows.length + ' 条样本？')) return; rows = []; save(); all(false); $('#io-msg').textContent = rows.length ? '已清空。' : '已经是空的。'; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.__chat17 = { rows: function () { return rows; }, state: function () { return state; } };
})();
