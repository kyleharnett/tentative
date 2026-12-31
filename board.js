/* Tentative – the board. Patches are raised slabs of ground drawn on a canvas; tappable squares sit on top. */
(function (root) {
'use strict';
var TEX = {}, live = [];
['grass', 'sand', 'stone', 'water', 'wood'].forEach(function (k) { var i = new Image(); i.onload = function () { TEX[k] = i; repaint(); }; i.src = 'img/g_' + k + '.webp'; });
function repaint() { live = live.filter(function (v) { return document.contains(v.el); }); live.forEach(function (v) { v.paint(); }); }
root.addEventListener('resize', repaint);

function rgb(h) { return [1, 3, 5].map(function (k) { return parseInt(h.substr(k, 2), 16); }); }
function shade(h, f) { return 'rgb(' + rgb(h).map(function (v) { return Math.min(255, v * f) | 0; }) + ')'; }

function choose(P, set) { // give neighbouring patches the most different colours available
  var n = P.m || P.n, w = P.n, adj = [], got = [], used = {}, i;
  function dist(a, b) { var x = rgb(a), y = rgb(b); return Math.sqrt(2 * Math.pow(x[0] - y[0], 2) + 4 * Math.pow(x[1] - y[1], 2) + 3 * Math.pow(x[2] - y[2], 2)); }
  for (i = 0; i < n; i++) adj.push({});
  P.reg.forEach(function (g, c) { [c % w < w - 1 ? c + 1 : -1, c + w < P.N ? c + w : -1].forEach(function (d) { if (d >= 0 && P.reg[d] !== g) adj[g][P.reg[d]] = adj[P.reg[d]][g] = 1; }); });
  for (i = 0; i < n; i++) {
    var best = -1, bi = 0;
    set.forEach(function (c, j) { if (used[j]) return; var m = 420; Object.keys(adj[i]).forEach(function (g) { if (got[g] !== undefined) m = Math.min(m, dist(c.hex, set[got[g]].hex)); }); m += ((j * 7 + n * 5) % 12) * 4; if (m > best) { best = m; bi = j; } });
    got[i] = bi; used[bi] = 1;
  }
  return got.map(function (j) { return { name: set[j].name, hex: set[j].hex, j: j }; });
}

function outline(P, g) { // clockwise corner loops around a patch
  var n = P.n, W = n + 1, next = {}, loops = [], c, k;
  function put(a, b) { (next[a] = next[a] || []).push(b); }
  function dir(a, b) { var d = b - a; return d === 1 ? 0 : d === W ? 1 : d === -1 ? 2 : 3; }
  for (c = 0; c < P.N; c++) if (P.reg[c] === g) {
    var r = c / n | 0, q = c % n, tl = r * W + q;
    if (!r || P.reg[c - n] !== g) put(tl, tl + 1);
    if (q === n - 1 || P.reg[c + 1] !== g) put(tl + 1, tl + W + 1);
    if (r === n - 1 || P.reg[c + n] !== g) put(tl + W + 1, tl + W);
    if (!q || P.reg[c - 1] !== g) put(tl + W, tl);
  }
  for (k in next) while (next[k].length) {
    var a = +k, b = next[k].pop(), path = [[a, dir(a, b)]];
    while (b !== +k) {
      var o = next[b], pick = 0, turn = (path[path.length - 1][1] + 1) % 4;
      o.forEach(function (x, i) { if (dir(b, x) === turn) pick = i; });
      var t = o.splice(pick, 1)[0]; path.push([b, dir(b, t)]); b = t;
    }
    loops.push(path.map(function (p, i) { return { x: p[0] % W, y: p[0] / W | 0, a: path[(i + path.length - 1) % path.length][1], b: p[1] }; }).filter(function (p) { return p.a !== p.b; }));
  }
  return loops;
}

function pattern(x, j, w) {
  if (!j) return; x.strokeStyle = x.fillStyle = 'rgba(0,0,0,.36)'; x.lineWidth = j > 7 ? 2.6 : 1.4; var s = j > 7 ? 12 : 8, a, b;
  if (j === 2 || j === 6) { for (a = 4; a < w; a += 9) for (b = 4; b < w; b += 9) { x.beginPath(); x.arc(a, b, j === 2 ? 1.6 : 2.8, 0, 7); if (j === 2) x.fill(); else x.stroke(); } return; }
  x.beginPath();
  for (a = -w; a < w * 2; a += s) {
    if (j === 1 || j === 8 || j === 9) { x.moveTo(a, 0); x.lineTo(a + w, w); } if (j === 5 || j === 9) { x.moveTo(a, 0); x.lineTo(a - w, w); }
    if (j === 3 || j === 7 || j === 11) { x.moveTo(0, a); x.lineTo(w, a); } if (j === 4 || j === 7 || j === 10) { x.moveTo(a, 0); x.lineTo(a, w); }
  }
  x.stroke();
}

/* look() returns {set: twelve colours, contrast: bool} */
function make(bd, P, look) {
  var n = P.n, h = '<canvas></canvas>', i, V = { el: bd }, loops = [], IN = [[0, 1], [-1, 0], [0, -1], [1, 0]];
  bd.style.gridTemplate = 'repeat(' + n + ',1fr)/repeat(' + n + ',1fr)';
  for (i = 0; i < P.N; i++) h += '<div class="cell" role="gridcell" tabindex="' + (i ? -1 : 0) + '" style="z-index:' + (2 + (i / n | 0)) + '"></div>';
  bd.innerHTML = h; V.cells = [].slice.call(bd.querySelectorAll('.cell'));
  for (i = 0; i < (P.m || n); i++) loops.push(outline(P, i));
  if (P.rule && root.SIDES) root.SIDES.furnish(bd, P, V.cells);
  V.paint = function () {
    var L = look(), Fr = L.frame || FRAMES.timber.c, col = choose(P, L.set), cv = bd.firstChild, w = bd.clientWidth, k = Math.min(3, root.devicePixelRatio || 1), x = cv.getContext('2d'), u = w / n, gap = u * .035 + .6, rad = u * .17, deep = Math.max(3, u * .1), fr = 9, pad = 26, lift = deep * .6, g, d;
    V.names = col.map(function (c) { return c.name; }); bd.classList.toggle('pat', L.contrast); if (!w) return; bd.style.setProperty('--sq', u + 'px');
    cv.width = cv.height = Math.round((w + pad * 2) * k); cv.style.cssText = 'left:' + -pad + 'px;top:' + -pad + 'px;width:' + (w + pad * 2) + 'px;height:' + (w + pad * 2) + 'px';
    x.setTransform(k, 0, 0, k, pad * k, pad * k);
    // a planed timber frame around dark earth
    function slab(q, r, d) { x.beginPath(); x.moveTo(-q + r, -q + d); x.arcTo(w + q, -q + d, w + q, w + q + d, r); x.arcTo(w + q, w + q + d, -q, w + q + d, r); x.arcTo(-q, w + q + d, -q, -q + d, r); x.arcTo(-q, -q + d, w + q, -q + d, r); x.closePath(); }
    x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 12 * k; x.shadowOffsetY = 5 * k; x.fillStyle = Fr[2]; slab(fr, 15, 5); x.fill(); x.restore();
    x.save(); slab(fr, 15, 0); x.clip(); var wd = x.createLinearGradient(0, -fr, 0, w + fr); wd.addColorStop(0, Fr[0]); wd.addColorStop(1, Fr[1]); x.fillStyle = wd; x.fillRect(-fr, -fr, w + 2 * fr, w + 2 * fr);
    if (Fr[4]) { x.strokeStyle = Fr[4]; x.lineWidth = 9; x.beginPath(); for (g = -w - 40; g < w * 2 + 40; g += 24) { x.moveTo(g, -fr); x.lineTo(g + w + 2 * fr, w + fr); } x.stroke(); }
    if (TEX.wood) { x.globalCompositeOperation = 'overlay'; x.globalAlpha = .3; x.drawImage(TEX.wood, -fr, -fr, w + 2 * fr, w + 2 * fr); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; }
    x.lineWidth = 2; x.strokeStyle = Fr[3]; x.globalAlpha = .75; slab(fr - 1, 14, .4); x.stroke(); x.globalAlpha = 1; x.restore();
    slab(2.5, 8, 0); x.fillStyle = '#24160C'; x.fill(); x.lineWidth = 1.5; x.strokeStyle = 'rgba(40,18,4,.8)'; x.stroke();
    function trace(g, dy) {
      x.beginPath();
      loops[g].forEach(function (l) {
        var pt = l.map(function (p) { return [p.x * u + (IN[p.a][0] + IN[p.b][0]) * gap, p.y * u + (IN[p.a][1] + IN[p.b][1]) * gap + dy]; }), m = pt.length, i;
        x.moveTo((pt[m - 1][0] + pt[0][0]) / 2, (pt[m - 1][1] + pt[0][1]) / 2);
        for (i = 0; i < m; i++) { var a = pt[i], b = pt[(i + 1) % m]; x.arcTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, rad); }
        x.closePath();
      });
    }
    for (g = 0; g < (P.m || n); g++) {
      var c = col[g].hex, c0 = c, t = TEX[groundOf(col[g].name)];
      x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = deep * k; x.shadowOffsetY = deep * .4 * k; x.fillStyle = shade(c, .5); trace(g, lift); x.fill('evenodd'); x.restore();
      for (d = lift; d > 0; d -= .5) { x.fillStyle = shade(c, .5 + .14 * (1 - d / lift)); trace(g, d); x.fill('evenodd'); }
      x.save(); trace(g, 0); x.fillStyle = c; x.fill('evenodd'); x.clip('evenodd');
      if (L.contrast) pattern(x, col[g].j, w);
      else if (t) { x.globalCompositeOperation = 'overlay'; x.globalAlpha = .62; x.drawImage(t, 0, 0, w, w); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; }
      var lg = x.createLinearGradient(0, 0, w * .7, w); lg.addColorStop(0, 'rgba(255,255,255,.2)'); lg.addColorStop(.5, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(20,20,50,.16)'); x.fillStyle = lg; x.fillRect(0, 0, w, w);
      // every square is its own bevelled tile, with a groove between tiles
      var cells = P.units[2 * n + g], gr = Math.max(1, u * .032), rr = u * .11, e = Math.max(1, u * .035);
      function tile(c, i, dy) { var a = c % n * u + i, b = (c / n | 0) * u + i + (dy || 0), z = u - 2 * i; x.beginPath(); x.moveTo(a + rr, b); x.arcTo(a + z, b, a + z, b + z, rr); x.arcTo(a + z, b + z, a, b + z, rr); x.arcTo(a, b + z, a, b, rr); x.arcTo(a, b, a + z, b, rr); x.closePath(); }
      x.fillStyle = shade(c0, .56); x.globalAlpha = .82; x.beginPath(); cells.forEach(function (c) { var a = c % n * u, b = (c / n | 0) * u; if (c % n < n - 1 && P.reg[c + 1] === g) x.rect(a + u - gr, b, gr * 2, u); if (c + n < P.N && P.reg[c + n] === g) x.rect(a, b + u - gr, u, gr * 2); }); x.fill(); x.globalAlpha = 1;
      cells.forEach(function (c) {
        var a = c % n * u, b = (c / n | 0) * u, q = x.createLinearGradient(a, b, a + u * .35, b + u); q.addColorStop(0, 'rgba(255,255,255,' + ((c % n + (c / n | 0)) % 2 ? .26 : .15) + ')'); q.addColorStop(.55, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(0,0,0,.13)');
        x.fillStyle = q; tile(c, gr); x.fill();
        x.save(); tile(c, gr); x.clip(); x.lineWidth = e * 2; x.strokeStyle = 'rgba(0,0,0,.22)'; tile(c, gr - e * .2, -e * .9); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.6)'; tile(c, gr - e * .2, e * .9); x.lineWidth = e; x.stroke(); x.restore();
      });
      var lw = x.lineWidth = Math.max(2.4, u * .085);
      x.strokeStyle = 'rgba(0,0,0,.2)'; trace(g, -lw * .35); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.5)'; trace(g, lw * .45); x.stroke();
      x.restore(); trace(g, 0); x.lineWidth = 1; x.strokeStyle = shade(c, .62); x.stroke();
    }
    if (P.rule && root.SIDES) root.SIDES.water(x, P, u);
  };
  V.paint(); live.push(V); var was = bd.clientWidth; // the board shrinks when the text under it grows
  if (root.ResizeObserver) { var ro = new ResizeObserver(function () { if (!document.contains(bd)) return ro.disconnect(); if (bd.clientWidth !== was) { was = bd.clientWidth; V.paint(); } }); ro.observe(bd); }
  return V;
}

/* Tap, drag, mouse, keyboard and screen reader input. A = {n, cells, get, on, start, mark, end, tap, flip?, toggle?, step?, pitch?} */
function input(bd, A) {
  var d = null, n = A.n;
  function at(e) {
    var r = bd.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (A.flip) { x = 1 - x; y = 1 - y; } x = Math.floor(x * n); y = Math.floor(y * n);
    return x < 0 || y < 0 || x >= n || y >= n ? -1 : y * n + x;
  }
  function mark(c) { if (A.get(c) === d.from) A.mark(c, d.to); }
  bd.addEventListener('pointerdown', function (e) {
    if (!A.on() || d || e.button > 0) return; var c = at(e); if (c < 0) return;
    d = { id: e.pointerId, start: c, cur: c, moved: false, from: A.get(c), to: A.get(c) ? 0 : 1 }; try { bd.setPointerCapture(e.pointerId); } catch (x) {}
  });
  bd.addEventListener('pointermove', function (e) {
    if (!d || e.pointerId !== d.id) return; var c = at(e); if (c < 0 || c === d.cur) return;
    if (!d.moved) { d.moved = true; A.start(); if (d.from === 2) { d.from = 0; d.to = 1; } else mark(d.start); }
    var r0 = d.cur / n | 0, c0 = d.cur % n, r1 = c / n | 0, c1 = c % n, k = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0));
    for (var i = 1; i <= k; i++) mark(Math.round(r0 + (r1 - r0) * i / k) * n + Math.round(c0 + (c1 - c0) * i / k));
    d.cur = c;
  });
  function up(e) { if (!d || e.pointerId !== d.id) return; var x = d; d = null; if (x.moved) A.end(); else if (e.type === 'pointerup' && A.on()) A.tap(x.start); }
  bd.addEventListener('pointerup', up); bd.addEventListener('pointercancel', up);
  bd.addEventListener('contextmenu', function (e) { e.preventDefault(); if (e.pointerType === 'touch' || !A.toggle) return; var c = at(e); if (c >= 0 && A.on() && A.get(c) < 2) A.toggle(c); });
  if (!A.step) return;
  bd.addEventListener('click', function (e) { if (e.detail === 0) { var c = A.cells.indexOf(e.target.closest('.cell')); if (c >= 0 && A.on()) A.step(c); } });
  bd.addEventListener('keydown', function (e) {
    var c = A.cells.indexOf(e.target), m = { ArrowUp: c - n, ArrowDown: c + n, ArrowLeft: c % n ? c - 1 : c, ArrowRight: (c + 1) % n ? c + 1 : c }[e.key];
    if (c < 0) return; if (m !== undefined) { e.preventDefault(); if (A.cells[m]) A.cells[m].focus(); }
    if (e.key === 'Enter') { e.preventDefault(); if (A.on()) A.pitch(c); }
    if (e.key === ' ' || e.key === 'x') { e.preventDefault(); if (A.on() && A.get(c) < 2) A.toggle(c); }
  });
}
root.Board = { make: make, input: input };
})(window);
