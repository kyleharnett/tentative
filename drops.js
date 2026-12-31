/* Tentative – supply drops. A pack parachutes into camp for playing. Four taps to open it, and every tap might turn it into a better one.
   They only come from playing: never sold, not even for marshmallows, and the real odds are always on show. */
window.Drops = function (X) {
'use strict';
var TIERS = [{ name: 'Stuff Sack', c: '#7FBF9C' }, { name: 'Day Pack', c: '#4FB0F0' }, { name: 'Trail Pack', c: '#A56BF0' }, { name: 'Golden Cooler', c: '#FFC428' }], UP = [.5, .24, .14], TAPS = 4, AT = [1, 3, 6], FULL = 9, box = null;
function st() { var d = X.S.drops, t = X.today(); if (d.d !== t) { d.d = t; d.c = 0; d.r = 0; } return d; }
function add(why) { var d = st(); if (d.n >= FULL) return; d.n++; X.save(); setTimeout(function () { X.toast(why || 'A supply drop is landing at camp!'); }, 1500); }
function solved() { var d = st(); d.c++; if (AT.indexOf(d.c) >= 0) add(); }
function raced() { var d = st(); if (!d.r) { d.r = 1; add('Race win! A supply drop is landing at camp.'); } }
function next() { var d = st(), a = AT.filter(function (n) { return n > d.c; })[0]; return a ? a - d.c : 0; }
function odds() { // worked out from the same numbers the taps use
  var p = [1, 0, 0, 0]; for (var i = 0; i < TAPS; i++) p = p.map(function (v, t) { return v * (1 - (UP[t] || 0)) + (t ? p[t - 1] * UP[t - 1] : 0); }); return p;
}
function roll(rnd) { // the path of the four taps, decided before the first one
  var d = X.S.drops, t = 0, path = []; for (var i = 0; i < TAPS; i++) { if (t < 3 && rnd() < UP[t]) t++; path.push(t); }
  var least = d.g >= 29 ? 3 : d.b >= 7 ? 2 : 0; while (path[TAPS - 1] < least) { for (i = TAPS - 1; i > 0 && path[i] > path[i - 1]; i--); for (; i < TAPS; i++) path[i]++; }
  return path;
}
function left(f) { var o = []; Object.keys(KINDS).forEach(function (k) { Object.keys(KINDS[k]).forEach(function (j) { if (X.S.own[k] && X.S.own[k].indexOf(j) < 0 && f(KINDS[k][j])) o.push([k, j]); }); }); return o; }
function prize(t, rnd) {
  function pick(l) { return l[rnd() * l.length | 0]; } function sweet(a, b) { return { m: a + (rnd() * (b - a + 1) | 0) }; } var r = rnd(), l;
  if (t === 0) return sweet(4, 8);
  if (t === 1) return r < .6 ? sweet(12, 18) : r < .85 || X.S.saver >= 2 ? { h: 3 } : { s: 1 };
  if (t === 2) { l = left(function (g) { return g.drop === 1; }); if (r < .3 && l.length) return { i: pick(l) }; l = left(function (g) { return g.cost && g.cost <= 40; }); if (r < .65 && l.length) return { i: pick(l) }; return sweet(30, 40); }
  l = left(function (g) { return g.drop === 2; }); if (!l.length) l = left(function (g) { return g.drop; }); return l.length ? { i: pick(l) } : { m: 100 };
}
function give(p) { if (p.m) X.S.mallow += p.m; if (p.h) X.S.hints += p.h; if (p.s) X.S.saver++; if (p.i) X.S.own[p.i[0]].push(p.i[1]); }
function show1(p) {
  if (p.i) { var g = KINDS[p.i[0]][p.i[1]]; return { pic: p.i[0] === 'sky' && g.n ? '<span class="skyp" style="background:radial-gradient(#fff 1px,#0000 2px) 0 0/34px 41px,linear-gradient(' + g.n.join(',') + ')"></span>' : X.pic(p.i[0], p.i[1]), t: g.name, s: g.drop ? 'Only found in supply drops' : 'From the Store, yours for free' }; }
  return p.m ? { pic: X.img('p_mallow'), t: p.m + ' marshmallows', s: 'Toasty' } : p.h ? { pic: X.img('who_owl'), t: p.h + ' hints', s: 'From the owl' } : { pic: X.img('p_cal'), t: 'Streak saver', s: 'Miss a daily and your streak survives' };
}
function open() {
  var d = st(); if (box) return; if (!d.n) return about();
  var path = roll(Math.random), t = path[TAPS - 1], p = prize(t, Math.random), at = 0, tier = 0, ready = false; d.n--; d.b = t >= 2 ? 0 : d.b + 1; d.g = t === 3 ? 0 : d.g + 1; d.o++; give(p); X.save(); // yours straight away, even if the game closes mid-tap
  box = document.createElement('div'); box.id = 'drop'; box.innerHTML = '<div class="sky2"></div><button class="fall" aria-label="Open the supply drop"><span class="halo"></span>' + X.img('p_chute', 'chute') + '<span class="pk">' + X.img('p_drop0') + '</span></button><div class="dt" role="status"><h2>Supply drop!</h2><p>Tap it. Every tap might upgrade it.</p></div><div class="dp">' + '<i></i><i></i><i></i><i></i>' + '</div>';
  document.body.appendChild(box); paint(); X.snd('x'); setTimeout(function () { if (!box) return; box.classList.add('down'); ready = true; X.snd('tent'); }, 1250); box.querySelector('.fall').onclick = tap;
  function paint() { box.style.setProperty('--c', TIERS[tier].c); }
  function say(a, b) { box.querySelector('.dt').innerHTML = '<h2>' + a + '</h2><p>' + b + '</p>'; }
  function tap() {
    if (!ready || !box) return; ready = false; var pk = box.querySelector('.pk'), was = tier; pk.classList.remove('jolt', 'up'); void pk.offsetWidth; tier = path[at]; box.querySelectorAll('.dp i')[at].className = tier > was ? 'on' : 'no'; at++;
    if (tier > was) { pk.innerHTML = X.img('p_drop' + tier); pk.classList.add('up'); paint(); X.snd(tier === 3 ? 'win' : 'coin'); say(TIERS[tier].name + '!', at < TAPS ? tier === 3 ? 'The best there is. Tap to open.' : TAPS - at + ' more ' + (TAPS - at === 1 ? 'try' : 'tries') : 'Opening…'); }
    else { pk.classList.add('jolt'); X.snd('x'); say(TIERS[tier].name, at < TAPS ? 'No change. ' + (TAPS - at) + ' more ' + (TAPS - at === 1 ? 'try' : 'tries') : 'Opening…'); }
    if (at === TAPS || tier === 3) return setTimeout(reveal, tier === 3 ? 1300 : 950); setTimeout(function () { ready = true; }, 330);
  }
  function reveal() {
    if (!box) return; var o = show1(p), n = X.S.drops.n; box.classList.add('open'); X.snd('win');
    box.innerHTML = '<div class="sky2"></div><div class="rays"></div><div class="got"><small>' + TIERS[t].name + '</small><div class="gp' + (p.i ? ' ' + p.i[0] : '') + '">' + o.pic + '</div><h2>' + o.t + '</h2><p>' + o.s + '</p></div><div class="db">' + (p.i && p.i[0] !== 'emo' ? '<button class="btn" data-a="use">Use it now</button>' : '') + (n ? '<button class="btn main" data-a="more">Open another (' + n + ' left)</button>' : '') + '<button class="btn' + (n ? '' : ' main') + '" data-a="x">Done</button></div>';
    X.bind(box, { x: shut, more: function () { shut(1); open(); }, use: function () { X.use(p.i[0], p.i[1]); shut(); } });
  }
}
function shut(quiet) { if (box) box.remove(); box = null; if (quiet !== 1) X.refresh(); }
function chance() { return odds().map(function (v, i) { return '<div class="item flat odds"><span class="pic">' + X.img('p_drop' + i) + '</span><span class="sp"><h3>' + TIERS[i].name + '</h3><span class="soft small">' + ['A few marshmallows', 'More marshmallows, hints or a streak saver', 'Drop-only gear, Store gear or lots of marshmallows', 'The rarest drop-only gear'][i] + '</span></span><b>' + (v * 100 < 10 ? (v * 100).toFixed(1) : Math.round(v * 100)) + '%</b></div>'; }).join(''); }
function about() {
  var d = st(), n = next(), all = 0, mine = 0; Object.keys(KINDS).forEach(function (k) { Object.keys(KINDS[k]).forEach(function (j) { if (KINDS[k][j].drop) { all++; if (X.S.own[k].indexOf(j) >= 0) mine++; } }); });
  X.sheet('<h2>Supply drops</h2><p class="soft">Packs that parachute into camp when you play. You get one for your 1st, 3rd and 6th board each day, and one for your first race win of the day. ' + (n ? '<b>' + n + ' more board' + (n === 1 ? '' : 's') + ' to the next one.</b>' : '<b>That’s all of today’s from boards.</b>') + '</p>' + chance() +
    '<p class="soft small">You’re sure of a Trail Pack or better at least every 8 drops, and a Golden Cooler at least every 30. Drop-only gear found: ' + mine + ' of ' + all + '. Drops can’t be bought.</p>' + (d.n ? '<button class="btn main" data-a="go">Open one (' + d.n + ' waiting)</button>' : '') + '<button class="btn" data-a="x">Close</button>', { go: function () { X.hide(); open(); }, x: X.hide });
}
function card() {
  var d = st(), n = next(); return '<button class="item dropcard' + (d.n ? ' ready' : '') + '" data-a="drop"><span class="pic">' + X.img(d.n ? 'p_chute' : 'p_drop1') + '</span><span class="sp"><h3>' + (d.n ? d.n === 1 ? 'A supply drop landed!' : d.n + ' supply drops landed!' : 'Supply drops') + '</h3><span class="soft small">' + (d.n ? 'Tap to open' : n ? n === 1 ? 'Solve 1 more board for the next one' : 'Solve ' + n + ' more boards for the next one' : 'More tomorrow') + '</span></span>' + IC.next + '</button>';
}
return { solved: solved, raced: raced, open: open, about: about, card: card, odds: odds, roll: roll, prize: prize, add: add, get on() { return !!box; } };
};
