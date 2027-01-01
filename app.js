/* Tentative – the game */
(function () {
'use strict';
var N = window.Native || null, $ = function (s) { return document.querySelector(s); };
var app = $('#app'), nav = $('#nav'), veil = $('#veil'), sheetEl = $('#sheet');
var DNAME = { E: 'Easy', N: 'Normal', H: 'Hard', U: 'Ultra' };
var REVIVE = 5, HINTCOST = 3;

/* ---------- saved data ---------- */
function fresh() {
  return {
    seen: false, trail: {}, daily: {}, season: {}, best: {}, games: {}, last: {}, boss: {}, weekly: {}, feat: {}, badges: {}, groups: [], pid: '', inbox: [], circle: 0, hide: {}, mine: [], bell: 0, live: 0, sk: '', invites: [], side: {}, train: {}, trainAt: {}, tut: 0, saver: 0, drops: { n: 1, d: '', c: 0, r: 0, b: 0, g: 0, o: 0, s: 0 }, map: { own: 0, bits: 0 }, lands: { n: 0, d: {} }, friends: {}, asks: [], blitz: 0, burst: 0, fuse: 0, dash: 0, hike: 0, skip: 1, hints: 5, mallow: 10,
    own: { who: WHO.slice(), tent: ['ridge'], pal: ['meadow'], fx: ['fireflies'], hat: ['none'], mark: ['x'], frame: ['timber'], sky: ['none'], emo: ['clap', 'fire', 'laugh', 'cup', 'shock'] }, use: { tent: 'ridge', pal: 'meadow', fx: 'fireflies', hat: 'none', mark: 'x', frame: 'timber', sky: 'none' },
    st: { solved: 0, flawless: 0, streak: 0, longest: 0, last: '' }, week: { k: '', n: 0 }, wild: { E: 0, N: 0, H: 0, U: 0 }, made: {},
    set: { manual: 2, voice: true, auto: false, clash: true, timer: true, contrast: false, theme: 'auto', sfx: true, tunes: true, buzz: 2, nolives: false, expert: false, tapx: false }
  };
}
function fill(o) {
  var d = fresh();
  Object.keys(o || {}).forEach(function (k) { if (/^(set|use|st|own)$/.test(k)) Object.keys(o[k]).forEach(function (j) { d[k][j] = o[k][j]; }); else if (k in d) d[k] = o[k]; });
  if (o && o.set && o.set.buzz === undefined) d.set.buzz = o.set.haptic === 2 ? 3 : o.set.haptic === false || o.set.haptic === 0 ? 0 : 2; // was off/light/strong
  if (d.set.manual !== 2) { d.set.auto = false; d.set.manual = 2; }       // auto-fill is off for everyone until they choose it
  return d;
}
/* R = everything on this phone. S = the progress of whoever is playing now. */
var R = { v: 2, cur: 0, next: 1, people: [], fam: { solved: 0, notes: [], rivals: {}, duels: {} } }, S = fresh();
(function () {
  var raw, o = null; try { raw = N ? N.load() : localStorage.getItem('tentative'); o = raw && JSON.parse(raw); } catch (e) {}
  if (!o) return;
  if (o.v === 2) { R = o; R.people.forEach(function (p) { p.s = fill(p.s); if (p.id === R.cur) S = p.s; }); }
  else { S = fill(o); R.fam.solved = S.st.solved; }                      // version 1 save: the first player added keeps it
})();
function save(quiet) { if (!quiet && On) On.dirty(); try { var j = JSON.stringify(R); N ? N.save(j) : localStorage.setItem('tentative', j); } catch (e) {} }
function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
function campTotal() { var o = R.fam.others || {}; return Object.keys(o).reduce(function (n, k) { return n + o[k].n; }, R.fam.solved) + (On ? On.campCount() : 0); }
function stage() { var i = CAMP.length - 1; while (campTotal() < CAMP[i][0]) i--; return i; }
function countCamp() { var was = stage(); R.fam.solved++; if (Dr) Dr.solved(); return stage() > was ? CAMP[stage()][1] + ' arrived at your camp' : ''; }

/* ---------- dates ---------- */
function pad(x) { return (x < 10 ? '0' : '') + x; }
function key(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function day(k) { var p = k.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
function shift(k, n) { var d = day(k); d.setDate(d.getDate() + n); return key(d); }
function today() { return key(new Date()); }
function dayNo(k) { var p = k.split('-'); return Math.round((Date.UTC(+p[0], p[1] - 1, +p[2]) - Date.UTC(2026, 0, 5)) / 864e5); } // 5 Jan 2026 = Monday 0
var FIRST = '2026-01-05';
var MONTHS = 'January February March April May June July August September October November December'.split(' ');
function nice(k) { var d = day(k); return MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getDate(); }
function fmt(s) { return ((s / 60) | 0) + ':' + pad(s % 60); }
function saved(t) { return S.saver > 0 && S.st.last === shift(t, -2); } // one missed day, covered by a streak saver
function streak() { return S.st.last === today() || S.st.last === shift(today(), -1) || saved(today()) ? S.st.streak : 0; }

/* ---------- puzzles ---------- */
function flip(s, k) { // one of the 8 turns/mirrors of a square board
  if (!k) return s;
  var n = Math.sqrt(s.length), o = '', r, c, a, b, t;
  for (r = 0; r < n; r++) for (c = 0; c < n; c++) {
    a = r; b = c; if (k & 1) a = n - 1 - a; if (k & 2) b = n - 1 - b; if (k & 4) { t = a; a = b; b = t; }
    o += s[a * n + b];
  }
  return o;
}
function event() {
  var d = new Date(), m = d.getMonth(), y = d.getFullYear(), s = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][m];
  if (m < 2) y--;
  var end = new Date(y, EVENTS[s].from + 3, 1);
  return { id: y + '_' + s, s: s, y: y, days: Math.ceil((end - d) / 864e5), e: EVENTS[s] };
}
function puzzle(id) {
  var a = id.split(':'), raw, t = '', p;
  if (a[0] === 't') { raw = LEVELS.trail[a[1] - 1]; t = 'Level ' + a[1]; }
  else if (a[0] === 'd') { var d = dayNo(a[1]), w = Math.floor(d / 7), l = LEVELS.daily[d % 7]; raw = l[w % l.length]; raw = raw[0] + flip(raw.slice(1), ((w / l.length) | 0) % 8); t = 'Daily, ' + nice(a[1]); }
  else if (a[0] === 'e') { raw = S.made[a[1] + a[2]]; t = 'Backcountry ' + a[2]; }
  else if (a[0] === 'x') { raw = RAW[id]; t = 'Race'; }
  else if (a[0] === 'u') { raw = a[1]; t = (S.mine.filter(function (m) { return m.b === raw; })[0] || {}).name || 'Homemade board'; }
  else if (a[0] === 'r' || a[0] === 'w') { var far = a[0] === 'w'; raw = (far ? La : Si).raw(far ? +a[1] : a[1], +a[2]); t = (far ? La.name(+a[1]) : Si.name(a[1])) + ' ' + a[2]; var at = raw.indexOf('~'), ru = at < 0 ? '' : raw.slice(at); if (at > 0) raw = raw.slice(0, at); }
  else { p = a[1].split('_'); raw = LEVELS.season[p[1]][a[2] - 1]; raw = raw[0] + flip(raw.slice(1), +p[0] % 8); t = EVENTS[p[1]].name + ' ' + a[2]; }
  return { id: id, kind: a[0], d: raw[0], str: raw.slice(1), title: t, n: Math.sqrt(raw.length - 1), rule: ru || '' };
}
function nextLevel() { for (var j = S.skip; j <= LEVELS.trail.length; j++) if (!S.trail[j]) return j; for (var i = 1; i <= LEVELS.trail.length; i++) if (!S.trail[i]) return i; return LEVELS.trail.length; }
/* Backcountry: boards made on the phone, one kept ready per difficulty in use */
var making = {}, waiting = null, RAW = {};
function make(d, no, then) {
  var k = d + no; if (S.made[k]) return then && then();
  if (making[k]) { if (then) making[k] = then; return; }
  making[k] = then || function () {};
  Gen.numbered(d, no, function (raw) { S.made[k] = raw; save(); var f = making[k]; delete making[k]; f(); });
}
function wildId(d) { return 'e:' + d + ':' + (S.wild[d] + 1); }
function wild() {
  var about = { E: '6×6 to 8×8, quick and friendly', N: '7×7 and 8×8, trickier patches', H: '8×8 to 10×10, patches that share lines', U: '8×8 to 10×10, needs what-if thinking' };
  sheet('<h2>Backcountry</h2><p class="soft">Off the map. Your phone draws a new board every time, so these never run out.</p>' + 'ENHU'.split('').map(function (d) {
    return '<button class="item" data-a="go ' + d + '"><span class="sp"><h3>' + DNAME[d] + '</h3><span class="soft small">' + about[d] + '</span></span><b>' + (S.games[wildId(d)] ? 'Resume ' : '#') + (S.wild[d] + 1) + '</b></button>'; }).join('') + '<button class="btn" data-a="x">Close</button>',
    { go: function (d) { hide(); play(wildId(d)); }, x: hide });
}
function unlocked(i) { return i <= Math.max(nextLevel(), S.skip) + 2 || S.trail[i]; }
/* Skip ahead: solve one tougher board to start further along the trail */
var LEAPS = [['N', 31], ['H', 61], ['U', 121]];
function leaps() { return LEAPS.filter(function (l) { return l[1] > nextLevel(); }); }
function skipAhead() {
  sheet('<h2>Skip ahead</h2><p class="soft">Solve one board to prove you’re ready. No hints, and one mistake at most. You can try as often as you like.</p>' + leaps().map(function (l) { return '<button class="item" data-a="go ' + l[0] + '"><span class="sp"><h3>Start at level ' + l[1] + '</h3><span class="soft small">Solve ' + (l[0] === 'U' ? 'an ' : 'a ') + DNAME[l[0]] + ' board</span></span>' + IC.next + '</button>'; }).join('') + '<button class="btn" data-a="x">Close</button>', { x: hide, go: function (d) { hide(); leap(d); } });
}
function leap(d) {
  var id = 'x:leap' + Math.floor(Math.random() * 1e9); waiting = id;
  sheet('<div class="center"><h2>Drawing a new map</h2></div><button class="btn" data-a="x">Cancel</button>', { x: function () { sheetClose(); } }, function () { waiting = null; });
  Gen.numbered(d, 3e6 + Math.floor(Math.random() * 1e6), function (raw) { if (waiting !== id) return; waiting = null; hide(); RAW[id] = raw; play(id, { kind: 'leap', title: 'Skip to level ' + LEAPS.filter(function (l) { return l[0] === d; })[0][1], d: d }); });
}
function lesson(then) { Tut.start(then); }
function gated(c) { if (G.P.solid[c]) { say(G.P.fires.indexOf(c) >= 0 ? 'That’s a campfire. Nobody pitches on it.' : 'That’s water. Tents don’t float.'); return true; } if (G.race && G.race.q && Q.block(c)) return true; if (G.race && G.race.kind === 'train') { if (G.race.aim && G.race.aim.indexOf(c) >= 0) return false; if (G.race.aim) Tr.nope(c); return true; } return G.race && G.race.aim && G.race.aim.indexOf(c) < 0; }

/* ---------- sound and touch ---------- */
var lastTick = 0, Au = Sound({
  on: function () { return S.set.sfx; }, tunes: function () { return S.set.tunes; }, quiet: function () { return false; }, voice: function () { return S.set.voice; },
  want: function () { var b = G && G.race && G.race.b; if (Q && Q.cut) b = Q.cutBoss || b; return b ? { song: b.song || 'm_' + b.k, vol: .42, rate: b.pace } : { song: 'm_camp', vol: G ? .2 : .34, place: G ? null : isNight() ? 'a_night' : 'a_day' }; }
});
function music() { Au.tune(); }
function snd(k) {
  var now = Date.now(), tickish = k === 'x' && now - lastTick < 45; if (!tickish) Au.play(k, { x: .55, coin: .5, hoot: .55, swipe: .7 }[k]);
  // vibration: [milliseconds, strength 1-255, or -1 for the phone's own full strength]
  var lv = S.set.buzz, h = lv && { x: [[6, 45], [8, 110], [8, -1]], tent: [[14, 85], [19, 165], [22, -1]], bad: [[55, 110], [95, 180], [130, -1]], boom: [[55, 110], [95, 180], [130, -1]], win: [[35, 85], [50, 165], [60, -1]] }[k];
  if (k === 'x' && !tickish) lastTick = now; if (!h || tickish) return; h = h[lv - 1];
  try { N ? N.buzz(h[0], h[1]) : navigator.vibrate && navigator.vibrate(h[0]); } catch (e) {}
}

/* ---------- theme, toast, sheets ---------- */
function isNight() { return S.set.theme === 'night' || (S.set.theme === 'auto' && (N ? N.night() : matchMedia('(prefers-color-scheme:dark)').matches)); }
function theme() { var n = isNight(); var h = document.documentElement, k = SKIES[S.use.sky]; h.className = (n ? 'night' : '') + (k && k.d ? ' sky' : ''); if (k && k.d) k[n ? 'n' : 'd'].forEach(function (c, i) { h.style.setProperty('--s' + i, c + 'D0'); }); if (document.body.className.indexOf('playing') >= 0) Skies.set(k && k.d ? S.use.sky : '', n); try { N && N.bars(n); } catch (e) {} }
var tt; function toast(m) { var t = $('#toast'); t.textContent = m; t.className = 'on'; clearTimeout(tt); tt = setTimeout(function () { t.className = ''; }, 2600); }
var sheetClose = null, sheetBack = null;
function sheet(html, acts, onClose, locked) {
  sheetEl.innerHTML = html; veil.hidden = false; sheetEl.scrollTop = 0; sheetClose = locked ? null : function () { hide(); onClose && onClose(); };
  sheetBack = locked || sheetClose; bind(sheetEl, acts); sheetEl.focus();
}
function hide() { veil.hidden = true; sheetClose = sheetBack = null; }
veil.addEventListener('click', function (e) { if (e.target === veil && sheetClose) sheetClose(); });
function bind(el, acts) {
  el.onclick = function (e) {
    var b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
    var v = b.dataset.a.split(' '); if (acts[v[0]]) acts[v[0]](v[1], b);
  };
}

/* ---------- screens ---------- */
var view = 'camp', calMonth = null, G = null;
var TABS = [['camp', 'Camp'], ['trail', 'Trail'], ['daily', 'Daily'], ['family', 'Family'], ['shop', 'Store']], NAVIMG = { camp: 'tent_ridge', trail: 'p_post', daily: 'p_cal', shop: 'hat_wizard' };
function show(v) { if (v === 'camp') Ex.treat();
  if (G) leave(); F.D = null; Q.stop(); view = v; nav.hidden = false; document.body.className = '';
  nav.innerHTML = TABS.map(function (t) { return '<button data-a="tab ' + t[0] + '"' + (v === t[0] || (v === 'pack' && t[0] === 'shop') ? ' aria-current="page"' : '') + '>' + (NAVIMG[t[0]] ? img(NAVIMG[t[0]]) : critter(F.me() ? F.me().who : 'bear') + (On && On.count() ? '<i class="dot" aria-label="new"></i>' : '')) + t[1] + '</button>'; }).join('');
  bind(nav, { tab: function (t) { calMonth = null; show(t); } });
  app.innerHTML = screens[v](); app.scrollTop = 0; bind(app, acts);
  if (v === 'camp' && S.seen) setTimeout(function () { Ba.greet(); Q.claim(); Q.omen(); }, 700);
  if (v === 'camp' && !S.seen) setTimeout(function () { Tut.hello(); }, 500);
  if (v === 'players') On.mountPlayers(); if (v === 'shop') Sh.mount(); if (v === 'valley') Va.mount(); if (v === 'land') La.mount(); if (v === 'camp') { var pic = $('.scene'), go = function () { if ($('.alive')) Live.camp($('.alive'), pic, isNight(), Ex.newYear()); }; if (pic.complete) go(); else pic.onload = go; var st = stage(), was = R.fam.shown; if (was === undefined || was > st) R.fam.shown = st; else if (was < st) { R.fam.shown = st; save(); setTimeout(function () { if (view === 'camp' && !G && veil.hidden && !Q.cut) Q.reveal(was, st); }, 500); } } else Live.stop();
  music(); Ex.check(); if (v === 'camp') Ex.gift(); if (v === 'family') On.sync(); if (v === 'camp') setTimeout(On.welcome, 900);
  if (v === 'trail') { var n = $('.now'); n && n.scrollIntoView({ block: 'center' }); }
}
function re() { var y = app.scrollTop; app.innerHTML = screens[view](); app.scrollTop = y; if (view === 'shop') Sh.mount(); if (view === 'valley') Va.mount(); if (view === 'land') La.mount(); }
var acts = {
  side: function (k) { Si.open(k); }, drop: function () { Dr.open(); }, vbuy: function () { Va.buy(); }, lbuy: function (k) { La.buy(k); }, land: function (k) { La.open(k); }, play: function (id) { play(id); }, train: function (i) { Tr.start(i); }, lesson: function () { Tut.again(); }, settings: function () { settings(); }, tab: function (t) { show(t); }, guide: function () { guide(); }, how: function () { how(); }, wild: wild, boss: function (i) { Q.meet(+i); }, legend: function (i) { Q.legend(+i); }, weekly: function () { Q.weekly(); }, shopcat: function (c) { Sh.cat(c); }, pick: function (v) { Sh.pick(v); }, buy: function () { Sh.buy(); }, group: function (id) { On.open(id); }, newgroup: function () { On.create(); }, circle: function () { On.connect(); }, invited: function (i) { On.offer(+i); }, race: function () { On.race(); }, maker: function () { Mo.maker(); }, story: function () { Mo.story(); }, bell: function () { On.bell(); }, live: function () { On.live(); }, tellgame: tellGame, newapp: function () { On.newApp(); }, joingroup: function () { On.join(); }, ginvite: function () { On.invite(); }, gleave: function () { On.leave(); }, gplay: function () { On.together(); }, friend: function (id, b) { On.flip(id, b); }, addback: function (id) { On.addback(id); }, nofriend: function (id) { On.nofriend(id); }, private: function () { On.goPrivate(); }, gwho: function (id) { On.poke(id); }, gcamp: function () { On.build(); re(); }, gtab: function (t) { On.setTab(t); re(); }, inbox: function (i) { On.inbox(+i); }, invite: function () { send(Ex.invite()); }, badge: function (i) { Ex.tell(+i); }, mode: function (k) { Q.mode(k); }, soft: function (v) { Q.soft(v); var y = app.scrollTop; app.innerHTML = screens.quest(); app.scrollTop = y; }, leap: skipAhead, lesson: function () { Tut.again(); },
  month: function (d) { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + +d, 1); var y = app.scrollTop; app.innerHTML = screens.daily(); app.scrollTop = y; },
  hints: function () { buyHint(); re(); }, event: openEvent, hintpack: function () { Sh.pack(); }, saver: function () { Sh.saver(); },
  who: function (id) { F.pick(+id); }, add: function () { F.person(); }, me: function () { F.person(F.me()); }, duel: function () { F.duelSetup(); }, wifi: function () { F.wifi(); }, dare: function () { F.dare(); }, open: function () { F.openCode(); }, note: function () { F.note(); }, unshare: function () { F.unshare(); }
};
function purse() { return '<button class="purse" data-a="tab shop" aria-label="' + S.mallow + ' marshmallows. Open the store">' + MALLOW + ' ' + S.mallow + '</button>'; }
function top(t) { return '<div class="row"><h2>' + t + '</h2><span class="sp"></span>' + purse() + '<button class="icon" data-a="settings" aria-label="Settings">' + IC.gear + '</button></div>'; }
function size(p) { return p.n + '×' + p.n + ' ' + DNAME[p.d]; }
function monday() { var t = today(); return shift(t, -(((dayNo(t) % 7) + 7) % 7)); }
function week() { if (S.week.k !== monday()) S.week = { k: monday(), n: 0 }; return S.week; }
function badge(y, m) { var c = 0; Object.keys(S.daily).forEach(function (k) { if (k.indexOf(y + '-' + pad(m + 1)) === 0) c++; }); return c; }

var screens = {
  camp: function () {
    var l = nextLevel(), p = puzzle('t:' + l), t = today(), dp = puzzle('d:' + t), ev = event(), w = week(), done = S.daily[t], sd = (S.season[ev.id] || []).length, st = stage(), nx = CAMP[st + 1], m = F.me(), tot = campTotal(), more = nx ? nx[0] - tot : 0;
    function tile(a, pic, b, s) { return '<button class="tile" data-a="' + a + '">' + pic + '<span><b>' + b + '</b><small>' + s + '</small></span></button>'; }
    return '<div class="hero">' + img('camp_' + (isNight() ? 'night' : 'day') + st, 'scene') + '<canvas class="alive" aria-hidden="true"></canvas><div class="top row">' + (m ? '<button class="mechip" data-a="tab family">' + face(m.who) + esc(m.name) + '</button>' : '') + '<span class="sp"></span>' + purse() + '<button class="icon round" data-a="settings" aria-label="Settings">' + IC.gear + '</button></div><h1 class="title">' + img('p_title') + '<span class="sr">Tentative</span></h1></div>' +
      '<div class="wrap home"><button class="go" data-a="play t:' + l + '"><span>' + (S.games['t:' + l] ? 'Back to level ' : 'Level ') + l + '<small>' + STRETCH[((l - 1) / 10) | 0] + ', ' + size(p) + '</small></span></button>' + (leaps().length ? '<button class="btn" data-a="leap">Too easy? Skip ahead</button>' : '') + On.compare() +
      Dr.card() + Va.card() + Ba.card() + (Q.ready() ? Q.card() : '') + (function () { var b = Q.nextBoss(); return '<button class="item bosscard" data-a="tab quest"><span class="pic">' + img('boss_' + (b ? b.k : 'bear')) + '</span><span class="sp"><h3>' + (b ? 'Trouble at camp' : 'Adventures') + '</h3><span class="small">' + (b ? b.name + ', ' + b.what : 'All bosses beaten. Try a Long Hike.') + '</span></span>' + IC.next + '</button>'; })() +
      '<h3>Special events</h3><div class="tiles">' + tile('event ', tent(ev.e.tent), ev.e.name, sd + ' of 12, ' + ev.days + ' days left') + tile('weekly', img('boss_' + Q.bounty().k), 'Wanted this week', Q.bounty().name + ' is back') + tile('tab clock', img('p_compass'), 'Against the clock', 'Blitz and three more') + tile('mode hike', img('p_post'), 'Long Hike', S.hike ? 'Your best: ' + S.hike + (S.hike === 1 ? ' board' : ' boards') : 'How far can you go?') + '</div>' +
      (Tr.count() < 10 ? '<button class="item" data-a="tab train"><span class="pic">' + img('who_owl') + '</span><span class="sp"><h3>Training camp</h3><span class="soft small">' + (Tr.count() ? Tr.count() + ' of 10 techniques learned' : 'Learn the ten techniques that solve every board') + '</span></span>' + IC.next + '</button>' : '') + '<div class="item flat"><span class="sp"><h3>' + (nx ? 'Next at camp: ' + nx[1][0].toLowerCase() + nx[1].slice(1) : 'Your family camp is complete') + '</h3><span class="soft small">' + (nx ? more + ' more board' + (more === 1 ? '' : 's') + ' from anyone in the family' : tot + ' boards solved together') + '</span><div class="bar"><i style="width:' + (nx ? (tot - CAMP[st][0]) / (nx[0] - CAMP[st][0]) * 100 : 100) + '%"></i></div></span></div><div class="tiles">' +
      tile('play d:' + t, done ? tent(S.use.tent) : img('p_cal'), done ? 'Done in ' + fmt(done.t) : 'Today’s daily', size(dp) + (streak() ? ', ' + streak() + '-day streak' : '')) + tile('tab family', img('p_duel'), 'Race someone', 'Here, on Wi-Fi or by text') +
      tile('wild', img('p_map'), 'Backcountry', 'Endless new boards') + tile('tab shop', img('hat_wizard'), 'Camp store', S.mallow + ' marshmallows to spend') + '</div>' +
      '<div class="item flat"><span class="sp"><h3>This week’s trek</h3><span class="soft small">' + (w.n >= 10 ? 'Finished. A new trek starts Monday.' : 'Clear 10 boards by Sunday for 2 hints and 5 marshmallows') + '</span><div class="bar"><i style="width:' + Math.min(100, w.n * 10) + '%"></i></div></span><b>' + Math.min(w.n, 10) + '/10</b></div>' +
      '<div class="btns"><button class="btn" data-a="lesson">Replay tutorial</button><button class="btn" data-a="tab train">Training</button></div><div class="btns"><button class="btn" data-a="how">The rules</button><button class="btn" data-a="tellgame">' + IC.share + 'Share</button></div></div>';
  },
  group: function () { return On.page(top); }, players: function () { return On.playersPage(top); },
  quest: function () { return Q.page(top('Adventures')); }, legends: function () { return Q.legendsPage(top('The Deep Woods')); },
  valley: function () { return Va.page(top); }, land: function () { return La.page(top); }, atlas: function () { return La.atlas(top); }, side: function () { return Si.page(top); }, shop: function () { return Sh.page(); }, train: function () { return Tr.page(top('Training camp')); }, clock: function () { return Q.clockPage(top('Against the clock')); },
  family: function () {
    function card(a, pic, b, s) { return '<button class="item" data-a="' + a + '"><span class="pic">' + img(pic) + '</span><span class="sp"><h3>' + b + '</h3><span class="soft small">' + s + '</span></span>' + IC.next + '</button>'; }
    var m = F.me(), t = today(), P = R.people, h = '<div class="wrap">' + top('Family') + '<div class="people">' + P.map(function (p) { return '<button data-a="who ' + p.id + '" class="' + (p.id === R.cur ? 'on' : '') + '" aria-pressed="' + (p.id === R.cur) + '">' + face(p.who) + esc(p.name) + (R.fam.notes.some(function (n) { return n.to === p.id; }) ? '<i class="dot" aria-label="has a note"></i>' : '') + '</button>'; }).join('') + '<button data-a="add"><span class="face plus">' + IC.plus + '</span>Add</button></div>';
    h += On.section() + On.priv() + '<h3>Other ways to race</h3>' + card('duel', 'p_duel', 'On this phone', 'Two players, one at each end') + (N && N.host ? card('wifi', 'p_compass', 'On the same Wi-Fi', 'Up to 8 phones, live. No internet needed.') : '') + card('dare', 'p_map', 'Anywhere, by text', 'Send a board you’ve solved. They race your time.') + '<button class="btn" data-a="open">Got a challenge?</button>';
    var day = P.filter(function (p) { return p.s.daily[t]; }).map(function (p) { return { p: p, t: p.s.daily[t].t + p.s.daily[t].m * 15 }; }).concat(F.away().filter(function (p) { return p.d === t && p.t; }).map(function (p) { return { p: p, t: p.t }; })).sort(function (a, b) { return a.t - b.t; });
    h += '<h3>Today’s daily</h3><div class="board-list">' + (day.length ? day.map(function (d, i) { return '<div><b class="rank">' + (i + 1) + '</b>' + face(d.p.who) + '<span class="sp">' + esc(d.p.name) + '</span><b>' + fmt(d.t) + '</b></div>'; }).join('') : '<div class="soft">Nobody has solved it yet.</div>') + '</div>';
    var wk = P.map(function (p) { return { p: p, n: p.s.week.k === monday() ? p.s.week.n : 0 }; }).concat(F.away().map(function (p) { return { p: p, n: p.k === monday() ? p.c : 0 }; })).sort(function (a, b) { return b.n - a.n; });
    if (!On.connected()) h += '<h3>Boards this week</h3><div class="board-list">' + wk.map(function (d) { return '<div>' + face(d.p.who) + '<span class="sp">' + esc(d.p.name) + '<span class="bar"><i style="width:' + (wk[0].n ? d.n / wk[0].n * 100 : 0) + '%"></i></span></span><b>' + d.n + '</b></div>'; }).join('') + '</div>';
    var rv = Object.keys(R.fam.rivals);
    if (rv.length) h += '<h3>Race wins and losses</h3><div class="board-list">' + rv.map(function (k) { var x = R.fam.rivals[k]; return '<div>' + face(x.who) + '<span class="sp">' + esc(x.name) + ' <span class="soft">vs</span> ' + esc(x.vs) + '</span><b>' + x.w + '–' + x.l + '</b></div>'; }).join('') + '</div>';
    var oth = Object.keys(R.fam.others || {}).length;
    if (N && N.host) h += '<h3>Shared camp</h3><div class="item flat"><span class="sp"><span class="soft small">' + (oth ? 'Your camp and rankings include ' + oth + ' other phone' + (oth > 1 ? 's' : '') + '. They update whenever you join the same Wi-Fi race.' : 'To build one camp across your family’s phones, start a Wi-Fi race and tap “Share one camp”.') + '</span></span></div>' + (R.fam.id ? '<button class="btn" data-a="unshare">Stop sharing camp</button>' : '');
    
    h += '<div class="btns"><button class="btn" data-a="maker">Make a board</button><button class="btn" data-a="story">My camp story</button></div>';
    if (P.length > 1) h += '<button class="btn" data-a="note">' + IC.note + 'Leave a note for someone</button>';
    return h + (m ? '<button class="btn" data-a="me">Change my name or animal</button>' : '') + '</div>';
  },
  trail: function () {
    var h = '<div class="wrap">' + top('Trail') + '<!--sides-->', cur = nextLevel();
    for (var s = 0; s * 10 < LEVELS.trail.length; s++) {
      if (s === ((cur - 1) / 10 | 0) && leaps().length) h += '<button class="btn" data-a="leap">Too easy? Skip ahead</button>';
      h += '<h3>' + STRETCH[s] + (s === 20 ? ' <span class="soft small">giant bonus boards</span>' : '') + '</h3><div class="leg">';
      for (var i = s * 10 + 1; i <= s * 10 + 10; i++) {
        var p = LEVELS.trail[i - 1], d = S.trail[i], u = unlocked(i);
        h += '<button class="lv' + (d ? ' done' + (d.m ? '' : ' flaw') : u ? '' : ' lock') + (i === cur && !d ? ' now' : '') + (i % 10 ? '' : ' mile') + '" data-a="play t:' + i + '"' + (u ? '' : ' disabled') + ' aria-label="Level ' + i + ', ' + DNAME[p[0]] + (d ? ', solved' : u ? '' : ', locked') + '">' + i + '<i>' + DNAME[p[0]] + '</i></button>';
      }
      h += '</div>';
    }
    return h.replace('<!--sides-->', Si.cards()) + '<p class="soft small">A gold dot means you solved it without a mistake. Square levels give a bonus.</p><button class="btn" data-a="wild">Go beyond the trail</button></div>';
  },
  daily: function () {
    var t = today(); if (!calMonth) { calMonth = day(t); calMonth.setDate(1); }
    var y = calMonth.getFullYear(), m = calMonth.getMonth(), first = (calMonth.getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), i, c = badge(y, m), goal = 20;
    var h = '<div class="wrap">' + top('Daily') + '<button class="go" data-a="play d:' + t + '"><span>' + (S.daily[t] ? 'Replay today' : 'Play today') + '<small>' + size(puzzle('d:' + t)) + (S.daily[t] ? ', solved in ' + fmt(S.daily[t].t) : '') + '</small></span></button>' + (missedDay() && missedDay() !== t ? '<button class="btn" data-a="play d:' + missedDay() + '">Catch up: ' + nice(missedDay()) + '</button>' : '') +
      '<div class="row"><button class="icon" data-a="month -1" aria-label="Previous month"' + (y === 2026 && m === 0 ? ' disabled' : '') + '>' + IC.back + '</button><h3 class="sp" style="text-align:center">' + MONTHS[m] + ' ' + y + '</h3><button class="icon" data-a="month 1" aria-label="Next month"' + (key(new Date(y, m + 1, 1)) > t ? ' disabled' : '') + '>' + IC.next + '</button></div><div class="cal">' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function (x) { return '<b>' + x + '</b>'; }).join('');
    for (i = 0; i < first; i++) h += '<span></span>';
    for (i = 1; i <= n; i++) { var k = key(new Date(y, m, i)), d = S.daily[k]; h += '<button class="day' + (k === t ? ' today' : '') + '" data-a="play d:' + k + '"' + (k > t || k < FIRST ? ' disabled' : '') + ' aria-label="' + nice(k) + (d ? ', solved' : '') + '">' + (d ? tent(S.use.tent) : i) + '</button>'; }
    return h + '</div><div class="item"><span class="sp"><h3>' + MONTHS[m] + ' badge' + (c >= goal ? ' earned' : '') + '</h3><span class="soft small">' + (c >= goal ? 'You solved ' + c + ' dailies this month.' : 'Solve ' + goal + ' dailies from this month. Missed days count.') + '</span><div class="bar"><i style="width:' + Math.min(100, c / goal * 100) + '%"></i></div></span><b>' + c + '/' + goal + '</b></div>' +
      '<p class="soft small">Current streak ' + streak() + ', longest ' + S.st.longest + '. Boards get tougher from Monday to Sunday.</p></div>';
  },
  season: function () {
    var ev = evView === 'newyear' && Ba.ev() || event(); if (ev.s === 'newyear' && !ev.on) return Ba.soon(top); var l = S.season[ev.id] || [], h = '<div class="wrap"><button class="btn slim" data-a="tab camp">' + IC.back + 'Camp</button>' + top(ev.e.name) + '<p class="soft">' + ev.e.sub + '. ' + ev.days + (ev.days === 1 ? ' day' : ' days') + ' left.</p><div class="leg">';
    for (var i = 1; i <= 12; i++) { var p = puzzle('s:' + ev.id + ':' + i), d = l.indexOf(i) >= 0, u = d || i <= l.length + 2; h += '<button class="lv' + (d ? ' done' : u ? '' : ' lock') + (!d && i === firstOpen(l) ? ' now' : '') + '" data-a="play s:' + ev.id + ':' + i + '"' + (u ? '' : ' disabled') + ' aria-label="Board ' + i + ', ' + DNAME[p.d] + (d ? ', solved' : '') + '">' + i + '<i>' + DNAME[p.d] + '</i></button>'; }
    h += '</div><h3>Rewards</h3>';
    trackOf(ev).forEach(function (r) { h += '<div class="item"><span class="pic">' + r.pic + '</span><span class="sp"><h3>' + r.name + '</h3><span class="soft small">' + (l.length >= r.at ? 'Yours to keep' : 'At ' + r.at + (r.at === 1 ? ' board' : ' boards')) + '</span></span><b>' + Math.min(l.length, r.at) + '/' + r.at + '</b></div>'; });
    return h + '</div>';
  },
  pack: function () {
    var st = S.st, h = '<div class="wrap"><button class="btn slim" data-a="tab shop">' + IC.back + 'Store</button>' + top('Badges and stats') + '<div class="stats"><div><b>' + st.solved + '</b>solved</div><div><b>' + (st.solved ? Math.round(st.flawless / st.solved * 100) : 0) + '%</b>no mistakes</div><div><b>' + streak() + '</b>day streak</div></div>';
    h += Ex.grid();
    var b = Object.keys(S.best).filter(function (k) { return k.slice(-1) !== 'r'; }).sort(function (a, b) { return parseInt(a, 10) - parseInt(b, 10) || 'ENHU'.indexOf(a.slice(-1)) - 'ENHU'.indexOf(b.slice(-1)); });
    h += '<h3>Best times</h3>' + (b.length ? '<table><tr><th>Board</th><th>Fastest</th><th>Average</th><th>Solved</th></tr>' + b.map(function (k) { var x = S.best[k], n = parseInt(k, 10); return '<tr><td>' + n + '×' + n + ' ' + DNAME[k.slice(-1)] + '</td><td>' + fmt(x.b) + '</td><td>' + fmt(Math.round(x.s / x.c)) + '</td><td>' + x.c + '</td></tr>'; }).join('') + '</table>' : '<p class="soft">Solve a board to log your first time.</p>');
    return h + '</div>';
  }
};
function firstOpen(l, n) { for (var i = 1; i <= (n || 12); i++) if (l.indexOf(i) < 0) return i; return 0; }
function buyHint() { if (S.mallow < HINTCOST) return false; S.mallow -= HINTCOST; S.hints++; snd('coin'); save(); return true; }
var evView = ''; // which event the season page shows
function trackOf(ev) { return ev.s === 'valley' ? Va.track() : ev.s === 'newyear' ? Ba.track() : track(ev); }
function openEvent(k) { evView = k; show('season'); }
function track(ev) {
  return [{ at: 3, name: '6 marshmallows', pic: MALLOW, give: function () { S.mallow += 6; } }, { at: 6, name: FX[ev.e.fx].name + ' celebration', pic: '<span class="dots">' + FX[ev.e.fx].col.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</span>', give: function () { own('fx', ev.e.fx); } },
    { at: 9, name: '3 hints', pic: img('who_owl'), give: function () { S.hints += 3; } }, { at: 12, name: TENTS[ev.e.tent].name, pic: tent(ev.e.tent), give: function () { own('tent', ev.e.tent); } }];
}
function own(kind, k) { if (S.own[kind].indexOf(k) < 0) S.own[kind].push(k); }

/* ---------- settings and help ---------- */
var SETS = [['auto', 'Auto-fill ✕ (solo only)', 'Rules out squares for you when you pitch a tent. Never works in the daily, races, challenges or boss fights.'], ['clash', 'Show clashes', 'Flashes the tent that broke a rule and fades finished patches'], ['tapx', 'Tap a ✕ to pitch', 'When off, tapping a ✕ clears it and a double tap pitches'], ['expert', 'Expert mode', 'Nothing is checked until every tent is up, and there are no hints. Worth 2 extra marshmallows. Starts with your next board.'], ['nolives', 'No lives', 'Tents can go anywhere and only broken rules turn red. Starts with your next board.'], ['timer', 'Show the clock'], ['contrast', 'High contrast patches', 'Stronger colours plus a pattern on every patch'], ['sfx', 'Sounds'], ['tunes', 'Music and camp sounds'], ['voice', 'Boss voices', 'They talk. They tease.']];
function settings() {
  function draw() {
    sheet('<div class="row"><h2 class="sp">Settings</h2><button class="btn" data-a="x">Done</button></div><div class="seg" role="group" aria-label="Theme">' + [['auto', 'Match phone'], ['day', 'Day'], ['night', 'Night']].map(function (t) { return '<button data-a="theme ' + t[0] + '" class="' + (S.set.theme === t[0] ? 'on' : '') + '" aria-pressed="' + (S.set.theme === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      SETS.map(function (s) { return '<button class="set" role="switch" aria-checked="' + !!S.set[s[0]] + '" data-a="t ' + s[0] + '"><span>' + s[1] + (s[2] ? '<small>' + s[2] + '</small>' : '') + '</span><i class="tog"></i></button>'; }).join('') +
      (N || navigator.vibrate ? '<div class="set"><span>Vibration</span></div><div class="seg" role="group" aria-label="Vibration">' + ['Off', 'Light', 'Medium', 'Strong'].map(function (t, i) { var on = S.set.buzz === i; return '<button data-a="hap ' + i + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + t + '</button>'; }).join('') + '</div>' : '') +
      (!N ? '' : '<button class="item" data-a="up"><span class="sp"><h3>Updates</h3><span class="soft small">' + Ex.line() + '</span></span>' + IC.next + '</button><button class="item" data-a="move"><span class="sp"><h3>Move to a new phone</h3><span class="soft small">Copy every player and their progress over Wi-Fi</span></span>' + IC.next + '</button>') +
      '<div class="btns"><button class="btn" data-a="how">How to play</button><button class="btn" data-a="guide">Field guide</button></div><button class="btn" data-a="tellgame">' + IC.share + 'Share the game</button>',
      { tellgame: tellGame, up: function () { hide(); Ex.updates(); }, move: function () { if (G) return toast('Leave this board first.'); hide(); F.move(); }, hap: function (v) { S.set.buzz = +v; re(); snd('tent'); }, x: function () { done(); }, theme: function (t) { S.set.theme = t; theme(); re(); }, t: function (k, b) { S.set[k] = !S.set[k]; b.setAttribute('aria-checked', S.set[k]); save(); if (S.set[k] && (k === 'expert' || k === 'nolives')) { S.set[k === 'expert' ? 'nolives' : 'expert'] = false; re(); } if (k === 'tunes') music(); if (k === 'voice' && !S.set.voice) Au.hush(); if (k === 'sfx') snd('tent'); }, how: function () { how(done0); }, guide: function () { guide(); } }, done0);
  }
  function re() { save(); var y = sheetEl.scrollTop; draw(); sheetEl.scrollTop = y; }
  function done0() { if (G) { G.paint(); drawAll(); hud(); } else { var y = app.scrollTop; show(view); app.scrollTop = y; } }
  function done() { hide(); done0(); }
  draw();
}
function mini(n, map, marks) { // tiny rule diagrams
  var col = ['#8FB85C', '#8EC9E8', '#F0D58A', '#DE8F6C'], s = '', i, x, y;
  for (i = 0; i < n * n; i++) { x = i % n * 30; y = (i / n | 0) * 30; s += '<rect x="' + (x + .8) + '" y="' + (y + .8) + '" width="28.4" height="28.4" rx="4" fill="' + col[map[i]] + '"/><path d="M' + (x + 4) + ' ' + (y + 2.4) + 'h22" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/>'; if (marks[i] === 'x') s += '<path d="M' + (x + 10) + ' ' + (y + 10) + 'l10 10m0-10-10 10" stroke="#1B2A2A" stroke-width="2.5"/>'; }
  for (i = 0; i < n * n; i++) if (marks[i] === 'T') s += '<image href="img/tent_ridge.webp" x="' + (i % n * 30 - 6) + '" y="' + ((i / n | 0) * 30 - 8) + '" width="42" height="42"/>';
  return '<svg class="mini" viewBox="0 0 ' + n * 30 + ' ' + n * 30 + '" aria-hidden="true">' + s + '</svg>';
}
function how(then) {
  sheet('<h2>Everyone wants their own space</h2><div class="rule">' + mini(4, '0011201122332233', '.T.....TT.....T.') + '<p>Pitch <b>one tent in every coloured patch</b> of ground.</p></div><div class="rule">' + mini(3, '000000000', 'Txxx..x..') + '<p>Each <b>row and column</b> gets exactly one tent.</p></div><div class="rule">' + mini(3, '222222222', 'xxxxTxxxx') + '<p>Tents <b>never touch</b>, not even at a corner.</p></div>' +
    '<p><b>Tap</b> a square to rule it out with a ✕. <b>Drag</b> to mark several. <b>Double tap</b> to pitch a tent. A tent in the wrong spot costs one of your three lanterns. A ✕ never does.</p><button class="btn main" data-a="x">Got it</button>' + (G ? '' : '<button class="btn" data-a="try">Replay the tutorial</button>'),
    { x: function () { sheetClose(); }, try: function () { S.seen = true; save(); Tut.again(); } }, function () { S.seen = true; save(); if (typeof then === 'function') then(); });
}
var TECH = [['One square left', 'If a row, column or patch has a single open square, the tent goes there.'], ['Start small', 'A one-square patch is a free tent. A two-square patch rules out every square that touches both.'], ['Clear around a tent', 'Cross off its row, its column, its patch and all eight neighbours.'], ['Patch owns a line', 'If a patch’s open squares all sit in one row or column, that line belongs to it. Cross off the rest of the line.'], ['Line owns a patch', 'If a row or column only has openings in one patch, that patch’s tent is on the line. Cross off the rest of the patch.'], ['Two by two', 'Any 2×2 block holds one tent at most. A patch that fits inside one also rules out squares touching all of it.'], ['The squeeze', 'If a tent on a square would leave some patch with no room at all, cross that square off.'], ['Patches sharing lines', 'Two patches that fit entirely in two rows use up both rows. Cross off everyone else there. It works for three in three as well.'], ['Lines sharing patches', 'Two rows that only touch two patches must hold both of their tents. Cross those patches off everywhere else.'], ['What if', 'Down to two squares? Imagine a tent on one and follow it for a step or two. If something breaks, it’s the other.']];
function guide() { sheet('<h2>Field guide</h2><p class="soft">Every board can be solved with these ten ideas. No guessing needed.</p><div>' + TECH.map(function (t, i) { return '<details><summary>' + (i + 1) + '. ' + t[0] + '</summary><p>' + t[1] + '</p></details>'; }).join('') + '</div><button class="btn main" data-a="x">Close</button>', { x: function () { sheetClose(); } }, function () { if (G) { drawAll(); } }); }

/* ---------- playing ---------- */
var HOME = { r: 'side', t: 'camp', d: 'daily', s: 'season', e: 'camp', x: 'family', u: 'family' };
function quit() { if (G.race && (G.race.kind === 'wifi' || G.race.team) && F.LK) return F.leave(true); if (G.race && G.race.kind === 'lesson') { S.seen = true; save(); } show(G.race ? G.race.game ? 'clock' : G.race.q ? 'quest' : { leap: 'trail', lesson: 'camp', train: 'train' }[G.race.kind] || 'family' : /valley/.test(G.id) ? 'valley' : G.p.kind === 'w' ? La.back(G.id.split(':')[1]) : HOME[G.p.kind]); }
function look() { var c = colours(S.set.contrast ? CONTRAST : PALS[S.use.pal].c), h = G && G.race && G.race.hue || 0; h = h * 5 % c.length; return { set: h ? c.slice(h).concat(c.slice(0, h)) : c, contrast: S.set.contrast, frame: FRAMES[S.use.frame].c }; }
function play(id, race) { // race: {kind:'dare', o:challenge} or {kind:'wifi'}
  if (!F.me()) return F.person(null, function () { play(id, race); });
  if (!S.seen && !(race && (race.team || /lesson|wifi|train/.test(race.kind)))) return lesson(function () { play(id, race); });
  if (id[0] === 'e' && !S.made[id.slice(2).replace(':', '')]) {
    var a = id.split(':'); waiting = id;
    sheet('<div class="center" style="display:flex;flex-direction:column;gap:12px"><div style="width:84px">' + tent(S.use.tent, 'flick') + '</div><h2>Drawing a new map</h2><p class="soft">Checking that it has exactly one solution.</p></div><button class="btn" data-a="x">Cancel</button>', { x: function () { sheetClose(); } }, function () { waiting = null; if (G) show('camp'); });
    return make(a[1], +a[2], function () { if (waiting === id) { waiting = null; hide(); play(id, race); } });
  }
  if (id[0] === 'w' && !La.ready(+id.split(':')[1], +id.split(':')[2])) {
    var fa = id.split(':'); waiting = id;
    sheet('<div class="center" style="display:flex;flex-direction:column;gap:12px"><div style="width:84px">' + tent(S.use.tent, 'flick') + '</div><h2>Nobody has been here before</h2><p class="soft">Drawing this board now, and checking that it has exactly one solution.</p></div><button class="btn" data-a="x">Cancel</button>', { x: function () { sheetClose(); } }, function () { waiting = null; if (G) show('camp'); });
    return La.make(+fa[1], +fa[2], function () { if (waiting === id) { waiting = null; hide(); play(id, race); } });
  }
  if ((id[0] === 'r' || id[0] === 'w') && Si.intro(puzzle(id).rule, function () { play(id, race); })) return;
  if (G) leave();
  if (id[0] === 'e' && !race) make(id[2], +id.split(':')[2] + 1);                // have the next one ready
  var p = puzzle(id); if (race && race.title) p.title = race.title;
  var P = Logic.make(p.str, false, p.rule), sol = {}, sv = race ? null : S.games[id];
  Logic.solveP(P, 1)[0].forEach(function (k, r) { sol[r * P.n + k] = 1; });
  G = { id: id, p: p, P: P, n: P.n, sol: sol, b: new Array(P.N).fill(0), hist: [], lives: 3, time: 0, miss: 0, used: 0, free: (S.set.nolives || S.set.expert) && !race, x: !!S.set.expert && !race, mode: 'x', over: false, sp: [], race: race || null, cold: 0, hint: null, last: null };
  if (sv) { G.b = sv.b.split('').map(Number); G.lives = sv.l; G.time = sv.t; G.miss = sv.m; G.used = sv.h; G.free = sv.f; G.x = !!sv.x; G.sp = sv.sp || []; }
  nav.hidden = true; document.body.className = 'playing'; Skies.set(S.use.sky, isNight());
  app.innerHTML = '<div class="game"><div class="row"><button class="icon" data-a="exit" aria-label="Back">' + IC.back + '</button><div class="head sp"><b>' + p.title + '</b><span class="soft small">' + size(p) + '</span></div><button class="icon" data-a="settings" aria-label="Settings">' + IC.gear + '</button></div><div class="hud"><div class="lights"></div>' + '' + '<div class="clock"></div></div><div class="field"></div><div class="stage"><div class="board" role="grid" aria-label="Board"></div></div><div class="foot"></div></div>';
  bind(app, { ruleinfo: function (k) { Si.info(k); }, emotes: function () { Emo.tray(F.emote); }, exit: quit, settings: settings, undo: undo, clear: clear, mode: function () { G.mode = G.mode === 'x' ? 'tent' : 'x'; foot(); }, hint: hint, more: tellMe, skip: function () { Tut.skip(); }, tutnext: function () { Tut.next(); }, tutback: function () { Tut.rewind(); }, towl: function () { Tut.ask(); }, tnext: function () { Tr.next(); }, thelp: function () { Tr.help(); }, ok: endHint, doit: applyHint });
  var bd = $('.board'); G.view = Board.make(bd, P, look); G.cells = G.view.cells; G.names = G.view.names;
  G.paint = function () { G.view.paint(); G.names = G.view.names; };
  Board.input(bd, {
    n: P.n, cells: G.cells, get flip() { return !!(G && G.race && G.race.turned); }, get: function (c) { return G.b[c]; }, on: function () { return !G.over && !G.hint && Date.now() > G.cold; }, start: push, mark: function (c, v) { if (gated(c) || (G.race && G.race.aim && v !== G.race.v)) return; G.b[c] = v; draw(c); snd('x'); },
    end: function () { G.last = null; if (G.hist[G.hist.length - 1] === G.b.join('')) G.hist.pop(); drawAll(); foot(); keep(); }, tap: tap, step: step, toggle: toggle, pitch: pitch
  });
  drawAll(); hud(); foot(); F.strip(); say(race ? { wifi: 'First camp up wins. Guess wrong and you freeze while everyone else gets a free tent.', dare: 'Each mistake adds 15 seconds.', leap: 'No hints. One mistake at most.', lesson: '', train: '', blitz: '', burst: 'One minute. Go!', fuse: 'Every tent adds 3 seconds.', dash: 'Three boards, one clock.', hike: '', boss: '' }[race.kind] : G.x ? 'Expert: nothing is checked until all ' + G.n + ' tents are up.' : sv ? '' : G.free ? 'No lives on this board. Broken rules turn red.' : S.st.solved < 3 ? 'Double tap a square to pitch a tent.' : '');
  if (G.lives <= 0) fail();
  if (race && race.kind === 'lesson') Tut.begin();
  if (race && race.q) { Q.begin(); hud(); }
  music();
}
function cross() { return MARKS[S.use.mark].g; }
function draw(c, pop) {
  var e = G.cells[c], v = G.b[c], lit = v === 2 && (G.over || isNight()), u = v + S.use.tent + S.use.mark + lit;
  if (e._v !== u) { e._v = u; e.innerHTML = v === 1 ? cross() : v === 2 ? tent(S.use.tent, pop ? 'pop' : '', lit) : ''; }
  e.setAttribute('aria-label', 'Row ' + ((c / G.n | 0) + 1) + ', column ' + (c % G.n + 1) + ', ' + G.names[G.P.reg[c]] + ', ' + ['open', 'ruled out', 'tent'][v]);
}
function drawAll(pop) {
  var full = {}, cnt = {}, err = G.free && !G.x ? conflicts() : {};
  G.b.forEach(function (v, c) { if (v === 2) { var g = G.P.reg[c]; cnt[g] = (cnt[g] || 0) + 1; if (cnt[g] >= G.P.need[2 * G.n + g]) full[g] = 1; } });
  G.cells.forEach(function (e, c) { draw(c, pop === c); e.classList.toggle('dim', S.set.clash && !!full[G.P.reg[c]]); e.classList.toggle('err', !!err[c]); });
}
function conflicts() { var o = {}, t = tents(); t.forEach(function (a) { t.forEach(function (b) { if (a !== b && G.P.sees[a][b]) o[a] = 1; }); if (G.P.off[a]) o[a] = 1; }); G.P.twin.forEach(function (g) { var l = t.filter(function (c) { return G.P.reg[c] === g; }); if (l.length > 2) l.forEach(function (c) { o[c] = 1; }); }); if (t.length === G.n) G.P.fires.forEach(function (f, i) { if (!t.some(function (c) { return G.P.units[G.P.R + i].indexOf(c) >= 0; })) o[f] = 1; }); return o; }
function tents() { var o = []; G.b.forEach(function (v, c) { if (v === 2) o.push(c); }); return o; }
function hud() {
  var l = $('.lights'); if (!l) return;
  l.innerHTML = G.race && G.race.lamps !== undefined ? [0, 1, 2, 3, 4].slice(0, Math.max(G.race.night ? 2 : 3, G.race.lamps)).map(function (i) { return lantern(G.race.lamps > i); }).join('') : G.race ? '<span class="soft">' + tents().length + ' of ' + G.n + ' tents</span>' : G.free ? '<span class="soft">' + tents().length + ' of ' + G.n + ' tents</span>' : lantern(G.lives > 0) + lantern(G.lives > 1) + lantern(G.lives > 2);
  l.setAttribute('role', 'img'); l.setAttribute('aria-label', G.free || G.race ? tents().length + ' of ' + G.n + ' tents' : G.lives + ' of 3 lanterns lit');
  $('.clock').textContent = G.race && G.race.q ? Q.clock(G) : S.set.timer || G.race ? fmt(G.time) : '';
}
var msg = '';
function say(t) { msg = t; var s = $('.say'); if (s) s.textContent = t; }
function foot() {
  var f = $('.foot'); if (!f) return; if (G.race && G.race.kind === 'train') { f.innerHTML = G.race.move ? Tr.foot() : ''; return; } if (G.over) { f.innerHTML = ''; return; }
  if (G.hint && G.hint.step === 1) { f.innerHTML = '<div class="tip"><p>' + G.hint.nudge + '</p><div class="btns"><button class="btn" data-a="ok">I’ve got it</button><button class="btn main" data-a="more">Tell me</button></div></div>'; return; }
  if (G.hint) { f.innerHTML = '<div class="tip"><p>' + G.hint.text + '</p><div class="btns"><button class="btn" data-a="ok">Let me do it</button><button class="btn main" data-a="doit">' + G.hint.act + '</button></div></div>'; return; }
  if (G.race && G.race.kind === 'lesson') { f.innerHTML = Tut.foot(msg); return; }
  f.innerHTML = '<div class="say" aria-live="polite">' + msg + '</div><div class="tools"><button data-a="undo"' + (G.hist.length && !(G.race && G.race.team) ? '' : ' disabled') + '>' + IC.undo + 'Undo</button><button data-a="clear"' + (G.race && G.race.team ? ' disabled' : '') + '>' + IC.clear + 'Clear</button><button data-a="mode" class="' + (G.mode === 'x' ? '' : 'on') + '" aria-label="Tapping places a ' + (G.mode === 'x' ? 'cross' : 'tent') + '. Switch">' + (G.mode === 'x' ? IC.cross + 'Marking' : tent(S.use.tent) + 'Pitching') + '</button>' + (G.race && (G.race.kind === 'wifi' || G.race.team) ? '<button class="emobtn" data-a="emotes"><span>😄</span>Emote</button>' : G.race ? '<button data-a="exit">' + IC.back + 'Leave</button>' : G.x ? '<button disabled>' + IC.lock + 'Expert</button>' : '<button data-a="hint">' + img('who_owl') + 'Hint<em>' + S.hints + '</em></button>') + '</div>';
}
function push() { G.hist.push(G.b.join('')); if (G.hist.length > 300) G.hist.shift(); if (G.hist.length === 1) foot(); }
function keep() { if (G.race && G.race.kind === 'lesson' && !G.over) Tut.check(); if (G.race && G.race.kind === 'train') Tr.check(); if (G.race && G.race.team && !G.over) Q.sync(); if (G.over || G.race) return; S.games[G.id] = { b: G.b.join(''), l: G.lives, t: G.time, m: G.miss, h: G.used, f: G.free, x: G.x, sp: G.sp }; save(); }
function undo() { if (!G.hist.length || G.over || (G.race && G.race.team)) return; G.b = G.hist.pop().split('').map(Number); G.last = null; say(''); drawAll(); hud(); foot(); keep(); snd('x'); }
function clear() { if (G.over || !G.b.some(Boolean)) return; push(); G.b.fill(0); G.last = null; say('Cleared. Undo brings it back.'); drawAll(); hud(); foot(); keep(); }

function step(c) { if (G.over || G.hint) return; if (G.b[c] === 0) toggle(c); else if (G.b[c] === 1) pitch(c); else tap(c); } // screen readers: open, ruled out, tent
function toggle(c) { push(); G.b[c] = G.b[c] ? 0 : 1; snd('x'); drawAll(); keep(); }
function tap(c) {
  var now = Date.now(), l = G.last, gate = G.race && G.race.aim; if (gated(c)) return;
  if (gate && G.race.v === 1) { if (!G.b[c]) toggle(c); return; }
  G.last = null; say('');
  if (G.b[c] === 2) { if (G.free) { push(); G.b[c] = 0; drawAll(); hud(); keep(); } else say('That tent is right where it belongs.'); return; }
  if (G.mode === 'tent') return pitch(c);
  if (l && l.c === c && now - l.t < 380) { G.b = G.hist.pop().split('').map(Number); return pitch(c); }
  if (G.b[c] === 1 && S.set.tapx) return pitch(c);
  toggle(c); G.last = { c: c, t: now };
}
function pitch(c) {
  if (G.b[c] === 2) return;
  if (gated(c) || (G.race && G.race.aim && G.race.v !== 2)) return;
  if (!G.free && !G.sol[c]) return wrong(c);
  if (G.x && tents().length >= G.n) return say('All ' + G.n + ' tents are up. Take one down first.');
  push(); G.b[c] = 2;
  if (S.set.auto && !G.race && G.id[0] !== 'd') G.P.peers[c].forEach(function (p) { if (!G.b[p]) G.b[p] = 1; });
  G.sp[tents().length - 1] = G.time; say(''); drawAll(c); hud(); snd('tent'); Live.puff(G.cells[c]); F.strip(); if (G.race && G.race.q) Q.pitched(); if (G.race && G.race.kind === 'wifi') F.progress();
  if (tents().length === G.n && !Object.keys(conflicts()).length) return win();
  if (G.x && tents().length === G.n) { G.miss++; snd('bad'); var bx = $('.board'); bx.classList.add('shake'); setTimeout(function () { bx.classList.remove('shake'); }, 400); say('Not yet. At least one tent is in the wrong spot.'); }
  keep(); foot();
}
function why(c) {
  var P = G.P, n = G.n, t = tents().filter(function (x) { return P.sees[c][x]; });
  if (P.off[c]) return { t: t, m: 'Too close to the water. Tents can’t sit right beside it.' };
  var g = P.reg[c], tw = P.need[2 * n + g] > 1 ? tents().filter(function (x) { return P.reg[x] === g; }) : []; if (!t.length && tw.length > 1) return { t: tw, m: 'That patch already has both its tents.' };
  if (!t.length) return { t: t, m: 'No rule is broken yet, but a tent here can’t work out.' };
  var x = t[0], r = c / n | 0, k = c % n, r2 = x / n | 0, k2 = x % n;
  return { t: t, m: Math.abs(r - r2) < 2 && Math.abs(k - k2) < 2 ? 'Too close. Tents can’t touch.' : r === r2 ? 'Row ' + (r + 1) + ' already has its tent.' : k === k2 ? 'Column ' + (k + 1) + ' already has its tent.' : P.reg[c] !== P.reg[x] ? 'That campfire already has its tent.' : 'The ' + G.names[P.reg[c]] + ' patch already has its tent.' };
}
function wrong(c) {
  var w = why(c), e = G.cells[c], bd = $('.board'); if (!G.race) G.lives--; G.miss++; push(); G.b[c] = 1;
  if (G.race && G.race.kind === 'wifi') { var free = F.slip(), sec = free ? 4 : 10; pause(sec); w.m += free ? ' Everyone else gets a free tent.' : ' You sit out for 10 seconds.'; }
  if (G.race && G.race.q) w.m += Q.mistake(); if (G.race && G.race.kind === 'lesson') w.m += Tut.slip();
  if (G.race && G.race.kind === 'leap') { if (G.miss > 1) { var gg = G; setTimeout(function () { if (G === gg) missed(); }, 800); } else w.m += ' One more and the try is over.'; }
  if (G.race && G.race.kind === 'dare') { G.time += 15; w.m += ' 15 seconds added.'; F.strip(); }
  snd('bad'); drawAll(); hud(); say(w.m);
  [e, bd].concat(S.set.clash ? w.t.map(function (x) { return G.cells[x]; }) : []).forEach(function (x, i) { var k = i === 0 ? 'bad' : i === 1 ? 'shake' : 'clash'; x.classList.remove(k); void x.offsetWidth; x.classList.add(k); setTimeout(function () { x.classList.remove(k); }, 1100); });
  keep(); foot(); if (G.lives <= 0) { var g = G; setTimeout(function () { if (G === g) fail(); }, 750); }
}
function pause(sec) { // a wrong guess in a race
  var bd = $('.board'), g = G, el = document.createElement('div'); g.cold = Date.now() + sec * 1000; bd.classList.add('iced'); el.className = 'sitout'; el.innerHTML = '<b></b><small>Wrong guess</small>'; bd.appendChild(el);
  (function tick() { var n = Math.ceil((g.cold - Date.now()) / 1000); if (n > 0 && G === g && !g.over) { el.firstChild.textContent = n; return setTimeout(tick, 200); } el.remove(); bd.classList.remove('iced'); })();
}
function freebie(name) { // someone else guessed wrong: one of your tents goes up by itself, but never the winning one
  if (!G || G.over || !G.race || G.race.kind !== 'wifi' || G.n - tents().length < 2) return; var l = Object.keys(G.sol).map(Number).filter(function (c) { return G.b[c] !== 2; }), c = l[Math.random() * l.length | 0];
  push(); G.b[c] = 2; G.last = null; G.sp[tents().length - 1] = G.time; drawAll(c); hud(); snd('coin'); Live.puff(G.cells[c]); G.cells[c].classList.add('gift'); setTimeout(function () { var e = G && G.cells[c]; if (e) e.classList.remove('gift'); }, 1600); say(name + ' guessed wrong. Free tent for you!'); F.strip(); F.progress(); foot();
}
function missed() {
  var d = G.race.d; G.over = true;
  sheet('<div class="center"><h2>Not this time</h2><p class="soft">That was a second mistake. You’ll get a new board each try.</p></div><button class="btn main" data-a="re">Try another</button><button class="btn" data-a="x">Back to the trail</button>', { re: function () { hide(); leap(d); }, x: function () { hide(); show('trail'); } }, null, function () { hide(); show('trail'); });
}
function fail() {
  sheet('<div class="center" style="display:flex;flex-direction:column;gap:12px"><h2>Out of light</h2><p class="soft">All three lanterns are out. Relight them to keep this board as it is, or start it over.</p></div><button class="btn main" data-a="rev"' + (S.mallow < REVIVE ? ' disabled' : '') + '>Relight for ' + REVIVE + ' ' + MALLOW + '</button><p class="soft small center">You have ' + S.mallow + ' marshmallow' + (S.mallow === 1 ? '' : 's') + '.</p><button class="btn" data-a="re">Start over</button><button class="btn" data-a="tut">Show me how it works</button>',
    { rev: function () { S.mallow -= REVIVE; G.lives = 3; hide(); hud(); say('Lanterns lit.'); keep(); }, tut: function () { var id = G.id; keep(); Tut.again(function () { hide(); play(id); }); }, re: function () { var id = G.id; delete S.games[id]; save(); hide(); G.over = true; play(id); } }, null, function () { hide(); show('camp'); });
}

/* ---------- hints ---------- */
function uname(u) { var n = G.n; return u < n ? 'row ' + (u + 1) : u < 2 * n ? 'column ' + (u - n + 1) : u >= G.P.R ? 'the campfire in row ' + ((G.P.fires[u - G.P.R] / n | 0) + 1) + ', column ' + (G.P.fires[u - G.P.R] % n + 1) : 'the ' + G.names[u - 2 * n] + ' patch'; }
function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
function ulist(us) { var n = G.n, u = us.slice().sort(function (a, b) { return a - b; }); return u[0] < n ? 'rows ' + list(u.map(function (x) { return x + 1; })) : u[0] < 2 * n ? 'columns ' + list(u.map(function (x) { return x - n + 1; })) : 'the ' + list(u.map(function (x) { return G.names[x - 2 * n]; })) + ' patches'; }
function cap(s) { return s[0].toUpperCase() + s.slice(1); }
function find() {
  var P = G.P, bad = tents().filter(function (c) { return !G.sol[c]; }), off = G.b.map(function (v, c) { return v === 1 && G.sol[c] ? c : -1; }).filter(function (c) { return c >= 0; });
  if (bad.length) return { src: bad, aim: bad, nudge: 'Check your tents. Something is in the wrong spot.', text: bad.length > 1 ? 'These tents are in the wrong spots.' : 'This tent is in the wrong spot.', act: 'Take down', set: 0 };
  if (off.length) return { src: off, aim: [off[0]], quiet: true, nudge: 'Check your ✕ marks. One was crossed off too soon.', text: 'This square was crossed off too soon. It’s still possible.', act: 'Clear the ✕', set: 0 };
  var x = []; G.b.forEach(function (v, c) { if (v === 1) x.push(c); });
  var s = Logic.next(P, Logic.state(P, tents(), x)), U = function (us) { return [].concat.apply([], us.map(function (u) { return P.units[u]; })); };
  if (!s || s.broken !== undefined) { var c = +Object.keys(G.sol).filter(function (c) { return G.b[c] !== 2; })[0]; return { src: [c], aim: [c], good: true, quiet: true, nudge: 'There’s a tent you can place now.', text: 'A tent goes here.', act: 'Pitch it', set: 2 }; }
  var n1 = G.n, a = s.units[0], t, up = tents(), wet = U(s.units).some(function (c) { return !G.b[c] && P.off[c] && !P.solid[c]; }), missed = U(s.units).some(function (c) { return !G.b[c] && up.some(function (x) { return P.sees[x][c]; }); }), lead = missed && wet ? 'Counting the tents already up and the river, ' : wet ? 'With the squares beside the river ruled out, ' : 'Counting the tents already up, '; missed = missed || wet;
  var twin = a < P.R && P.need[a] > 1 && tents().filter(function (c) { return 2 * n1 + P.reg[c] === a; }).length === 0, round = a >= P.R;
  var nudge = {
    single: 'Look at ' + uname(a) + '. How many squares could still hold a tent?', claim: 'Look at ' + uname(a) + '. What do its open squares have in common?', lineclaim: 'Look at ' + uname(a) + '. Which patches could still use it?',
    overlap: 'Look at ' + uname(a) + '. Would any tent elsewhere leave it with no room?', chain: 'Look at ' + uname(a) + '. It’s tighter than it seems. Try imagining a tent somewhere and following it.'
  }[s.kind] || 'Look at ' + ulist(s.units) + ' together. ' + (s.kind === 'subset' ? 'How many lines do they share?' : 'How many patches do they share?');
  if (s.kind === 'single') return { src: U(s.units), aim: s.place, good: true, nudge: nudge, text: (missed ? lead + uname(a) : cap(uname(a))) + (s.place.length > 1 ? ' has just two squares left and needs two tents, so both get one.' : round ? ' has just one open square around it, so its tent goes there.' : ' has just one square left, so its tent goes there.'), act: 'Pitch it', set: 2 };
  if (s.kind === 'claim') t = 'Every open square in ' + uname(a) + ' is in ' + uname(s.units[1]) + '. That line belongs to it, so nothing else fits there.';
  if (s.kind === 'lineclaim') t = cap(uname(a)) + ' only has openings in ' + uname(s.units[1]) + '. Its tent must be on that line, not elsewhere in the patch.';
  if (s.kind === 'overlap') t = 'A tent on ' + (s.elim.length > 1 ? 'any marked square' : 'the marked square') + ' would leave ' + uname(a) + (twin ? ' without room for both its tents.' : round ? ' with no tent beside it.' : ' with no room.');
  if (s.kind === 'subset') t = cap(ulist(s.units)) + ' fit entirely inside ' + ulist(s.into) + '. They use up those lines, so other patches can’t pitch there.';
  if (s.kind === 'cosubset') t = cap(ulist(s.units)) + ' only have openings in ' + ulist(s.into) + '. Those tents must be on those lines, so cross the patches off elsewhere.';
  if (s.kind === 'chain') t = 'Picture a tent on the marked square. ' + (s.chain.length > 1 ? 'It forces ' + (s.chain.length - 1) + ' more, and then ' : 'Then ') + uname(a) + ' has no room. So it can’t go here.';
  if (missed) t = lead + t[0].toLowerCase() + t.slice(1);
  return { src: U(s.units), aim: s.elim, nudge: nudge, text: t, act: 'Cross off', set: 1 };
}
function hint() {
  if (G.over || G.x) return;
  if (!S.hints && !(G.race && G.race.kind === 'lesson')) { return sheet('<h2>No hints left</h2><p class="soft">Trade ' + HINTCOST + ' marshmallows for one. You have ' + S.mallow + '. You also earn hints from square levels, daily streaks, the weekly trek and seasons.</p><div class="btns"><button class="btn" data-a="no">Close</button><button class="btn main" data-a="yes"' + (S.mallow < HINTCOST ? ' disabled' : '') + '>Get a hint</button></div>', { no: hide, yes: function () { buyHint(); hide(); hint(); } }); }
  if (!(G.race && G.race.kind === 'lesson')) { S.hints--; G.used++; } G.last = null; var h = G.hint = find(); h.step = 1; snd('hoot'); foot();
  if (!h.quiet && h.set) { $('.board').classList.add('hinting'); G.cells.forEach(function (e, c) { e.classList.toggle('src', h.src.indexOf(c) >= 0); }); }
  keep();
}
function tellMe() { // second step: the answer, at no extra cost
  var h = G.hint; h.step = 2; foot(); $('.board').classList.add('hinting');
  G.cells.forEach(function (e, c) { e.classList.toggle('src', h.src.indexOf(c) >= 0); e.classList.toggle('aim', h.aim.indexOf(c) >= 0); e.classList.toggle('good', !!h.good); });
  keep();
}
function endHint() { G.hint = null; $('.board').classList.remove('hinting'); G.cells.forEach(function (e) { e.classList.remove('src', 'aim', 'good'); }); say(''); foot(); if (G.race && G.race.kind === 'lesson') Tut.check(); }
function applyHint() { var h = G.hint; endHint(); if (h.set === 2) { var g0 = G; h.aim.forEach(function (c) { if (G === g0 && !G.over) pitch(c); }); return; } push(); h.aim.forEach(function (c) { G.b[c] = h.set; }); snd('x'); drawAll(); hud(); foot(); keep(); }

/* ---------- finishing ---------- */
/* the latest daily before k that isn't solved yet; once those run out, any other missed day */
function missedDay(k) { var t = today(), from = [k ? shift(k, -1) : shift(t, -1), t], j, d; for (j = 0; j < 2; j++) for (d = from[j]; d >= FIRST; d = shift(d, -1)) if (!S.daily[d] && d <= t) return d; return null; }
function win() {
  var g = G, id = g.id.split(':'), p = g.p, flaw = !g.miss, got = 1, hints = 0, notes = [], t = today(), first = false, nx = null;
  g.over = true; foot(); say(''); drawAll();
  if (g.race && g.race.kind === 'lesson') {
    return Tut.won(g);
  }
  if (g.race && g.race.kind === 'leap') {
    var to = LEAPS.filter(function (l) { return l[0] === g.race.d; })[0][1]; S.skip = Math.max(S.skip, to); S.st.solved++; if (!g.miss) S.st.flawless++; countCamp(); save(); snd('win'); $('.board').classList.add('won'); celebrate();
    return setTimeout(function () { if (G !== g) return; sheet('<div class="center col"><h2>Level ' + to + ' unlocked</h2><p class="soft">The earlier levels stay open if you want them.</p></div><button class="btn main" data-a="go">Play level ' + nextLevel() + '</button><button class="btn" data-a="x">See the trail</button>', { go: function () { hide(); play('t:' + nextLevel()); }, x: function () { hide(); show('trail'); } }, null, function () { hide(); show('trail'); }); }, 1900);
  }
  if (g.race && g.race.q) return Q.solved(g);
  if (g.race) return F.raceWin(g);
  delete S.games[g.id];
  S.last[g.id] = { id: g.id, p: { title: p.title, n: p.n, d: p.d }, time: g.time, miss: g.miss, used: g.used, sp: g.sp, at: Date.now() };
  Object.keys(S.last).sort(function (a, b) { return S.last[b].at - S.last[a].at; }).slice(6).forEach(function (k) { delete S.last[k]; });
  var grew = countCamp(); if (grew) notes.push(grew);
  if (p.kind === 't') { first = !S.trail[id[1]]; var o = S.trail[id[1]]; S.trail[id[1]] = { t: o ? Math.min(o.t, g.time) : g.time, m: o ? Math.min(o.m, g.miss) : g.miss }; if (first && id[1] % 10 === 0) { got += 4; hints += 2; notes.push(STRETCH[id[1] / 10 - 1] + ' complete'); } if (+id[1] < LEVELS.trail.length) nx = 't:' + (+id[1] + 1); else nx = wildId('U'); }
  if (p.kind === 'u') first = !S.feat['u' + p.str] && (S.feat['u' + p.str] = 1) && Object.keys(S.feat).filter(function (k) { return k[0] === 'u'; }).length <= 200;
  if (p.kind === 'e') { first = true; S.wild[id[1]] = +id[2]; delete S.made[id[1] + id[2]]; nx = wildId(id[1]); }
  if (p.kind === 'd') {
    first = !S.daily[id[1]];
    if (first) {
      S.daily[id[1]] = { t: g.time, m: g.miss }; got += 2;
      if (id[1] === t) { var sv1 = saved(t); if (sv1) { S.saver--; notes.push('Your streak saver covered yesterday'); } S.st.streak = sv1 || S.st.last === shift(t, -1) ? S.st.streak + 1 : 1; S.st.last = t; S.st.longest = Math.max(S.st.longest, S.st.streak); notes.push(S.st.streak + '-day streak'); if (S.st.streak % 7 === 0) hints += 2; }
      var d = day(id[1]); if (badge(d.getFullYear(), d.getMonth()) === 20) { notes.push(MONTHS[d.getMonth()] + ' badge earned'); got += 10; }
    }
  }
  var back = p.kind === 'd' ? missedDay(id[1]) : null; if (back) nx = 'd:' + back;
  if (p.kind === 's') {
    var l = S.season[id[1]] = S.season[id[1]] || [], vy = id[1] === Va.ID, ev = vy ? { id: Va.ID, s: 'valley' } : /newyear/.test(id[1]) ? Ba.ev() || event() : event(); first = l.indexOf(+id[2]) < 0;
    if (first) { l.push(+id[2]); if (ev.id === id[1]) trackOf(ev).forEach(function (r) { if (r.at === l.length) { r.give(); notes.push(r.name + ' unlocked'); } }); }
    var fo = firstOpen(l, vy ? Va.size : 12); if (fo) nx = 's:' + id[1] + ':' + fo;
  }
  if (p.kind === 'r') { var sr = Si.solved(id[1], +id[2]); first = sr.first; got += 2; notes = notes.concat(sr.notes); if (sr.next) nx = 'r:' + id[1] + ':' + sr.next; Si.set(id[1]); }
  if (p.kind === 'w') { var lr = La.solved(+id[1], +id[2]); first = lr.first; got += 2; notes = notes.concat(lr.notes); if (lr.next) nx = 'w:' + id[1] + ':' + lr.next; }
  if (!first) got = 0; else { if (flaw) got++; if (g.x) { got += 2; S.feat.expert = (S.feat.expert || 0) + 1; } }
  var w = week(); if (first) { w.n++; if (w.n === 10) { got += 5; hints += 2; notes.push('Weekly trek finished'); } }
  S.mallow += got; S.hints += hints; S.st.solved++; if (flaw) S.st.flawless++;
  var bk = g.n + p.d + (p.rule ? 'r' : ''), b = S.best[bk], rec = !b || g.time < b.b; if (!b) S.best[bk] = { b: g.time, s: g.time, c: 1 }; else { b.b = Math.min(b.b, g.time); b.s += g.time; b.c++; } if (rec && b) notes.push('Fastest ' + size(p) + ' yet');
  if (p.kind === 'd' && id[1] === t && first) { var rk = On.rank('t'); if (rk) notes.push(rk); }
  save(); snd('win'); $('.board').classList.add('won'); celebrate(); setTimeout(Ex.check, 3000);
  setTimeout(function () {
    if (G !== g) return;
    var gain = [got ? '+' + got + ' ' + MALLOW : '', hints ? '+' + hints + ' hints' : ''].filter(Boolean).join(' &nbsp; ');
    sheet('<div class="center" style="display:flex;flex-direction:column;gap:10px"><h2>' + (flaw ? 'Not a peg out of place' : 'Camp is set') + '</h2><div class="big">' + fmt(g.time) + '</div><p class="soft">' + p.title + ', ' + size(p) + ', ' + ((g.x ? 'Expert, ' : '') + (g.free && !g.x ? 'no lives' : g.miss ? g.miss + ' mistake' + (g.miss > 1 ? 's' : '') : 'no mistakes')) + (g.used ? ', ' + g.used + ' hint' + (g.used > 1 ? 's' : '') : '') + '</p>' + (notes.length ? '<p><b>' + notes.join('. ') + '.</b></p>' : '') + (gain ? '<p class="purse">' + gain + '</p>' : '') + '</div>' +
      (nx ? '<button class="btn main" data-a="next">' + (back ? back === t ? 'Play today’s daily' : 'Play ' + nice(back) + '<small>' + 'You haven’t solved this one' + '</small>' : 'Next board') + '</button>' : '') + '<div class="btns"><button class="btn" data-a="share">' + IC.share + 'Challenge</button><button class="btn" data-a="home">Back to camp</button></div>',
      { next: function () { hide(); play(nx); }, home: function () { hide(); show('camp'); }, share: function () { share(g); } }, null, function () { hide(); show('camp'); });
  }, 1900);
}
function send(t) {
  if (N) return N.share(t); if (navigator.share) return navigator.share({ text: t }).catch(function () {});
  if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast('Copied. Paste it in a message.'); }, function () { toast('Couldn’t copy the challenge.'); });
}
function tellGame() { send(Ex.invite()); } // just the game: no group, no invite
function share(g) { send(F.dareText(g)); }
var fxRun = 0;
function celebrate() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var cv = $('#fx'), x = cv.getContext('2d'), k = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, f = FX[S.use.fx], ps = [], t0 = performance.now(), me = ++fxRun;
  cv.width = W * k; cv.height = H * k; x.scale(k, k);
  for (var i = 0; i < 80; i++) ps.push({ x: Math.random() * W, y: f.rise > 0 ? H * (.35 + Math.random() * .75) : -Math.random() * H * .7, r: 2.5 + Math.random() * 4.5, c: f.col[i % f.col.length], p: Math.random() * 6.3, v: .6 + Math.random() * .8 });
  if (f.burst) { ps = []; for (var q = 0; q < 6; q++) { var bx = W * (.15 + Math.random() * .7), by = H * (.12 + Math.random() * .35), bc = f.col[q % f.col.length]; for (i = 0; i < 34; i++) { var an = i / 34 * 6.283, sp = (70 + Math.random() * 60) * (i % 2 ? 1 : .6); ps.push({ x: bx, y: by, bx: bx, by: by, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, d: q * .5, c: bc, r: 2.6 }); } } }
  (function go(t) {
    var a = (t - t0) / 1000; x.clearRect(0, 0, W, H); if (a > 4.2 || me !== fxRun) return;
    ps.forEach(function (p) {
      if (f.burst) { var b = a - p.d; if (b < 0 || b > 1.6) return; var o = 1 - Math.exp(-b * 2.6); x.globalAlpha = Math.max(0, 1 - b / 1.6); x.fillStyle = p.c; x.beginPath(); x.arc(p.bx + p.vx * o * 1.3, p.by + p.vy * o * 1.3 + b * b * 34, p.r, 0, 7); x.fill(); x.globalAlpha *= .3; x.beginPath(); x.arc(p.bx + p.vx * o * 1.3, p.by + p.vy * o * 1.3 + b * b * 34, p.r * 2.8, 0, 7); x.fill(); return; }
      p.y -= f.rise * p.v; p.x += Math.sin(a * 2 + p.p) * .9; x.globalAlpha = Math.max(0, Math.min(1, a * 3, (4.2 - a) * 1.2) * (f.glow ? .55 + .45 * Math.sin(a * 5 + p.p) : .95));
      x.fillStyle = x.strokeStyle = p.c; x.beginPath();
      if (f.bit) { x.save(); x.translate(p.x, p.y); x.rotate(a * 4 * p.v + p.p); x.fillRect(-p.r, -p.r * .5 * Math.abs(Math.cos(a * 5 + p.p)) - 1, p.r * 2, p.r * Math.abs(Math.cos(a * 5 + p.p)) + 2); x.restore(); return; }
      if (f.heart) { var hr = p.r * 1.7; x.moveTo(p.x, p.y + hr); x.bezierCurveTo(p.x - hr * 2, p.y - hr * .4, p.x - hr * .9, p.y - hr * 1.6, p.x, p.y - hr * .5); x.bezierCurveTo(p.x + hr * .9, p.y - hr * 1.6, p.x + hr * 2, p.y - hr * .4, p.x, p.y + hr); }
      else if (f.leaf) x.ellipse(p.x, p.y, p.r * 1.9, p.r, a * 2 + p.p, 0, 7); else x.arc(p.x, p.y, f.ring ? p.r * 2.4 : p.r, 0, 7);
      if (f.ring) { x.lineWidth = 1.5; x.stroke(); } else x.fill();
      if (f.glow) { x.globalAlpha *= .25; x.beginPath(); x.arc(p.x, p.y, p.r * 3, 0, 7); x.fill(); }
    });
    requestAnimationFrame(go);
  })(t0);
}

/* ---------- lifecycle ---------- */
function leave() { if (G) { keep(); G = null; fxRun++; } }
setInterval(function () { if (G && !G.over && (veil.hidden || G.race) && !document.hidden) { G.time++; if (G.race && G.race.q) { if (!veil.hidden && !G.race.team) return; Q.tick(); if (G) $('.clock').textContent = Q.clock(G); return; } if (G.race) F.strip(); if (S.set.timer || G.race) $('.clock').textContent = fmt(G.time); if (G.time % 10 === 0) keep(); } }, 1000);
document.addEventListener('visibilitychange', function () { if (document.hidden && G) keep(); if (!document.hidden && !G && !F.D && !Mo.E && veil.hidden) show(view); });
document.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 'z' && G && !G.hint && veil.hidden) { e.preventDefault(); undo(); } if (e.key === 'Escape') window.onBack(); });
document.addEventListener('pointerdown', function once() { document.removeEventListener('pointerdown', once); music(); });
window.onTheme = function () { theme(); if (!G && !F.D && veil.hidden) show(view); };
window.onShared = function () { var t = (N && N.shared && N.shared()) || window.LINK; window.LINK = ''; if (t) { if (/CAMP\./.test(t)) On.join(t); else F.openCode(t); } }; // a challenge arrived through Share
window.onBack = function () { // called by Android's back button; false = leave the app
  if (Dr.on) return true; if (document.querySelector("#emotray")) { Emo.close(); return true; }
  if (Q.cut) { Q.cut(); return true; }
  if (Tut.back()) return true;
  if (!veil.hidden) { sheetBack && sheetBack(); return true; }
  if (G) { if (G.hint) endHint(); else quit(); return true; }
  if (F.D || Mo.E) { Mo.close(); show('family'); return true; }
  if (view === 'group' || view === 'players') { show('family'); return true; }
  if (view === 'land' || (view === 'valley' && S.map.own)) { show('atlas'); return true; }
  if (view !== 'camp') { show('camp'); return true; }
  return false;
};
window.TENTATIVE = { get La() { return La; }, get Dr() { return Dr; }, raced: function () { Dr.raced(); }, bind: bind, esc: esc, toast: toast, snd: snd, save: save, idle: function () { return !G && !F.D && !F.LK && !Mo.E && veil.hidden && !Q.cut && !Tut.on && !Dr.on; }, get S() { return S; }, get R() { return R; }, get F() { return F; }, stage: stage, get Ex() { return Ex; }, get On() { return On; }, get Mo() { return Mo; }, get Tr() { return Tr; }, get Tut() { return Tut; }, get Ba() { return Ba; }, get Au() { return Au; }, get Q() { return Q; }, get G() { return G; }, play: play, show: show, puzzle: puzzle, find: find, make: make, event: event, hide: hide };
var F = Family({ freebie: function (n) { freebie(n); }, raced: function () { Dr.raced(); },
  N: N, sheet: sheet, hide: hide, close: function () { if (sheetClose) sheetClose(); }, toast: toast, bind: bind, esc: esc, fmt: fmt, DNAME: DNAME, img: img, get XSVG() { return cross(); }, RAW: RAW, get R() { return R; }, get S() { return S; }, get G() { return G; }, view: function () { return view; },
  fresh: fresh, use: function (s) { S = s; if (Q) Q.reset(); theme(); music(); if (On) On.sync(); }, save: save, show: show, play: play, puzzle: puzzle, size: size, nextLevel: nextLevel, tents: tents, look: look, snd: snd, celebrate: celebrate, countCamp: countCamp, stage: stage, monday: monday, today: today, home: function () { return Ex.HOME; }, answer: function (f, c) { return On.answer(f, c); }, online: function () { return On.people(); }, groupPage: function () { show('group'); }, connect: function (f, q) { On.connect(f, q); }, send: send, get Q() { return Q; }, adopt: function (o) { R = o; S = fresh(); R.people.forEach(function (p) { p.s = fill(p.s); if (p.id === R.cur) S = p.s; }); R.ver = GAME.number; save(); theme(); show('camp'); },
  enter: enter
});
function enter() { if (G) leave(); F.D = null; nav.hidden = true; document.body.className = 'playing'; Skies.set(S.use.sky, isNight()); }
var Mo = More({ esc: esc, fmt: fmt, img: img, sheet: sheet, hide: hide, toast: toast, bind: bind, snd: snd, save: save, show: show, play: play, celebrate: celebrate, send: send, look: look, stage: stage, monday: monday, bosses: function () { return Q.BOSSES.length; }, DNAME: DNAME, F: F, enter: enter, home: function () { return Ex.HOME; }, get S() { return S; } });
var Ba = Bash({ img: img, esc: esc, sheet: sheet, hide: hide, snd: snd, save: save, toast: toast, show: show, open: openEvent, celebrate: celebrate, pic: function (k, j) { return Sh.pic(k, j); }, name: function () { return F.me() ? F.me().name : ''; }, idle: function () { return view === 'camp' && TENTATIVE.idle(); }, atCamp: function () { return view === 'camp' && !G; }, busy: function () { return !!G || !TENTATIVE.idle(); }, refresh: function () { show(view === 'season' ? 'season' : 'camp'); }, get S() { return S; } });
var Si = Sides({ sheet: sheet, hide: hide, img: img, save: save, puzzle: puzzle, size: size, DNAME: DNAME, show: function (v) { show(v); }, pic: function (k, j) { return Sh.pic(k, j); }, get XSVG() { return cross(); }, get S() { return S; } });
var La = Lands({ img: img, snd: snd, save: save, toast: toast, celebrate: celebrate, DNAME: DNAME, show: function (v) { show(v); }, pic: function (k, j) { return Sh.pic(k, j); }, get S() { return S; }, get R() { return R; } });
var Va = Valley({ more: function () { return La.card(); }, img: img, snd: snd, save: save, toast: toast, celebrate: celebrate, puzzle: puzzle, DNAME: DNAME, show: function (v) { show(v); }, pic: function (k, j) { return Sh.pic(k, j); }, get S() { return S; } });
var Dr = Drops({ map: Va, img: img, sheet: sheet, hide: hide, toast: toast, snd: snd, save: save, bind: bind, today: today, pic: function (k, j) { return Sh.pic(k, j); }, use: function (k, j) { Sh.wear(k, j); }, refresh: function () { if (!G) show(view); }, get S() { return S; } });
var Sh = Shop({ mapcard: function () { return Va.card(); }, dropcard: function () { return Dr.card(); }, theme: theme, boss: function (k) { return Q.name(k); }, esc: esc, img: img, sheet: sheet, hide: hide, toast: toast, snd: snd, save: save, celebrate: celebrate, purse: purse, top: top, look: look, puzzle: puzzle, F: F, buyHint: buyHint, HINTCOST: HINTCOST, re: re, get S() { return S; } });
var Tr = Train({ img: img, sheet: sheet, hide: hide, snd: snd, save: save, show: show, play: play, celebrate: celebrate, find: find, foot: foot, RAW: RAW, redraw: function () { drawAll(); hud(); }, get G() { return G; }, get S() { return S; } });
var Tut = Tutorial({ find: find, img: img, esc: esc, sheet: sheet, hide: hide, snd: snd, save: save, show: show, play: play, celebrate: celebrate, hint: hint, say: say, foot: foot, RAW: RAW, level: nextLevel, name: function () { return F.me() ? F.me().name : ''; }, idle: function () { return TENTATIVE.idle(); }, atCamp: function () { return view === 'camp'; }, redraw: function () { drawAll(); hud(); }, get G() { return G; }, get S() { return S; } });
var On = Online({
  goalBox: Mo.goalBox, get Q() { return Q; }, N: N, F: F, esc: esc, fmt: fmt, img: img, sheet: sheet, hide: hide, toast: toast, snd: snd, save: save, show: show, size: size, send: send, stage: stage, monday: monday, today: today, home: function () { return Ex.HOME; }, dev: function () { return F.dev(); },
  idle: function () { return !G && !F.D && !F.LK && !Mo.E && veil.hidden && !Q.cut && !Tut.on; }, atCamp: function () { return view === 'camp'; }, view: function () { return view; }, refresh: function () { if (!G && !Mo.E && view === 'camp' && veil.hidden && !F.D && !Q.cut) { var c = $('.cmp'); if (c) c.outerHTML = On.compare() || '<i class="cmp"></i>'; } if (!G && !Mo.E && !F.D && (view === 'family' || view === 'group') && !F.LK && !Q.cut) re(); },
  get G() { return G; }, get S() { return S; }, get R() { return R; }
});
var Ex = Extras({ idle: function () { return view === 'camp' && !G && !F.D && veil.hidden && !Q.cut && !Tut.on; }, key: today, N: N, esc: esc, img: img, snd: snd, save: save, toast: toast, sheet: sheet, hide: hide, close: function () { if (sheetClose) sheetClose(); }, F: F, get S() { return S; }, get R() { return R; } });
var Q = Quest({ pic: function (k, j) { return Sh.pic(k, j); }, idle: function () { return view === 'camp' && TENTATIVE.idle(); }, atCamp: function () { return view === 'camp' && !G; },
  win: win, music: music, monday: monday, F: F, home: function () { return Ex.HOME; }, send: send, answer: function (f, c) { return On.answer(f, c); }, sendDare: function (t, c) { return On.sendDare(t, c); }, challenge: function (c, w, t) { On.challenge(c, w, t); }, champs: function (k) { return On.champs(k); }, img: img, esc: esc, fmt: fmt, sheet: sheet, hide: hide, toast: toast, snd: snd, talk: function (b, t) { Au.say(b, t); }, hush: function () { Au.hush(); }, voice: function (b) { if (S.set.voice) Au.voice(b); }, paint: function () { G.paint(); drawAll(); }, celebrate: celebrate, countCamp: countCamp, stage: stage, save: save, show: show, play: play, RAW: RAW, tents: tents, say: say, foot: foot, redraw: function () { drawAll(); hud(); },
  get G() { return G; }, get S() { return S; }, get R() { return R; }
});
window.SIDES = Si; theme(); show('camp');
if (!F.me()) { R.ver = GAME.number; F.person(null, null); } else if (!Ex.news()) F.mail();
window.onShared(); On.sync();
if (N && N.ready) N.ready();
})();
