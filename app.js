(function () {
  'use strict';
  var N = window.NicheCore, SEG = window.SEGMENTS, SL = window.SLANG || [];
  var KEY = 'chat17-samples-v1', DEMO = 'samples/demo-samples.csv';
  var $ = function (s) { return document.querySelector(s); };
  var rows = [];
  try { rows = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { rows = []; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(rows)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function th() { var o = {}; Object.keys(N.TH).forEach(function (k) { var v = parseFloat($('#th-' + k).value); o[k] = isFinite(v) ? v : N.TH[k]; }); return o; }
  function segName(id) { for (var i = 0; i < SEG.length; i++) if (SEG[i].id === id) return SEG[i].name; return id; }
  // 阶梯
  $('#ladder').innerHTML = N.LADDER.map(function (l, i) { return '<li><b>L' + (i + 1) + ' ' + l.cn + '</b><span>' + l.note + '</span></li>'; }).join('');
  // 品类筛选 + 细分下拉
  var cats = []; SEG.forEach(function (s) { if (cats.indexOf(s.cat) < 0) cats.push(s.cat); });
  $('#f-cat').innerHTML += cats.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('');
  $('#i-seg').innerHTML = SEG.map(function (s) { return '<option value="' + s.id + '">' + s.id + ' ' + esc(s.name) + '</option>'; }).join('');
  function board() {
    var cat = $('#f-cat').value, sort = $('#f-sort').value, g = N.bySegment(rows);
    var list = SEG.filter(function (s) { return !cat || s.cat === cat; }).map(function (s) { return { s: s, lv: N.chatLevel(s), n: (g[s.id] || []).length }; });
    if (sort === 'lv') list.sort(function (a, b) { return b.lv - a.lv; }); else if (sort === 'n') list.sort(function (a, b) { return b.n - a.n; });
    $('#board').innerHTML = list.map(function (x) {
      var s = x.s, cells = N.LADDER.map(function (l, i) { return '<i class="' + (i < x.lv ? 'on' : '') + '" title="L' + (i + 1) + ' ' + l.cn + '"></i>'; }).join('');
      return '<article class="parcel" data-id="' + s.id + '"><header><span class="no mono">' + s.id + '</span><span class="cat">' + esc(s.cat) + '</span></header>' +
        '<h4>' + esc(s.name) + '</h4><dl><dt>挂牌价</dt><dd class="mono">' + esc(s.price) + ' 元</dd><dt>想要</dt><dd class="mono">' + esc(s.wants) + '</dd><dt>可打开链接</dt><dd class="mono zero">' + s.links + '</dd><dt>我的样本</dt><dd class="mono">' + x.n + '</dd></dl>' +
        '<div class="lv" aria-label="对话证据到 L' + x.lv + '">' + cells + '<span>到 L' + x.lv + '</span></div><p class="note">' + esc(s.note) + '</p>' +
        '<button type="button" class="pick" data-id="' + s.id + '">抽样这个</button></article>';
    }).join('');
  }
  function summary() {
    var g = N.bySegment(rows), t = th(), ids = Object.keys(g).sort();
    if (!ids.length) { $('#summary').innerHTML = '<p class="empty">还没有样本。可以先点下面「载入虚构示例」看效果。</p>'; return; }
    $('#summary').innerHTML = ids.map(function (id) {
      var s = N.summarize(g[id], t), cls = { '待抽样': 'v0', '弱信号': 'v1', '值得深挖': 'v2', '证据较充分': 'v3' }[s.verdict];
      var pct = function (x) { return Math.round(x * 100) + '%'; };
      return '<div class="sum ' + cls + '" data-seg="' + id + '"><div class="stamp">' + s.verdict + '</div><h4>' + id + ' ' + esc(segName(id)) + '</h4>' +
        '<table class="mini"><tr><th>样本</th><td>' + s.n + '</td><th>挂牌价中位数</th><td>' + (s.priceMedian == null ? '—' : s.priceMedian + ' 元') + '</td></tr>' +
        '<tr><th>价格离散（四分位距 ÷ 中位数）</th><td>' + (s.dispersion == null ? '—' : s.dispersion.toFixed(2)) + '</td><th>想要中位数</th><td>' + (s.wantsMedian == null ? '—' : Math.round(s.wantsMedian)) + '</td></tr>' +
        '<tr><th>卖掉了 / 已下架 / 在售</th><td>' + s.sold + ' / ' + s.off + ' / ' + s.active + '</td><th>「卖掉了」占比</th><td>' + pct(s.soldRatio) + '</td></tr>' +
        '<tr><th>多件在售卖家</th><td>' + pct(s.multiRatio) + '</td><th>留了链接</th><td>' + pct(s.linkRatio) + '</td></tr></table>' +
        '<ul class="why">' + s.why.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul></div>';
    }).join('') + '<p class="tiny">结论是按阈值（建议值）机械算出来的，只决定「下一步要不要继续抽样」。「卖掉了」也可能是卖家自己标的，真实成交金额公开页看不到。</p>';
  }
  function ledger() {
    $('#cnt').textContent = rows.length + ' 条';
    $('#ledger tbody').innerHTML = rows.map(function (r, i) {
      var lk = r.link ? '<a href="' + esc(r.link) + '" rel="noopener noreferrer" target="_blank">打开</a>' : '<span class="miss">缺</span>';
      return '<tr><td class="mono">' + esc(r.segment) + '</td><td>' + esc(r.model) + '</td><td>' + esc(r.condition) + '</td><td class="mono">' + esc(r.list_price) + '</td><td class="mono">' + esc(r.wants) + '</td><td>' + esc(r.status) + '</td><td class="mono">' + esc(r.reviews) + '</td><td>' + lk + '</td><td><button type="button" class="del" data-i="' + i + '" aria-label="删除第 ' + (i + 1) + ' 条">删</button></td></tr>';
    }).join('');
  }
  function all() { board(); summary(); ledger(); }
  // 表单
  var form = $('#form');
  $('#i-model').addEventListener('input', function () { var h = N.slangHits(this.value, SL); $('#slang-warn').textContent = h.length ? '标题里有二手暗语：' + h.join('、') + '。验货时留意（词表摘自 awesome-chinese-secondhand-slang，MIT）。' : ''; });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); var r = {}; N.FIELDS.forEach(function (f) { var el = form.elements[f]; r[f] = el ? String(el.value).trim() : ''; });
    var v = N.validate(r); if (!v.ok) { $('#form-err').textContent = v.errors.join('；'); return; }
    $('#form-err').textContent = ''; rows.push(r); save(); all(); form.elements.list_price.value = ''; form.elements.wants.value = ''; form.elements.link.value = ''; form.elements.model.value = ''; $('#slang-warn').textContent = '';
    $('#io-msg').textContent = '已保存 1 条（' + r.segment + '）。';
  });
  $('#board').addEventListener('click', function (e) { var b = e.target.closest('.pick'); if (!b) return; $('#i-seg').value = b.dataset.id; $('#i-model').focus(); });
  $('#ledger').addEventListener('click', function (e) { var b = e.target.closest('.del'); if (!b) return; rows.splice(+b.dataset.i, 1); save(); all(); });
  ['#f-cat', '#f-sort'].forEach(function (s) { $(s).addEventListener('change', board); });
  document.querySelectorAll('.th input').forEach(function (i) { i.addEventListener('input', summary); });
  function download(name, text, type) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  $('#b-csv').addEventListener('click', function () { download('xianyu-samples.csv', N.toCSV(rows), 'text/csv'); });
  $('#b-json').addEventListener('click', function () { var g = N.bySegment(rows), t = th(); download('xianyu-samples.json', JSON.stringify({ exportedAt: new Date().toISOString(), thresholds: t, samples: rows, summary: Object.keys(g).map(function (k) { var s = N.summarize(g[k], t); s.segment = k; return s; }) }, null, 2), 'application/json'); });
  function importRows(list, label) { var ok = 0, bad = 0; list.forEach(function (r) { if (N.validate(r).ok) { rows.push(r); ok++; } else bad++; }); save(); all(); $('#io-msg').textContent = label + '：导入 ' + ok + ' 条，跳过 ' + bad + ' 条（不合格或含疑似联系方式）。'; }
  $('#b-import').addEventListener('change', function () { var f = this.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function () { importRows(N.parseCSV(rd.result), '导入 ' + f.name); }; rd.readAsText(f); this.value = ''; });
  $('#b-demo').addEventListener('click', function () { fetch(DEMO).then(function (r) { return r.text(); }).then(function (t) { importRows(N.parseCSV(t), '虚构示例'); }); });
  $('#b-clear').addEventListener('click', function () { if (!rows.length || confirm('清空这台浏览器里的全部 ' + rows.length + ' 条样本？')) { rows = []; save(); all(); $('#io-msg').textContent = '已清空。'; } });
  all();
  window.__chat17 = { rows: function () { return rows; } };
})();
