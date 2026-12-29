/* Tentative – the board maker, the weekly group goal and the camp story. */
window.More = function (X) {
'use strict';
var esc = X.esc, app = document.querySelector('#app'), E = null;
function $(s) { return document.querySelector(s); }
/* ---------- board maker ---------- */
function blank(n) { E = { n: n, reg: new Array(n * n).fill(-1), pen: 0, hist: [] }; draw(); }
function maker() {
  if (!X.F.me()) return X.F.person(null, maker);
  X.sheet('<h2>Make a board</h2><p class="soft">Paint the patches, and the game checks that it can be solved. Then send it to someone.</p><div class="btns">' + [5, 6, 7].map(function (n) { return '<button class="btn main" data-a="n ' + n + '">' + n + '×' + n + '</button>'; }).join('') + '</div>' + (X.S.mine.length ? '<h3>Your boards</h3>' + X.S.mine.map(function (m, i) { return '<div class="item"><span class="sp"><h3>' + esc(m.name) + '</h3><span class="soft small">' + Math.sqrt(m.b.length - 1) + '×' + Math.sqrt(m.b.length - 1) + '</span></span><button class="btn" data-a="p ' + i + '">Play</button><button class="icon" data-a="d ' + i + '" aria-label="Delete ' + esc(m.name) + '">' + IC.cross + '</button></div>'; }).join('') : '') + '<button class="btn" data-a="x">Close</button>',
    { n: function (n) { X.hide(); blank(+n); }, p: function (i) { X.hide(); X.play('u:' + X.S.mine[i].b); }, d: function (i) { X.S.mine.splice(i, 1); X.save(); maker(); }, x: X.hide });
}
function draw() {
  X.enter(); var n = E.n, col = X.look().set;
  app.innerHTML = '<div class="game"><div class="row"><button class="icon" data-a="exit" aria-label="Back">' + IC.back + '</button><div class="head sp"><b>Make a board</b><span class="soft small">' + n + '×' + n + ', ' + n + ' patches</span></div><button class="icon" data-a="undo" aria-label="Undo">' + IC.undo + '</button></div><div class="stage"><div class="maker" style="grid-template:repeat(' + n + ',1fr)/repeat(' + n + ',1fr)" role="grid" aria-label="Board to paint"></div></div><div class="foot"><div class="say" aria-live="polite">Pick a colour, then drag to paint a patch.</div><div class="pens"></div><div class="btns"><button class="btn" data-a="fix">Finish it for me</button><button class="btn main" data-a="check">Check it</button></div></div></div>';
  X.bind(app, { exit: function () { E = null; X.show('family'); }, undo: function () { if (E.hist.length) { E.reg = E.hist.pop(); paint(); } }, pen: function (i) { E.pen = +i; paint(); }, fix: fix, check: check });
  var bd = $('.maker'), h = '', i, on = false; for (i = 0; i < n * n; i++) h += '<i></i>'; bd.innerHTML = h;
  function dab(e) { var r = bd.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * n), y = Math.floor((e.clientY - r.top) / r.height * n); if (x < 0 || y < 0 || x >= n || y >= n) return; var c = y * n + x; if (E.reg[c] !== E.pen) { E.reg[c] = E.pen; X.snd('x'); paint(); } }
  bd.onpointerdown = function (e) { on = true; E.hist.push(E.reg.slice()); if (E.hist.length > 60) E.hist.shift(); try { bd.setPointerCapture(e.pointerId); } catch (x) {} dab(e); }; bd.onpointermove = function (e) { if (on) dab(e); }; bd.onpointerup = bd.onpointercancel = function () { on = false; };
  E.col = col; paint();
}
function paint() {
  var n = E.n; [].forEach.call($('.maker').children, function (e, c) { var g = E.reg[c]; function edge(d, ok) { return !ok || E.reg[d] !== g ? '3px' : '0'; } e.style.background = g < 0 ? '' : E.col[g].hex; e.style.borderWidth = edge(c - n, c >= n) + ' ' + edge(c + 1, c % n < n - 1) + ' ' + edge(c + n, c < n * n - n) + ' ' + edge(c - 1, c % n); });
  $('.pens').innerHTML = E.col.slice(0, n).map(function (c, i) { return '<button data-a="pen ' + i + '" class="' + (E.pen === i ? 'on' : '') + '" aria-pressed="' + (E.pen === i) + '" aria-label="' + c.name + '" style="background:' + c.hex + '">' + E.reg.filter(function (g) { return g === i; }).length + '</button>'; }).join('');
}
function say(t) { $('.say').textContent = t; }
function near(c, n) { var o = []; if (c >= n) o.push(c - n); if (c < n * n - n) o.push(c + n); if (c % n) o.push(c - 1); if (c % n < n - 1) o.push(c + 1); return o; }
function trouble() { // plain words for what is missing, or ''
  var n = E.n, g, empty = E.reg.filter(function (x) { return x < 0; }).length; if (empty) return empty + ' square' + (empty > 1 ? 's' : '') + ' left to paint.';
  for (g = 0; g < n; g++) { var cells = E.reg.map(function (x, c) { return x === g ? c : -1; }).filter(function (c) { return c >= 0; }); if (!cells.length) return 'Use every colour. There’s no ' + E.col[g].name + ' patch yet.'; var seen = {}, st = [cells[0]], k = 0; seen[cells[0]] = 1; while (st.length) { k++; near(st.pop(), n).forEach(function (d) { if (E.reg[d] === g && !seen[d]) { seen[d] = 1; st.push(d); } }); } if (k !== cells.length) return 'The ' + E.col[g].name + ' patch is in two pieces. Join them up.'; }
  return '';
}
function letters(reg) { var m = {}, z = 0; return reg.map(function (g) { return String.fromCharCode(97 + (g in m ? m[g] : (m[g] = z++))); }).join(''); }
function grade(str) { var r = Logic.rate(Logic.make(str, true), 6); return !r.ok ? '' : r.tier <= 2 ? 'E' : r.tier === 3 ? 'N' : r.tier === 4 ? 'H' : 'U'; }
function check() {
  var t = trouble(); if (t) { X.snd('bad'); return say(t); } var s = Logic.solve(E.reg, E.n, 2);
  if (!s.length) { X.snd('bad'); return say('This one can’t be solved. Move a few squares, or tap Finish it for me.'); } if (s.length > 1) { X.snd('bad'); return say('Close! It has more than one answer. Shrink a patch, or tap Finish it for me.'); }
  var str = letters(E.reg), d = grade(str); if (!d) { X.snd('bad'); return say('It needs guessing to solve. Change a few squares, or tap Finish it for me.'); } done(d + str);
}
function done(b) {
  X.snd('win'); X.celebrate(); X.S.feat.maker = 1;
  X.sheet('<h2>It works!</h2><p class="soft">Exactly one answer, and it’s ' + X.DNAME[b[0]] + '. Give it a name.</p><label class="field-in">Name<input id="bn" maxlength="18" autocomplete="off" placeholder="My board"></label><button class="btn main" data-a="ok">Save and play it</button><button class="btn" data-a="x">Keep editing</button>', { x: X.hide, ok: function () { var n = $('#bn').value.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 18) || 'My board'; X.S.mine = X.S.mine.filter(function (m) { return m.b !== b; }); X.S.mine.unshift({ b: b, name: n }); X.S.mine = X.S.mine.slice(0, 20); X.save(); X.hide(); E = null; X.play('u:' + b); X.toast('Solve it, then challenge someone to beat your time.'); } });
}
function fix() { // keep as much of the drawing as possible
  var n = E.n, start = E.reg.slice(), best = null, t0 = Date.now(), m = Gen.maker(Math.random); say('Finishing it…');
  (function slice() {
    if (!E) return; var end = Date.now() + 14; while (Date.now() < end) { var r = m.complete(start, n); if (r && grade(letters(r))) { var k = r.filter(function (g, c) { return g === start[c]; }).length; if (!best || k > best.k) best = { r: r, k: k }; } }
    if (Date.now() - t0 < (best ? 900 : 6000)) return setTimeout(slice, 0);
    if (!best) return say('That drawing is too tricky to finish. Clear part of it and try again.'); E.hist.push(E.reg.slice()); E.reg = best.r; paint(); say('Done. Tap Check it to save.'); X.snd('coin');
  })();
}
/* ---------- weekly group goal ---------- */
function goal(list, wk) { var n = list.reduce(function (a, p) { return a + (p.k === wk ? p.c : 0); }, 0), t = Math.max(20, Math.min(200, list.length * 10)); return { n: n, t: t }; }
function goalBox(list, gid) {
  if (list.length < 2) return ''; var wk = X.monday(), g = goal(list, wk), hit = g.n >= g.t;
  if (hit && X.S.week.k === wk && X.S.week.n > 0 && X.S.feat.goal !== wk) { X.S.feat.goal = wk; X.S.mallow += 10; X.save(); setTimeout(function () { X.toast('Group goal reached! 10 marshmallows for you.'); X.snd('win'); }, 300); }
  return '<div class="item flat"><span class="sp"><h3>' + (hit ? 'Group goal reached' : 'This week’s group goal') + '</h3><span class="soft small">' + (hit ? 'Everyone who solved a board gets 10 marshmallows.' : g.t + ' boards between you by Sunday, for 10 marshmallows each') + '</span><span class="bar"><i style="width:' + Math.min(100, g.n / g.t * 100) + '%"></i></span></span><b>' + g.n + '/' + g.t + '</b></div>';
}
/* ---------- camp story ---------- */
function story() {
  var s = X.S, st = s.st, m = X.F.me(), bosses = Object.keys(s.boss || {}).length, best = Object.keys(s.best).map(function (k) { return { k: k, b: s.best[k].b, n: parseInt(k, 10) }; }).sort(function (a, b) { return b.n - a.n || a.b - b.b; })[0], clean = st.solved ? Math.round(st.flawless / st.solved * 100) : 0;
  var rows = [[st.solved, 'boards solved'], [clean + '%', 'without a mistake'], [st.longest, 'day best streak'], [bosses + '/' + X.bosses(), 'bosses beaten'], [s.blitz || 0, 'best Blitz'], [Object.keys(s.badges || {}).length, 'badges']];
  X.sheet('<div class="story">' + X.img('camp_night' + X.stage(), 'storybg') + '<div class="storyin">' + face(m.who, 'huge') + '<h2>' + esc(m.name) + '’s camp story</h2><div class="storyg">' + rows.map(function (r) { return '<div><b>' + r[0] + '</b>' + r[1] + '</div>'; }).join('') + '</div>' + (best ? '<p>Fastest ' + best.n + '×' + best.n + ': ' + X.fmt(best.b) + '</p>' : '') + '</div></div><button class="btn main" data-a="s">' + IC.share + 'Share it</button><button class="btn" data-a="x">Close</button>',
    { x: X.hide, s: function () { X.send('🏕️ ' + m.name + '’s camp story in Tentative\n⛺ ' + st.solved + ' boards solved, ' + clean + '% without a mistake\n🔥 Best streak: ' + st.longest + ' days\n🐻 Bosses beaten: ' + bosses + ' of ' + X.bosses() + '\n' + X.home()); } });
}
return { maker: maker, story: story, goalBox: goalBox, goal: goal, grade: grade, get E() { return E; }, close: function () { E = null; } };
};
