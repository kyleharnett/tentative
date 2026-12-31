/* Tentative – supply drops. A pack parachutes into camp for playing. Hold a marshmallow over the fire to open it, and every stage of the roast might turn it into a better one.
   They only come from playing: never sold, not even for marshmallows, and the real odds are always on show. */
window.Drops = function (X) {
'use strict';
var TIERS = [{ name: 'Stuff Sack', c: '#7FBF9C' }, { name: 'Day Pack', c: '#4FB0F0' }, { name: 'Trail Pack', c: '#A56BF0' }, { name: 'Golden Cooler', c: '#FFC428' }, { name: 'Starlight Camper', c: '#B79AFF' }], ODDS = [.36, .31, .21, .105, .015], TAPS = 5, BEST = 4, AT = [1, 3, 6], FULL = 9, box = null;
function st() { var d = X.S.drops, t = X.today(); if (d.d !== t) { d.d = t; d.c = 0; d.r = 0; } return d; }
function add(why) { var d = st(); if (d.n >= FULL) return; d.n++; X.save(); setTimeout(function () { X.toast(why || 'A supply drop is landing at camp!'); }, 1500); }
function solved() { var d = st(); d.c++; if (AT.indexOf(d.c) >= 0) add(); }
function raced() { var d = st(); if (!d.r) { d.r = 1; add('Race win! A supply drop is landing at camp.'); } }
function next() { var d = st(), a = AT.filter(function (n) { return n > d.c; })[0]; return a ? a - d.c : 0; }
function odds() { return ODDS.slice(); }
function roll(rnd) { // the pack is picked first, straight from the odds on show; then which of the five taps do the upgrading
  var d = X.S.drops, u = rnd(), t = 0, path = [], up = [], at = 0, i; while (t < BEST && u >= ODDS[t]) u -= ODDS[t++];
  t = Math.max(t, (d.s || 0) >= 99 ? 4 : d.g >= 29 ? 3 : d.b >= 7 ? 2 : 0);
  for (i = 0; i < TAPS; i++) up.push(i); while (up.length > t) up.splice(rnd() * up.length | 0, 1);
  for (i = 0; i < TAPS; i++) { if (up.indexOf(i) >= 0) at++; path.push(at); } return path;
}
function left(f) { var o = []; Object.keys(KINDS).forEach(function (k) { Object.keys(KINDS[k]).forEach(function (j) { if (X.S.own[k] && X.S.own[k].indexOf(j) < 0 && f(KINDS[k][j])) o.push([k, j]); }); }); return o; }
function prize(t, rnd) {
  function pick(l) { return l[rnd() * l.length | 0]; } function sweet(a, b) { return { m: a + (rnd() * (b - a + 1) | 0) }; } var r = rnd(), l;
  if (t === 0) return sweet(5, 12);
  if (t === 1) return r < .6 ? sweet(12, 18) : r < .85 || X.S.saver >= 2 ? { h: 3 } : { s: 1 };
  if (t >= 2 && t < 4 && X.map.want() && rnd() < .4) return { p: 1 };
  if (t === 2) { l = left(function (g) { return g.drop === 1; }); if (r < .3 && l.length) return { i: pick(l) }; l = left(function (g) { return g.cost && g.cost <= 40; }); if (r < .65 && l.length) return { i: pick(l) }; return sweet(30, 40); }
  if (t === 4) { l = left(function (g) { return g.drop === 3; }); return l.length ? { i: pick(l), m: 100 } : { m: 500 }; }
  if (t === 3) { l = left(function (g) { return g.drop === 2; }); if (!l.length) l = left(function (g) { return g.drop; }); return l.length ? { i: pick(l) } : { m: 100 };
  }
}
function give(p) { if (p.m) X.S.mallow += p.m; if (p.h) X.S.hints += p.h; if (p.s) X.S.saver++; if (p.p) X.map.piece(); if (p.i) X.S.own[p.i[0]].push(p.i[1]); }
function show1(p) {
  if (p.i) { var g = KINDS[p.i[0]][p.i[1]]; return { pic: p.i[0] === 'sky' && g.n ? '<span class="skyp" style="background:url(' + Skies.thumb(p.i[1], true) + ') center/cover"></span>' : X.pic(p.i[0], p.i[1]), t: g.name, s: g.drop === 3 ? 'Five-star only, plus 100 marshmallows' : g.drop ? 'Only found in supply drops' : 'From the Store, yours for free' }; }
  if (p.p) return { pic: X.img('p_scrap'), t: 'A map piece!', s: X.S.map.own ? 'That’s all five. Bigfoot’s Valley is open!' : X.S.map.bits + ' of 5. Something’s out there.' };
  return p.m ? { pic: X.img('p_mallow'), t: p.m + ' marshmallows', s: 'Toasty' } : p.h ? { pic: X.img('who_owl'), t: p.h + ' hints', s: 'From the owl' } : { pic: X.img('p_cal'), t: 'Streak saver', s: 'Miss a daily and your streak survives' };
}
function open() { // a marshmallow over the fire: hold to roast (or tap once for each stage)
  var d = st(); if (box) return; if (!d.n) return about();
  var path = roll(Math.random), t = path[TAPS - 1], p = prize(t, Math.random), at = 0, tier = 0, ready = false, held = false, run = 0, heat = 0; d.n--; d.b = t >= 2 ? 0 : d.b + 1; d.g = t >= 3 ? 0 : d.g + 1; d.s = t === 4 ? 0 : (d.s || 0) + 1; d.o++; give(p); X.save(); // yours straight away, even if the game closes mid-roast
  box = document.createElement('div'); box.id = 'drop'; box.innerHTML = '<div class="sky2"></div><div class="fall"><span class="halo"></span>' + X.img('p_chute', 'chute') + '<span class="pk">' + X.img('p_drop0') + '</span></div><div class="dt" role="status"><h2>Supply drop!</h2><p>Roast a marshmallow to open it.</p></div><button class="roast" aria-label="Roast the marshmallow"><span class="glowf"></span>' + X.img('hat_campfire', 'ff') + '<span class="mm">' + X.img('p_mallow') + X.img('p_mallow2', 'gold') + X.img('p_mallow3', 'dark') + '</span><b>Hold to roast</b></button><div class="dp"><i></i><i></i><i></i><i></i><i></i></div>';
  document.body.appendChild(box); paint(); X.snd('x'); setTimeout(function () { if (!box) return; box.classList.add('down'); ready = true; X.snd('tent'); }, 1250);
  var b = box.querySelector('.roast'); b.onpointerdown = function (e) { e.preventDefault(); held = true; try { b.setPointerCapture(e.pointerId); } catch (x) {} go(); }; b.onpointerup = b.onpointercancel = function () { held = false; if (box) box.classList.remove('hot'); }; b.onclick = function (e) { if (!e.detail) go(); }; b.oncontextmenu = function (e) { e.preventDefault(); };
  function paint() { box.style.setProperty('--c', TIERS[tier].c); }
  function brown() { heat = at / TAPS; box.style.setProperty('--h1', Math.min(1, heat * 1.7)); box.style.setProperty('--h2', Math.max(0, heat * 1.5 - .75)); }
  function say(a, c) { box.querySelector('.dt').innerHTML = '<h2>' + a + '</h2><p>' + c + '</p>'; }
  function go() { // one stage: half a second or so over the flame
    if (!ready || !box || run) return; run = 1; box.classList.add('hot'); var me = box; setTimeout(function () { if (box !== me) return; run = 0; stage(); }, 520);
  }
  function stage() {
    var pk = box.querySelector('.pk'), was = tier; pk.classList.remove('jolt', 'up'); void pk.offsetWidth; tier = path[at]; box.querySelectorAll('.dp i')[at].className = tier > was ? 'on' : 'no'; at++; brown();
    if (tier > was) { pk.innerHTML = X.img('p_drop' + tier); pk.classList.add('up'); paint(); X.snd(tier >= 3 ? 'win' : 'coin'); if (tier === BEST) box.classList.add('five'); say(stars(tier) + TIERS[tier].name + '!', tier === BEST ? 'Perfectly golden! Five stars.' : at < TAPS ? 'A golden one! Keep roasting.' : 'Done to perfection.'); }
    else { pk.classList.add('jolt'); X.snd('x'); say(stars(tier) + TIERS[tier].name, at < TAPS ? 'Toasting nicely. Keep going.' : 'Done to perfection.'); }
    if (at === TAPS || tier === BEST) { ready = false; box.classList.remove('hot'); return setTimeout(reveal, tier === BEST ? 1900 : tier === 3 ? 1300 : 950); }
    if (held) go(); else box.classList.remove('hot');
  }
  function reveal() {
    if (!box) return; var o = show1(p), n = X.S.drops.n; box.classList.add('open'); X.snd('win');
    box.innerHTML = '<div class="sky2"></div><div class="rays"></div><div class="got">' + stars(t) + '<small>' + TIERS[t].name + '</small><div class="gp' + (p.i ? ' ' + p.i[0] : '') + '">' + o.pic + '</div><h2>' + o.t + '</h2><p>' + o.s + '</p></div><div class="db">' + (p.i && p.i[0] !== 'emo' ? '<button class="btn" data-a="use">Use it now</button>' : '') + (n ? '<button class="btn main" data-a="more">Open another (' + n + ' left)</button>' : '') + '<button class="btn' + (n ? '' : ' main') + '" data-a="x">Done</button></div>';
    X.bind(box, { x: shut, more: function () { shut(1); open(); }, use: function () { X.use(p.i[0], p.i[1]); shut(); } });
  }
}
function shut(quiet) { if (box) box.remove(); box = null; if (quiet !== 1) X.refresh(); }
function stars(t) { return '<span class="st5" aria-label="' + (t + 1) + ' stars">' + '★★★★★'.slice(0, t + 1) + '<u>' + '★★★★★'.slice(t + 1) + '</u></span>'; }
function chance() { return odds().map(function (v, i) { return '<div class="item flat odds"><span class="pic">' + X.img('p_drop' + i) + '</span><span class="sp">' + stars(i) + '<h3>' + TIERS[i].name + '</h3><span class="soft small">' + ['A few marshmallows', 'More marshmallows, hints or a streak saver', 'Drop-only gear, map pieces, Store gear or lots of marshmallows', 'Rare drop-only gear or a map piece', 'Five-star gear, plus 100 marshmallows'][i] + '</span></span><b>' + (v * 100 < 10 ? (v * 100).toFixed(1) : Math.round(v * 100)) + '%</b></div>'; }).join(''); }
function about() {
  var d = st(), n = next(), all = 0, mine = 0; Object.keys(KINDS).forEach(function (k) { Object.keys(KINDS[k]).forEach(function (j) { if (KINDS[k][j].drop) { all++; if (X.S.own[k].indexOf(j) >= 0) mine++; } }); });
  X.sheet('<h2>Supply drops</h2><p class="soft">Packs that parachute into camp when you play. Roast a marshmallow to open one. How long you hold it makes no difference, so there’s no wrong way to roast. You get one for your 1st, 3rd and 6th board each day, and one for your first race win of the day. ' + (n ? '<b>' + n + ' more board' + (n === 1 ? '' : 's') + ' to the next one.</b>' : '<b>That’s all of today’s from boards.</b>') + '</p>' + chance() +
    '<p class="soft small">You’re sure of a Trail Pack or better at least every 8 drops, a Golden Cooler or better at least every 30, and a Starlight Camper at least every 100. Drop-only gear found: ' + mine + ' of ' + all + '. Drops can’t be bought.</p>' + (d.n ? '<button class="btn main" data-a="go">Open one (' + d.n + ' waiting)</button>' : '') + '<button class="btn" data-a="x">Close</button>', { go: function () { X.hide(); open(); }, x: X.hide });
}
function card() {
  var d = st(), n = next(); return '<button class="item dropcard' + (d.n ? ' ready' : '') + '" data-a="drop"><span class="pic">' + X.img(d.n ? 'p_chute' : 'p_drop1') + '</span><span class="sp"><h3>' + (d.n ? d.n === 1 ? 'A supply drop landed!' : d.n + ' supply drops landed!' : 'Supply drops') + '</h3><span class="soft small">' + (d.n ? 'Tap to open' : n ? n === 1 ? 'Solve 1 more board for the next one' : 'Solve ' + n + ' more boards for the next one' : 'More tomorrow') + '</span></span>' + IC.next + '</button>';
}
return { solved: solved, raced: raced, open: open, about: about, card: card, odds: odds, roll: roll, prize: prize, add: add, get on() { return !!box; } };
};
