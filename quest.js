/* Tentative – adventures: cutscenes, bosses, and the Blitz and Long Hike challenges. */
window.Quest = function (X) {
'use strict';
var esc = X.esc, fmt = X.fmt, cut = document.querySelector('#cut');
function $(s) { return document.querySelector(s); }
function wait(ms, f) { return setTimeout(f, ms); }
function rnd(a) { return a[Math.random() * a.length | 0]; }

/* ---------- cutscenes ----------
   beats: {say, by:'boss'|'me'|'', bg:'day'|'night', from/to camp stage, fx:'shake'|'dark'|'boom', prop} */
var cutEnd = null;
var cutBoss = null;
function scene(beats, then, boss) {
  cutBoss = boss || null;
  var i = -1, me = X.F.me() || { name: 'Camper', who: 'bear' }, ready = 0; cutEnd = finish; cut.hidden = false;
  cut.innerHTML = '<div class="reel"></div><i class="lb"></i><i class="lb low"></i><div class="cast me">' + critter(me.who) + '</div><div class="cast foe">' + (boss ? X.img('boss_' + boss.k) : '') + '</div><div class="cast thing"></div><div class="line" aria-live="polite"></div><button class="cutskip">Skip</button>';
  function next() {
    if (Date.now() < ready) return; ready = Date.now() + 260; var b = beats[++i]; if (!b) return finish();
    var reel = cut.querySelector('.reel'), bg = b.bg && 'camp_' + b.bg + (b.stage === undefined ? X.stage() : b.stage);
    if (bg && reel.dataset.bg !== bg) { reel.dataset.bg = bg; var im = document.createElement('div'); im.className = 'shot s' + i % 3; im.style.backgroundImage = 'url(img/' + bg + '.webp)'; reel.appendChild(im); if (reel.children.length > 2) reel.removeChild(reel.firstChild); }
    cut.className = 'by-' + (b.by || 'none') + (b.fx ? ' fx-' + b.fx : '') + (b.away ? ' gone' : '') + (b.whole ? ' whole' : ''); if (b.fx) { void cut.offsetWidth; cut.classList.add('now'); }
    var th = cut.querySelector('.thing'); th.innerHTML = b.prop ? X.img(b.prop) : ''; th.classList.toggle('on', !!b.prop);
    cut.querySelector('.line').innerHTML = (b.by ? '<b>' + esc(b.by === 'me' ? me.name : boss.name) + '</b>' : '') + '<p>' + b.say + '</p><small>Tap to go on</small>';
    X.snd(b.fx === 'boom' || b.fx === 'shake' || b.fx === 'dark' ? 'boom' : b.fx === 'win' ? 'win' : 'x');
  }
  function finish() { if (!cutEnd) return; cutEnd = null; cut.hidden = true; cut.innerHTML = ''; cutBoss = null; if (then) then(); X.music(); }
  cut.onclick = function (e) { if (e.target.closest('.cutskip')) finish(); else next(); };
  next(); X.music();
}
/* the camp grew: fade from how it was to how it is */
function reveal(from, to) { scene([{ bg: 'day', stage: from, say: 'While your family was out solving boards, something turned up at camp.', away: 1, whole: 1 }, { bg: 'day', stage: to, fx: 'win', say: '<strong>' + CAMP[to][1] + '!</strong> ' + CAMP[to][0] + ' boards solved together.', away: 1, whole: 1 }], function () { X.celebrate(); }); }

/* ---------- bosses ---------- */
var BOSSES = [
  { k: 'raccoon', name: 'Rascal', what: 'the marshmallow thief', trick: 'steal', tip: 'He swipes one of your ✕ marks every 12 seconds. Remember your reasoning.', full: ['7N'], soft: ['6E'], bg: 'night',
    open: [['', 'Late at night, something rustles by the picnic table.', 'p_mallow'], ['boss', 'Ooh, marshmallows. And look at all these little ✕ marks. Mine now!'], ['me', 'Hey! Those took me ages!']],
    end: [['boss', 'Fine, fine. Take your camp back. You’re quick.'], ['me', 'You can stay for one marshmallow. One.']], jeer: ['Yoink!', 'Finders keepers!', 'You weren’t using that, were you?'] },
  { k: 'frog', name: 'Croaker', what: 'the weather-maker', trick: 'fog', tip: 'Fog hides parts of the board and drifts every 9 seconds. Watch what it uncovers.', full: ['8N'], soft: ['6E'], bg: 'day',
    open: [['', 'A grey mist rolls in off the lake.'], ['boss', 'Lovely day for a fog. Can’t have you seeing where you’re going!'], ['me', 'I’ll wait it out. Fog always moves.']],
    end: [['boss', 'Ribbit. You saw right through me.'], ['me', 'The canoe’s yours if you clear the lake.']], jeer: ['Lost already?', 'Can’t see a thing, can you?', 'More fog, I think.'] },
  { k: 'owl', name: 'Professor Hoot', what: 'who turns out the lights', trick: 'dark', tip: 'You can only see near your last tap and around your tents. Tap around to explore.', full: ['8H'], soft: ['7E'], bg: 'night',
    open: [['', 'Every lantern in camp goes out at once.', 'p_lantern_off', 'dark'], ['boss', 'I give hints all day long. Tonight you get none. Whooo needs light?'], ['me', 'My tents still glow. That’s enough.']],
    end: [['boss', 'Splendid reasoning. Full marks.'], ['me', 'Does this mean my hints are safe?']], jeer: ['Hooo dear.', 'Think it through.', 'That one was in the textbook.'] },
  { k: 'moose', name: 'Big Antlers', what: 'on the charge', trick: 'charge', tip: 'Finish before he reaches camp. A mistake brings him 20 seconds closer.', full: ['8H'], soft: ['7E'], time: [300, 420], bg: 'day',
    open: [['', 'The ground starts to shake.', '', 'shake'], ['boss', 'THIS IS MY MEADOW. I’M COMING THROUGH!', '', 'shake'], ['me', 'Then I’d better get these tents up fast.']],
    end: [['boss', 'Hm. You left room for me to walk through. Very thoughtful.'], ['me', 'No two tents touching. It’s the rule.']], jeer: ['Closer!', 'MOVE IT!', 'I can smell the pancakes!'] },
  { k: 'bear', name: 'Old Grizz', what: 'king of the campground', trick: 'all', tip: 'Three boards, one set of lanterns. He borrows a trick for each: stealing, fog, then darkness.', full: ['7N', '8H', '9H'], soft: ['5E', '6E', '7E'], bg: 'night',
    open: [['', 'The forest goes quiet. Too quiet.'], ['boss', 'So you’re the one who beat Rascal, Croaker, Hoot and Antlers.', '', 'shake'], ['boss', 'This has been my campground for forty winters. Prove you belong here.', '', 'boom'], ['me', 'Three boards. You’re on.']],
    end: [['boss', 'Forty winters, and nobody has ever pitched a camp like that.'], ['me', 'There’s room at the fire. There’s always room.'], ['', 'And that is how Old Grizz got his own chair by the campfire.', 'p_trophy']], jeer: ['Grrr. Sloppy.', 'My cubs pitch better.', 'Is that all?'] }
];
var gentle = null;
function wins() { return X.S.boss || (X.S.boss = {}); }
function opened(i) { return i === 0 || wins()[BOSSES[i - 1].k]; }
function nextBoss() { return BOSSES.filter(function (b, i) { return !wins()[b.k]; })[0]; }
function beats(rows, b) { return rows.map(function (r, i) { return { by: r[0], say: r[1], prop: r[2], fx: r[3], bg: b.bg, away: !r[0] }; }); }
function meet(i) {
  var b = BOSSES[i]; if (!opened(i)) return X.toast('Beat ' + BOSSES[i - 1].name + ' first.');
  function ready() { ask(b, function () { start(b); }); }
  if (!X.F.me()) return X.F.person(null, function () { meet(i); });
  scene(beats(b.open, b), ready, b);
}
function start(b, hold) { var r = { kind: 'boss', q: 1, b: b, title: b.name, lamps: 3, list: gentle ? b.soft : b.full, at: 0, t: 0, left: b.time ? b.time[gentle ? 1 : 0] : 0, max: b.time ? b.time[gentle ? 1 : 0] : 0, soft: gentle, miss: 0 }; if (!hold) deal(r); return r; }
function trickNow(r) { return !r.b ? [] : r.b.tricks || (r.b.trick === 'all' ? [['steal', 'fog', 'dark'][r.at]] : [r.b.trick]); }
function has(r, t) { return r.tricks && r.tricks.indexOf(t) >= 0; }

/* ---------- weekly boss: the same boss, board and pair of tricks on every phone ---------- */
var PAIRS = [['steal', 'fog'], ['fog', 'dark'], ['steal', 'dark'], ['fog', 'charge'], ['steal', 'charge'], ['dark', 'charge']], SAY = { steal: 'swipes a ✕ every 12 seconds', fog: 'brings drifting fog', dark: 'turns out the lights', charge: 'is charging at your camp' };
function wkNo() { var p = X.monday().split('-'); return Math.round(Date.UTC(+p[0], p[1] - 1, +p[2]) / 6048e5); }
function bounty() { var w = wkNo(), b = BOSSES[w % 5], t = PAIRS[w % 6], o = {}; Object.keys(b).forEach(function (k) { o[k] = b[k]; }); o.tricks = t; o.trick = t.indexOf('charge') >= 0 ? 'charge' : t[0]; o.time = o.trick === 'charge' ? [360, 480] : null; o.week = X.monday(); o.full = [['8N', '8H', '9H'][w % 3]]; o.soft = ['6E']; o.tip = 'This week ' + b.name + ' ' + SAY[t[0]] + ' and ' + SAY[t[1]] + '. Everyone gets the same board. A mistake adds 15 seconds to your time.'; o.open = [['', 'A poster is nailed to the camp sign: WANTED, ' + b.name + '.', 'p_post'], ['boss', 'I’ve been practising. This time I brought two tricks.'], ['me', 'Good. I was getting bored.']]; o.end = [['boss', 'Same time next week?'], ['me', 'I’ll put the kettle on.']]; return o; }
function weekly() { if (!X.F.me()) return X.F.person(null, weekly); var b = bounty(); scene(beats(b.open, b), function () { ask(b, function () { var r = start(b, true); seeded(r.list[0], wkNo() * 7919 + (gentle ? 5 : 3), function (raw) { r.raws = [raw]; deal(r); }); }); }, b); }
function seeded(z, seed, f) { var m = Gen.maker(Gen.random(seed)); (function go() { var end = Date.now() + 14, b = null; while (!b && Date.now() < end) b = m.attempt(parseInt(z, 10), z.slice(-1)); if (b) f(z.slice(-1) + b.s); else setTimeout(go, 0); })(); }
function ask(b, go) { X.sheet('<div class="center col">' + X.img('boss_' + b.k, 'bossbig') + '<h2>' + b.name + '</h2><p class="soft">' + b.tip + ' No hints.</p></div><button class="btn main" data-a="go">Fight for the camp</button><button class="btn" data-a="x">Not yet</button>', { go: function () { X.hide(); go(); }, x: function () { X.hide(); } }); }
function hunters() { // everyone's best this week, full strength first
  var wk = X.monday(), l = X.R.people.filter(function (p) { return p.s.weekly && p.s.weekly.k === wk; }).map(function (p) { return { name: p.name, who: p.who, t: p.s.weekly.t, soft: p.s.weekly.soft }; }).concat(X.F.away().filter(function (p) { return p.bk === wk && p.bt; }).map(function (p) { return { name: p.name, who: p.who, t: p.bt, soft: p.bs }; }));
  return l.sort(function (a, b) { return (a.soft - b.soft) || a.t - b.t; });
}

/* ---------- team up: one board and one set of lanterns shared by every phone in the room ---------- */
function teamBoards(i, soft, f) { var l = soft ? BOSSES[i].soft : BOSSES[i].full, out = []; (function go() { if (out.length === l.length) return f(out); fetch(l[out.length], function (raw) { out.push(raw); go(); }); })(); }
function team(i, raws, soft, link) { gentle = !!soft; var r = start(BOSSES[i], true); r.team = link; r.raws = raws; r.early = []; deal(r); }
function send(o) { X.G.race.team.send(o); }
function sync(extra) { // tell the others which squares changed since last time
  var g = X.G, r = g.race, d = []; g.b.forEach(function (v, c) { if (r.seen[c] !== v) { r.seen[c] = v; d.push([c, v]); } }); if (d.length) send({ k: 'op', at: r.at, d: d, s: extra ? 1 : 0 });
}
function heard(o, name) { // from a teammate
  var g = X.G, r = g && g.race; if (!r || !r.team) return;
  if (o.k === 'left') { if (r.max && !r.team.host) r.left = Math.max(0, Math.min(r.max, o.n | 0)); return; }
  if (o.k === 'oops') { if (g.over || r.at !== o.at) return; r.lamps = Math.max(0, r.lamps - 1); if (r.max) r.left = Math.max(1, r.left - 20); X.redraw(); X.snd('bad'); X.say(name + ' lost a lantern.'); return dimmed(); }
  if (o.k !== 'op' || !Array.isArray(o.d)) return; if (o.at > r.at || !r.seen || (g.over && o.at === r.at)) { r.early.push([o, name]); return; } if (o.at !== r.at || g.over) return;
  var tent = false; o.d.slice(0, 144).forEach(function (x) { var c = x[0] | 0, v = x[1] | 0; if (c < 0 || c >= g.P.N || v < 0 || v > 2 || g.b[c] === 2 || (v === 2 && !g.sol[c])) return; if (o.s) paw(c); g.b[c] = r.seen[c] = v; if (v === 2) { tent = true; Live.puff(g.cells[c]); } var e = g.cells[c]; e.classList.remove('mate'); void e.offsetWidth; e.classList.add('mate'); });
  g.hist = []; X.redraw(); pitched(); if (tent) { X.snd('tent'); X.say(name + ' pitched a tent.'); } if (o.s) X.say('“' + rnd(r.b.jeer) + '” A ✕ is gone.');
  if (X.tents().length === g.n) X.win();
}
function dimmed() { var r = X.G.race; strip(); if (r.lamps === 0) { var g = X.G; g.over = true; wait(800, function () { if (X.G === g) { g.over = false; lost('Your lanterns went out.'); } }); } }

/* ---------- drawing boards for multi-round play ---------- */
var stock = {}, maker = Gen.maker(Math.random), jobs = [];
function fetch(z, f) { if (stock[z]) { var s = stock[z]; stock[z] = null; return f(s); } jobs.push([z, f]); if (jobs.length === 1) slice(); }
function slice() { var j = jobs[0], end = Date.now() + 12, b = null; if (!j) return; while (!b && Date.now() < end) b = maker.attempt(parseInt(j[0], 10), j[0].slice(-1)); if (b) { jobs.shift(); j[1](j[0].slice(-1) + b.s); } if (jobs.length) setTimeout(slice, 0); }
function ahead(r) { if (r.raws) return; var z = size(r, r.at + 1); if (z && !stock[z]) fetch(z, function (s) { stock[z] = s; }); }
var CLIMB = ['5E', '6E', '7E', '7N', '8N', '8H', '9N', '9H', '8U', '10H', '9U', '10U'];
function size(r, i) { return r.kind === 'blitz' ? i < 3 ? '5E' : i < 8 ? '6E' : i < 14 ? '7E' : '8E' : r.kind === 'hike' ? CLIMB[Math.min(i, CLIMB.length - 1)] : r.list[i]; }
var token = 0;
function deal(r) {
  var me = ++token, z = size(r, r.at), slow = wait(350, function () { X.sheet('<div class="center"><h2>Setting up the next board</h2></div><button class="btn" data-a="x">Stop</button>', { x: function () { token++; X.hide(); X.show('quest'); } }, null, function () { token++; X.hide(); X.show('quest'); }); });
  (r.raws ? function (_, f) { f(r.raws[r.at]); } : fetch)(z, function (raw) { clearTimeout(slow); if (me !== token) return; X.hide(); var id = 'x:q' + Math.random(); X.RAW[id] = raw; X.play(id, r); });
}

/* ---------- during a board ---------- */
var fogs = [], light = null;
function begin() { // called once the board is on screen
  var g = X.G, r = g.race, bd = $('.board'), i; fogs = []; light = null; r.tricks = trickNow(r); r.beat = 0;
  if (has(r, 'fog')) for (i = 0; i < (r.soft ? 2 : 3); i++) { var f = document.createElement('div'); f.className = 'fog'; bd.appendChild(f); fogs.push(f); drift(f); }
  if (has(r, 'dark')) { light = document.createElement('canvas'); light.className = 'gloom'; bd.appendChild(light); r.spot = g.P.N / 2 | 0; glow(); bd.addEventListener('pointerdown', look, true); bd.addEventListener('pointermove', look, true); }
  if (r.team) { r.seen = g.b.slice(); var q = r.early; r.early = []; q.forEach(function (x) { heard(x[0], x[1]); }); X.say('Work together. ' + (has(r, 'fog') ? 'The fog hides different squares on each phone.' : has(r, 'dark') ? 'Each of you lights a different spot.' : 'You share one board and three lanterns.')); }
  strip(); ahead(r);
}
function drift(f) { var s = 44; f.style.cssText = 'width:' + s + '%;height:' + s + '%;left:' + Math.random() * (100 - s) + '%;top:' + Math.random() * (100 - s) + '%'; }
function look(e) { var g = X.G, bd = $('.board'); if (!g || !g.race || !has(g.race, 'dark')) return; if (e.type === 'pointermove' && !e.buttons && e.pointerType === 'mouse') return; var b = bd.getBoundingClientRect(), n = g.n, x = Math.floor((e.clientX - b.left) / b.width * n), y = Math.floor((e.clientY - b.top) / b.height * n); if (x >= 0 && y >= 0 && x < n && y < n) { g.race.spot = y * n + x; glow(); } }
function glow() {
  var g = X.G; if (!light || !g) return; var w = light.clientWidth, c = light.getContext('2d'), u = (w - 8) / g.n; if (!w) return; light.width = light.height = w; c.fillStyle = 'rgba(6,12,28,.955)'; c.fillRect(0, 0, w, w); c.globalCompositeOperation = 'destination-out';
  function hole(i, q) { var x = 4 + (i % g.n + .5) * u, y = 4 + ((i / g.n | 0) + .5) * u, k = c.createRadialGradient(x, y, u * q * .45, x, y, u * q); k.addColorStop(0, 'rgba(0,0,0,1)'); k.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = k; c.beginPath(); c.arc(x, y, u * q, 0, 7); c.fill(); }
  hole(g.race.spot, g.race.soft ? 3.6 : 2.9); X.tents().forEach(function (t) { hole(t, 1.9); });
}
function paw(c) {
  var g = X.G, e = g.cells[c], im = document.createElement('div');
  im.className = 'paw'; im.innerHTML = X.img('boss_' + g.race.b.k); im.style.left = e.offsetLeft + e.offsetWidth / 2 + 'px'; im.style.top = e.offsetTop + e.offsetHeight / 2 + 'px'; $('.board').appendChild(im);
  X.snd('swipe'); wait(1000, function () { im.remove(); });
}
function swipe(g) {
  var xs = []; g.b.forEach(function (v, c) { if (v === 1) xs.push(c); }); if (!xs.length) return; var c = rnd(xs); paw(c);
  wait(380, function () { if (X.G !== g || g.over || g.b[c] !== 1) return; g.b[c] = 0; X.redraw(); if (g.race.team) sync(true); }); X.say('“' + rnd(g.race.b.jeer) + '” A ✕ is gone.');
}
function tick() { // once a second
  var g = X.G, r = g.race; r.t++; r.beat++;
  if (has(r, 'steal') && (!r.team || r.team.host) && r.beat % (r.soft ? 18 : 12) === 0) swipe(g);
  if (has(r, 'fog') && r.beat % 9 === 0) fogs.forEach(drift);
  if (r.max && r.team && r.team.host && r.beat % 5 === 0) send({ k: 'left', n: r.left });
  if (r.max) { r.left--; if (r.left === 30 && r.b) X.say('He’s nearly here!'); if (r.left <= 0) { r.left = 0; strip(); return lost(r.kind === 'blitz' ? '' : r.b.name + ' reached the camp.'); } }
  strip();
}
function clock(g) { return g.race.max ? fmt(Math.max(0, g.race.left)) : fmt(g.race.t); }
function strip() {
  var g = X.G, el = $('.field'), r = g.race, up = X.tents().length, k = r.list ? r.list.length : 1; if (!el) return;
  if (r.kind !== 'boss') { el.innerHTML = '<div class="tally"><b>' + r.at + '</b> ' + (r.at === 1 ? 'board' : 'boards') + ' cleared</div>'; return; }
  var hp = 1 - (r.at + up / g.n) / k; if (!el.querySelector('.hp')) el.innerHTML = '<div class="bossbar">' + X.img('boss_' + r.b.k) + '<span><b>' + r.b.name + '</b><span class="hp"><i></i></span></span></div>' + (r.b.trick === 'charge' ? '<div class="run"><span class="ground"><i class="go2">' + X.img('boss_moose') + '</i>' + X.img('tent_ridge') + '</span></div>' : '');
  var i = el.querySelector('.hp i'), w = hp * 100 + '%'; if (i.style.width !== w) { i.style.width = w; if (up || r.at) { var f = el.querySelector('.bossbar img'); f.classList.remove('ouch'); void f.offsetWidth; f.classList.add('ouch'); } }
  var m = el.querySelector('.go2'); if (m) m.style.left = (1 - r.left / r.max) * 86 + '%';
}
function pitched() { glow(); strip(); }
function mistake() { // returns extra text for the message line
  var r = X.G.race, out = ''; r.miss++; if (r.team) send({ k: 'oops', at: r.at });
  if (r.kind === 'blitz') { r.left = Math.max(1, r.left - 10); out = ' 10 seconds lost.'; }
  else { r.lamps--; if (r.b) out = ' “' + rnd(r.b.jeer) + '”'; if (r.b && r.max) { r.left = Math.max(1, r.left - 20); } }
  dimmed(); return out;
}
function solved(g) {
  var r = g.race; if (r.team) sync(); X.S.st.solved++; if (!g.miss) X.S.st.flawless++; X.countCamp(); r.at++; X.save(); $('.board').classList.add('won'); [].forEach.call(document.querySelectorAll('.fog,.gloom'), function (e) { e.remove(); }); light = null; stripSafe(r);
  if (r.kind !== 'boss' || r.at < r.list.length) { X.snd('win'); return wait(r.kind === 'blitz' ? 550 : 1300, function () { if (X.G === g) deal(r); }); }
  X.snd('win'); X.celebrate(); var b = r.b, had = wins()[b.k]; if (!b.week) wins()[b.k] = Math.max(had || 0, r.soft ? 1 : 2);
  var pay = had ? 2 : 15, ft = X.S.feat, tm = r.t + r.miss * 15; if (r.team) { ft.team = 1; pay = 10; } if (b.k === 'bear' && !b.week && !r.soft && !r.miss && !r.team) ft.iron = 1;
  if (b.week) { var wk = X.S.weekly, better = wk.k !== b.week || (wk.soft && !r.soft) || (!!wk.soft === !!r.soft && tm < wk.t); pay = wk.k === b.week ? 2 : 15; ft.week = (ft.week || 0) + (wk.k === b.week ? 0 : 1); if (better) X.S.weekly = { k: b.week, t: tm, soft: r.soft ? 1 : 0 }; }
  X.S.mallow += pay; var fw = b.k === 'bear' && !b.week && X.S.own.fx.indexOf('fireworks') < 0; if (fw) { X.S.own.fx.push('fireworks'); X.S.use.fx = 'fireworks'; } X.save();
  wait(1700, function () { if (X.G !== g) return; scene(beats(b.end, b), function () {
    if (r.team) return r.team.done(true, b, r, pay);
    X.celebrate(); var n = nextBoss(), i = BOSSES.indexOf(n);
    X.sheet('<div class="center col">' + X.img('p_trophy', 'bossbig') + '<h2>' + b.name + ' is beaten!</h2><p class="soft">In ' + fmt(b.week ? tm : r.t) + (r.soft ? ', on gentle' : '') + '.' + (fw ? ' You earned the Fireworks celebration.' : '') + '</p><p class="purse">+' + pay + ' ' + MALLOW + '</p></div>' + (n ? '<button class="btn main" data-a="n">Next: ' + n.name + '</button>' : '') + '<button class="btn" data-a="x">Back to adventures</button>', { n: function () { X.hide(); X.show('quest'); meet(i); }, x: function () { X.hide(); X.show('quest'); } }, null, function () { X.hide(); X.show('quest'); });
  }, b); });
}
function stripSafe(r) { var i = document.querySelector('.hp i'); if (i && r.list) i.style.width = (1 - r.at / r.list.length) * 100 + '%'; }
function lost(why) {
  var g = X.G, r = g.race; g.over = true; X.foot(); X.snd('boom'); if (r.team) return r.team.done(false, r.b, r, 0, why);
  if (r.kind === 'boss') return X.sheet('<div class="center col">' + X.img('boss_' + r.b.k, 'bossbig') + '<h2>' + r.b.name + ' wins this time</h2><p class="soft">' + why + '</p></div><button class="btn main" data-a="re">Try again</button><button class="btn" data-a="x">Back to adventures</button>', { re: function () { X.hide(); if (r.b.week) { var raws = r.raws; r = start(r.b, true); r.raws = raws; deal(r); } else start(r.b); }, x: function () { X.hide(); X.show('quest'); } }, null, function () { X.hide(); X.show('quest'); });
  var k = r.kind, old = X.S[k] || 0, best = r.at > old, pay = Math.min(10, Math.floor(r.at / 2)); if (best) X.S[k] = r.at; X.S.mallow += pay; X.save(); if (best) X.celebrate();
  X.sheet('<div class="center col"><h2>' + (k === 'blitz' ? 'Time’s up' : 'The hike ends here') + '</h2><div class="big">' + r.at + '</div><p class="soft">' + (r.at === 1 ? 'board' : 'boards') + ' cleared. ' + (best ? 'That’s your best yet!' : 'Your best is ' + old + '.') + '</p>' + (pay ? '<p class="purse">+' + pay + ' ' + MALLOW + '</p>' : '') + '</div><button class="btn main" data-a="re">Go again</button><button class="btn" data-a="x">Back to adventures</button>', { re: function () { X.hide(); mode(k); }, x: function () { X.hide(); X.show('quest'); } }, null, function () { X.hide(); X.show('quest'); });
}
function mode(k) { deal(k === 'blitz' ? { kind: 'blitz', q: 1, title: 'Blitz', at: 0, t: 0, left: 180, max: 180 } : { kind: 'hike', q: 1, title: 'Long Hike', lamps: 3, at: 0, t: 0 }); }

/* ---------- screen ---------- */
function page(top) {
  if (gentle === null) gentle = !!X.S.set.nolives; var w = wins(), h = '<div class="wrap"><button class="btn slim" data-a="tab camp">' + IC.back + 'Camp</button>' + top;
  var bo = bounty(), hl = hunters(); h += '<h3>Wanted this week</h3><button class="item bosscard" data-a="weekly"><span class="pic">' + X.img('boss_' + bo.k) + '</span><span class="sp"><h3>' + bo.name + ' returns</h3><span class="small">' + SAY[bo.tricks[0]].charAt(0).toUpperCase() + SAY[bo.tricks[0]].slice(1) + ' and ' + SAY[bo.tricks[1]] + '</span></span>' + IC.next + '</button>' + (hl.length ? '<div class="board-list">' + hl.map(function (p, i) { return '<div><b class="rank">' + (i + 1) + '</b>' + face(p.who) + '<span class="sp">' + esc(p.name) + (p.soft ? ' <span class="soft small">gentle</span>' : '') + '</span><b>' + fmt(p.t) + '</b></div>'; }).join('') + '</div>' : '');
  h += '<h3>Trouble at camp</h3><div class="seg" role="group" aria-label="Boss difficulty"><button data-a="soft 1" class="' + (gentle ? 'on' : '') + '" aria-pressed="' + gentle + '">Gentle</button><button data-a="soft 0" class="' + (gentle ? '' : 'on') + '" aria-pressed="' + !gentle + '">Full strength</button></div>';
  h += BOSSES.map(function (b, i) { var o = opened(i); return '<button class="item bossrow' + (o ? '' : ' shut') + '" data-a="boss ' + i + '"><span class="pic">' + X.img('boss_' + b.k) + '</span><span class="sp"><h3>' + (o ? b.name : '???') + '</h3><span class="soft small">' + (w[b.k] ? 'Beaten' + (w[b.k] === 2 ? ' at full strength' : ' on gentle') : o ? b.what.charAt(0).toUpperCase() + b.what.slice(1) : 'Beat ' + BOSSES[i - 1].name + ' first') + '</span></span>' + (w[b.k] ? X.img('p_trophy', 'cup') : o ? IC.next : IC.lock) + '</button>'; }).join('');
  h += '<p class="soft small">To take on a boss together, start a Wi-Fi race in Family and choose Team up.</p><h3>Special challenges</h3>' + [['blitz', 'Blitz', 'Clear as many small boards as you can in 3 minutes. A mistake costs 10 seconds.', 'p_duel'], ['hike', 'Long Hike', 'Boards keep getting harder. One set of three lanterns has to last.', 'p_post']].map(function (m) { return '<button class="item" data-a="mode ' + m[0] + '"><span class="pic">' + X.img(m[3]) + '</span><span class="sp"><h3>' + m[1] + '</h3><span class="soft small">' + m[2] + '</span></span>' + IC.next + '</button>'; }).join('');
  ['blitz', 'hike'].forEach(function (k) { var l = X.R.people.filter(function (p) { return p.s[k]; }).sort(function (a, b) { return b.s[k] - a.s[k]; }); if (l.length) h += '<h3>Best ' + (k === 'blitz' ? 'Blitz' : 'Long Hike') + '</h3><div class="board-list">' + l.map(function (p, i) { return '<div><b class="rank">' + (i + 1) + '</b>' + face(p.who) + '<span class="sp">' + esc(p.name) + '</span><b>' + p.s[k] + '</b></div>'; }).join('') + '</div>'; });
  return h + '</div>';
}
return { page: page, meet: meet, mode: mode, soft: function (v) { gentle = !!+v; }, reset: function () { gentle = null; }, begin: begin, tick: tick, clock: clock, pitched: pitched, mistake: mistake, solved: solved, reveal: reveal, nextBoss: nextBoss, scene: scene, weekly: weekly, bounty: bounty, team: team, teamBoards: teamBoards, heard: heard, sync: sync, get cutBoss() { return cutBoss; },
  stop: function () { token++; }, get cut() { return cutEnd; }, BOSSES: BOSSES };
};
