/* Tentative – family players, notes, and the three kinds of race. Loaded before app.js, which passes in its tools as X. */
window.Family = function (X) {
'use strict';
var N = X.N, sheet = X.sheet, hide = X.hide, toast = X.toast, esc = X.esc, fmt = X.fmt, DNAME = X.DNAME, app = document.querySelector('#app');
function R() { return X.R; }
function me() { return R().people.filter(function (p) { return p.id === R().cur; })[0]; }
function $(s) { return document.querySelector(s); }

/* ---------- players ---------- */
var BAD = /[\u0000-\u001f<>]/g;
function clean(t, n) { return String(t === undefined || t === null ? '' : t).replace(BAD, '').trim().slice(0, n); }
function person(p, then) { // add or edit a player
  var first = !R().people.length, join = !p && !window.TL_QUIET, both = false, hat = p && p.who.split('+')[1] ? '+' + p.who.split('+')[1] : '', who = p ? p.who.split('+')[0] : WHO.filter(function (w) { return !R().people.some(function (x) { return x.who.split('+')[0] === w; }); })[0] || 'bear', kid = false;
  function faces() { var l = p && p.s.own && p.s.own.who || WHO; if (l.indexOf(who) < 0) l = [who].concat(l); return l.map(function (w) { return '<button data-a="w ' + w + '" class="' + (w === who ? 'on' : '') + '" aria-label="' + esc((ANIMALS[w] || ANIMALS.bear).name) + '" aria-pressed="' + (w === who) + '">' + face(w) + '</button>'; }).join(''); }
  sheet('<h2>' + (p ? 'Your player' : first ? 'Who’s camping?' : 'New camper') + '</h2>' + (first && !p ? '<p class="soft">Pick an animal and a name. You can add the rest of the family later, each with their own progress.</p>' : '') + '<div class="faces">' + faces() + '</div>' + (p ? '<button class="btn" data-a="more">Get more animals</button>' : '') + '<label class="field-in">Name<input id="pn" maxlength="14" autocomplete="off" value="' + esc(p ? p.name : '') + '"></label>' +
    (p ? '' : '<button class="set" role="switch" aria-checked="false" data-a="kid"><span>Little camper<small>No lives to lose. Good for kids learning the rules.</small></span><i class="tog"></i></button>') + (join ? '<p class="soft small">Connect to compare scores and race friends and family. Anyone with the game can see this name, animal and scores, so use a nickname. Kids, ask a parent first.</p><button class="btn main" data-a="both">' + (first ? 'Set up camp and connect' : 'Add and connect') + '</button>' : '') + '<button class="btn' + (join ? '' : ' main') + '" data-a="ok">' + (p ? 'Save' : join ? (first ? 'Set up camp, stay offline' : 'Add, stay offline') : 'Set up camp') + '</button>' + (first || p ? '' : '<button class="btn" data-a="no">Cancel</button>'),
    { more: function () { hide(); X.show('shop'); }, w: function (w) { who = w; $('.faces').innerHTML = faces(); }, kid: function (_, b) { kid = !kid; b.setAttribute('aria-checked', kid); }, no: hide,
      both: function () { both = true; this.ok(); both = false; },
      ok: function () {
        var n = clean($('#pn').value, 14); if (!n) { toast('Add a name first.'); return $('#pn').focus(); }
        if (R().people.some(function (x) { return x !== p && x.name.toLowerCase() === n.toLowerCase(); })) return toast('Someone here already uses that name.');
        if (p) { p.name = n; p.who = who + hat; }
        else { p = { id: R().next++, name: n, who: who, s: first ? X.S : X.fresh() }; if (kid) p.s.set.nolives = true; R().people.push(p); R().cur = p.id; X.use(p.s); }
        X.save(); hide(); if (join) { if (both) X.connect(null, true); else { X.S.circle = 2; X.save(); } } if (then) then(both); else X.show(first ? 'camp' : 'family');
      } }, null, first ? function () { toast('Add a name to start.'); } : hide);
}
function pick(id) {
  if (id === R().cur) return person(me());
  R().cur = id; X.use(me().s); X.save(); X.show('family'); if (R().fam.notes.some(function (n) { return n.to === id; })) mail(); else toast('Hi, ' + me().name + '!');
}
function mail() { // notes left by family
  var m = me(), f = R().fam, mine = m ? f.notes.filter(function (n) { return n.to === m.id; }) : []; if (!mine.length) return;
  sheet('<h2>' + (mine.length > 1 ? 'Notes for you' : 'A note for you') + '</h2>' + mine.map(function (n) { return '<div class="note">' + face(n.who) + '<p>' + esc(n.text) + '<small>' + esc(n.name) + '</small></p></div>'; }).join('') + '<button class="btn main" data-a="x">Thanks!</button>', { x: function () { X.close(); } }, function () { f.notes = f.notes.filter(function (n) { return n.to !== m.id; }); X.save(); if (!X.G && !D) X.show(X.view()); });
}
function note() {
  var others = R().people.filter(function (p) { return p.id !== R().cur; }), to = others[0].id;
  function row() { return others.map(function (p) { return '<button data-a="to ' + p.id + '" class="' + (p.id === to ? 'on' : '') + '" aria-pressed="' + (p.id === to) + '">' + face(p.who) + esc(p.name) + '</button>'; }).join(''); }
  sheet('<h2>Leave a note</h2><p class="soft">They’ll see it the next time they play on this phone.</p><div class="people">' + row() + '</div><label class="field-in">Note<input id="nt" maxlength="120" autocomplete="off"></label><button class="btn main" data-a="ok">Leave it</button><button class="btn" data-a="no">Cancel</button>',
    { to: function (i) { to = +i; $('#sheet .people').innerHTML = row(); }, no: hide, ok: function () { var t = clean($('#nt').value, 120); if (!t) return toast('Write something first.'); R().fam.notes.push({ to: to, name: me().name, who: me().who, text: t }); X.save(); hide(); X.show('family'); toast('Note left.'); } });
}
function record(name, who, won) { // race record, per player on this phone
  var k = R().cur + '|' + name, r = R().fam.rivals, x = r[k] = r[k] || { name: me().name, vs: name, who: who, w: 0, l: 0 }; x.name = me().name; x.who = who; if (won) x.w++; else x.l++;
  if (won) X.S.mallow += 2; X.save();
}

/* ---------- anywhere: challenges sent as text ---------- */
function b64(s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function sum(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 46649; return ('00' + h.toString(36)).slice(-3); }
function encode(o) { var b = b64(JSON.stringify(o)); return 'TENT.' + b + '.' + sum(b); }
function decode(text) {
  var m = /TENT\.([\w-]+)\.([0-9a-z]{3})/.exec(text || ''); if (!m || sum(m[1]) !== m[2]) return null;
  try {
    var a = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')))));
    var o = { id: String(a[0]), name: clean(a[1], 14), who: okWho(a[2]), t: Math.max(1, a[3] | 0), sp: (a[4] || []).slice(0, 12).map(function (x) { return x | 0; }), re: a[5] ? { name: clean(a[5][0], 14), t: a[5][1] | 0 } : null };
    if (!o.name || !valid(o.id)) return null; return o;
  } catch (e) { return null; }
}
function own(str, n) { // a homemade board from someone else: check it before trusting it
  var reg = str.split('').map(function (c) { return c.charCodeAt(0) - 97; }); if (Math.max.apply(null, reg) !== n - 1) return false; for (var g = 0; g < n; g++) if (reg.indexOf(g) < 0) return false; return Logic.solve(reg, n, 2).length === 1;
}
function valid(id) {
  var a = id.split(':'), n = +a[a.length - 1];
  if (a[0] === 'r') return a.length === 3 && SIDES.has(a[1], n);
  if (a[0] === 'w') return a.length === 3 && TENTATIVE.La.has(+a[1], n);
  if (a[0] === 't') return a.length === 2 && n >= 1 && n <= LEVELS.trail.length && n % 1 === 0;
  if (a[0] === 'd') return a.length === 2 && /^\d{4}-\d\d-\d\d$/.test(a[1]) && a[1] >= '2026-01-05';
  if (a[0] === 's') return a.length === 3 && /^\d{4}_(winter|spring|summer|autumn)$/.test(a[1]) && n >= 1 && n <= 12 && n % 1 === 0;
  if (a[0] === 'u') { var b = a[1] || '', z = Math.sqrt(b.length - 1); return a.length === 2 && /^[ENHU][a-g]+$/.test(b) && z % 1 === 0 && z >= 5 && z <= 7 && own(b.slice(1), z); }
  if (a[0] === 'g') return !!X.Q.gameOf(id);
  return a[0] === 'e' && a.length === 3 && /^[ENHU]$/.test(a[1]) && n >= 1 && n < 1e6 && n % 1 === 0;
}
function total(g) { return g.time + (g.race ? 0 : g.miss * 15 + g.used * 30); } // races already add their penalties to the clock
function dareText(g) {
  var m = me(), t = total(g), re = g.race && g.race.o;
  return (re ? m.name + (t < re.t ? ' beat ' + re.name + ': ' : ' answered ' + re.name + ': ') : '⛺ ' + m.name + ' dares you: ') + g.p.title + ', ' + X.size(g.p) + ' in ' + fmt(t) + '.' + (re ? '' : ' Can you beat it?') + '\nTap to play:\n' + X.home() + '#' + encode([g.id, m.name, m.who, t, g.sp.map(function (x) { return Math.round(x * t / Math.max(1, g.time)); })].concat(re ? [[re.name, re.t]] : []));
}
function dare() {
  var all = Object.keys(X.S.last || {}).map(function (k) { return X.S.last[k]; }).sort(function (a, b) { return b.at - a.at; });
  if (!all.length) return sheet('<h2>Solve one first</h2><p class="soft">Finish any board, then send it from here. They get the same board and race your time.</p><div class="btns"><button class="btn" data-a="x">Close</button><button class="btn main" data-a="go">Play a board</button></div>', { x: hide, go: function () { hide(); X.play('t:' + X.nextLevel()); } });
  sheet('<h2>Send a challenge</h2><button class="btn main" data-a="clock">Play a timed game</button><p class="soft">Or pick a board you’ve solved. Mistakes add 15 seconds and hints add 30.</p>' + all.map(function (g, i) { return '<button class="item" data-a="s ' + i + '"><span class="sp"><h3>' + g.p.title + '</h3><span class="soft small">' + X.size(g.p) + '</span></span><b>' + fmt(total(g)) + '</b></button>'; }).join('') + '<button class="btn" data-a="x">Close</button>', { x: hide, clock: function () { hide(); X.show('clock'); }, s: function (i) { X.send(dareText(all[i])); } });
}
function openCode(text) {
  function go(t) {
    var o = decode(t); if (!o) return toast(/TENT\./.test(t) ? 'That code is incomplete. Copy the whole message.' : 'No challenge found. Copy the whole message first.');
    hide(); if (!me()) return person(null, function () { dared(o); }); dared(o);
  }
  if (typeof text === 'string') return go(text);
  sheet('<h2>Open a challenge</h2><p class="soft">Copy the message you were sent, then paste it here.</p>' + (N ? '<button class="btn main" data-a="paste">Paste from clipboard</button>' : '') + '<label class="field-in">Or paste it yourself<textarea id="dc" rows="3"></textarea></label><div class="btns"><button class="btn" data-a="x">Close</button><button class="btn" data-a="ok">Open</button></div>',
    { x: hide, paste: function () { go(N.paste()); }, ok: function () { go($('#dc').value); } });
}
function settle(id, o, won) { var key = id + '|' + o.name + '|' + o.t; if (!R().fam.duels[key]) { R().fam.duels[key] = 1; record(o.name, o.who, won); } }
function openDare(code, from) { var o = decode(code); if (!o) return; o.from = from; dared(o); }
function dareCode(g) { var m = me(), t = total(g), re = g.race && g.race.o; return encode([g.id, m.name, m.who, t, g.sp.map(function (x) { return Math.round(x * t / Math.max(1, g.time)); })].concat(re ? [[re.name, re.t]] : [])); }
function lastSolved() { return Object.keys(X.S.last || {}).map(function (k) { return X.S.last[k]; }).sort(function (a, b) { return b.at - a.at; }); }
function versus(a, b) { return '<div class="versus"><div>' + face(a.who) + '<b>' + esc(a.name) + '</b><span>' + a.t + '</span></div><i>vs</i><div>' + face(b.who) + '<b>' + esc(b.name) + '</b><span>' + b.t + '</span></div></div>'; }
function dared(o) {
  var m = me(), gm = X.Q.gameOf(o.id); function sc(t) { return gm ? X.Q.shows(gm.k, t - 1) : fmt(t); }
  if (o.re) { // an answer to a challenge you sent
    var won = gm ? !X.Q.better(gm.k, o.t, o.re.t) : o.re.t <= o.t, key = [o.id, o.name, o.t, o.re.t].join('|'), f = R().fam;
    if (!f.duels[key]) { f.duels[key] = 1; record(o.name, o.who, won); }
    return sheet('<div class="center col"><h2>' + (won ? 'You held on!' : esc(o.name) + ' beat you') + '</h2>' + versus({ who: m.who, name: o.re.name, t: sc(o.re.t) }, { who: o.who, name: o.name, t: sc(o.t) }) + '</div><div class="btns"><button class="btn" data-a="x">Close</button><button class="btn main" data-a="again">Send another</button></div>', { x: function () { hide(); X.show('family'); }, again: function () { if (gm) { hide(); return X.show('clock'); } if (o.from) { hide(); X.show('family'); } else dare(); } });
  }
  if (gm) return sheet('<div class="center col">' + face(o.who, 'huge') + '<h2>' + esc(o.name) + ' challenged you</h2><p class="soft"><b>' + X.Q.GAMES[gm.k].name + '.</b> ' + X.Q.GAMES[gm.k].what + '</p><p class="soft">Same boards for you. Beat <b>' + sc(o.t) + '</b>.</p></div><button class="btn main" data-a="go">Start</button><button class="btn" data-a="x">Not now</button>', { x: hide, go: function () { hide(); X.Q.game(gm.k, o, null, gm.seed); } });
  var p = o.id[0] === 'e' ? { title: 'Backcountry ' + o.id.split(':')[2], d: o.id.split(':')[1] } : X.puzzle(o.id);
  sheet('<div class="center col">' + face(o.who, 'huge') + '<h2>' + esc(o.name) + ' challenged you</h2><p class="soft">' + p.title + ', ' + (p.n ? X.size(p) : DNAME[p.d]) + '. Beat <b>' + fmt(o.t) + '</b>. Each mistake adds 15 seconds.</p></div><button class="btn main" data-a="go">Start</button><button class="btn" data-a="x">Not now</button>', { x: hide, go: function () { hide(); X.play(o.id, { kind: 'dare', o: o }); } });
}

/* ---------- strip above the board during a race ---------- */
function strip() {
  var el = $('.field'), G = X.G; if (!el || !G || (G.race && (G.race.q || G.race.kind === 'lesson'))) return; var ru = G.p.rule ? SIDES.strip(G.p.rule) : ''; if (!G.race || !/dare|wifi/.test(G.race.kind)) { if (el._r !== ru) { el._r = ru; el.innerHTML = ru; } return; }
  var mine = X.tents().length, m = me(), ps = [{ who: m.who, name: m.name, c: mine, me: 1 }];
  if (G.race.kind === 'dare') { var o = G.race.o; ps.push({ who: o.who, name: o.name, c: o.sp.length ? o.sp.filter(function (t) { return t <= G.time; }).length : Math.min(G.n, Math.floor(G.time / o.t * G.n)) }); if (G.time >= o.t) ps[1].c = G.n; }
  else if (LK) Object.keys(LK.players).forEach(function (k) { if (+k !== LK.me) ps.push(LK.players[k]); });
  if (el.children.length !== ps.length) el.innerHTML = ps.map(function () { return '<div class="runner"><span class="track"><i></i></span></div>'; }).join('');
  ps.forEach(function (p, i) { var e = el.children[i], k = p.who + p.name; if (e._k !== k) { e._k = k; e.innerHTML = '<span class="nm">' + esc(p.me ? 'You' : p.name) + '</span><span class="track"><i></i>' + face(p.who) + '</span>'; } e.querySelector('i').style.width = e.querySelector('.face').style.left = Math.min(1, p.c / G.n) * 100 + '%'; });
}
function raceWin(g) {
  X.S.st.solved++; if (!g.miss) X.S.st.flawless++; X.countCamp(); X.save(); X.snd('win'); $('.board').classList.add('won'); X.celebrate();
  if (g.race.kind === 'wifi') return finished(g);
  var o = g.race.o, m = me(), t = total(g), won = t < o.t, key = g.id + '|' + o.name + '|' + o.t;
  if (!R().fam.duels[key]) { R().fam.duels[key] = 1; record(o.name, o.who, won); }
  if (o.from) X.answer(o.from, dareCode(g));
  setTimeout(function () {
    if (X.G !== g) return;
    sheet('<div class="center col"><h2>' + (won ? 'You beat ' + esc(o.name) + '!' : esc(o.name) + ' keeps the lead') + '</h2>' + versus({ who: m.who, name: m.name, t: fmt(t) }, { who: o.who, name: o.name, t: fmt(o.t) }) + '</div>' + (o.from ? '' : '<button class="btn main" data-a="s">' + IC.share + 'Send your result back</button>') + '<div class="btns"><button class="btn" data-a="r">Try again</button><button class="btn" data-a="x">Done</button></div>',
      { s: function () { X.send(dareText(g)); }, r: function () { hide(); X.play(g.id, g.race); }, x: function () { hide(); X.show('family'); } }, null, function () { hide(); X.show('family'); });
  }, 1900);
}

/* ---------- one camp across phones ----------
   Each phone counts only its own boards. Phones that agreed to share swap those counts, plus names and rankings, over the race link. */
function mineEntry() {
  var f = R().fam; if (!f.dev) { f.dev = rid(); X.save(); }
  return { k: 'camp', dev: f.dev, n: f.solved, at: Date.now(), p: R().people.slice(0, 8).map(function (p) { var d = p.s.daily[X.today()]; return { n: p.name, w: p.who, k: p.s.week.k, c: p.s.week.n, d: d ? X.today() : '', t: d ? d.t + d.m * 15 : 0, bk: (p.s.weekly || {}).k || '', bt: (p.s.weekly || {}).t || 0, bs: (p.s.weekly || {}).soft || 0 }; }) };
}
function rid() { return Math.random().toString(36).slice(2, 8) + Date.now().toString(36); }
function away() { var o = R().fam.others || {}; return [].concat.apply([], Object.keys(o).map(function (k) { return o[k].p; })).concat(X.online()); }
function dev() { var f = R().fam; if (!f.dev) { f.dev = rid(); X.save(true); } return f.dev; }
function store(o) { // newest copy of another phone's entry wins; true if it was news
  var f = R().fam, dev = clean(o.dev, 24), n = Math.max(0, Math.min(1e6, o.n | 0)), at = Math.min(Date.now() + 864e5, +o.at || 0); if (!dev || dev === f.dev || !Array.isArray(o.p)) return false;
  f.others = f.others || {}; var old = f.others[dev]; if (old ? old.at >= at : Object.keys(f.others).length >= 12) return false;
  var was = X.stage(); f.others[dev] = { n: Math.max(n, old ? old.n : 0), at: at, p: o.p.slice(0, 8).map(function (p) { p = p || {}; return { name: clean(p.n, 14) || 'Camper', who: okWho(p.w), k: clean(p.k, 10), c: Math.max(0, Math.min(9999, p.c | 0)), d: clean(p.d, 10), t: Math.max(0, p.t | 0), bk: clean(p.bk, 10), bt: Math.max(0, p.bt | 0), bs: p.bs ? 1 : 0 }; }) };
  X.save(); if (X.stage() > was) toast(CAMP[X.stage()][1] + ' arrived at your camp'); return true;
}
function entries() { var o = R().fam.others || {}; return [mineEntry()].concat(Object.keys(o).map(function (k) { return { k: 'camp', dev: k, n: o[k].n, at: o[k].at, p: o[k].p.map(function (p) { return { n: p.name, w: p.who, k: p.k, c: p.c, d: p.d, t: p.t, bk: p.bk, bt: p.bt, bs: p.bs }; }) }; })); }
function to(id, o) { if (W && W.sendTo) W.sendTo(id, JSON.stringify(o)); }
function swap(id) { entries().forEach(function (e) { if (LK.role === 'host') to(id, e); else tell(e); }); } // only ever to phones in the same camp
function spread() { if (LK && LK.role === 'host') Object.keys(LK.kin).forEach(function (id) { swap(+id); }); }
function invite() { var f = R().fam; if (!f.id) { f.id = rid(); X.save(); } tell({ k: 'invite', n: me().name }); toast('Asked the other phones.'); }
function invited(name) {
  if (R().fam.id && LK.kin[0]) return; LK.view = 'ask';
  sheet('<h2>Share one family camp?</h2><p class="soft">' + esc(name) + ' wants your phones to build one camp together. Boards solved on either phone will count. You’ll see each other’s names, daily times and weekly totals.</p><button class="btn main" data-a="yes">Share camp</button><button class="btn" data-a="no">No thanks</button>', { yes: function () { tell({ k: 'join' }); lobby(); }, no: function () { lobby(); } }, null, function () { lobby(); });
}
function unshare() {
  sheet('<h2>Stop sharing camp?</h2><p class="soft">Your camp goes back to boards solved on this phone. Other phones keep what they already have.</p><div class="btns"><button class="btn" data-a="no">Keep sharing</button><button class="btn main" data-a="yes">Stop</button></div>', { no: hide, yes: function () { var f = R().fam; f.id = ''; f.others = {}; X.save(); hide(); X.show('family'); } });
}

/* ---------- same Wi-Fi: live races ---------- */
var LK = null; // {role, me, code, players:{id:{name,who,c,done,t}}, state:'lobby'|'race', n, order}
function wifi() {
  if (!N || !N.host) return toast('Wi-Fi races work in the Android app.');
  sheet('<h2>Race on Wi-Fi</h2><p class="soft">Everyone needs the app and the same Wi-Fi or hotspot. It doesn’t use the internet.</p><button class="btn main" data-a="host">Start a race</button><label class="field-in">Or join with a race number<input id="rc" inputmode="numeric" maxlength="5" autocomplete="off"></label><div class="btns"><button class="btn" data-a="x">Close</button><button class="btn" data-a="join">Join</button></div>',
    { x: hide, host: function () { start('host'); N.host(); }, join: function () { var c = $('#rc').value.replace(/\D/g, ''); if (c.length !== 5) return toast('The race number has 5 digits.'); start('guest'); N.join(c); } });
}
function start(role) { var m = me(); LK = { role: role, me: role === 'host' ? 0 : -1, code: '', players: {}, state: 'lobby', d: 'E', order: 0, kin: {}, mode: 'race', boss: 0, soft: false }; if (role === 'host') LK.players[0] = { name: m.name, who: m.who, c: 0, done: 0, t: 0 }; wait(role === 'host' ? 'Opening the race' : 'Looking for the race'); }
function shut() { if (W && W.unlink) W.unlink(); W = N; }
function hostOnline(w, rid, team, ready) { shut(); W = w; start('host'); LK.mode = team ? 'team' : 'race'; LK.ready = ready; W.host(rid); }
function joinOnline(w, rid, name) { shut(); W = w; start('guest'); LK.from = clean(name, 14); wait('Joining ' + (LK.from ? esc(LK.from) : 'the race')); W.join(rid); }
function stay() { toast('Tap Leave to close this.'); } // a stray tap or the back button must not close a room
function wait(t, more) { sheet('<div class="center col">' + X.img('p_compass', 'propbig') + '<h2>' + t + '</h2>' + (more ? '<p class="soft">' + more + '</p>' : '') + '</div><button class="btn" data-a="x">Cancel</button>', { x: function () { leave(false); } }, null, function () { toast('Tap Cancel to stop.'); }); }
var W = N; // whatever carries a race: this phone's Wi-Fi link, or an online room
function tell(o) { if (W && W.send) W.send(JSON.stringify(o)); }
function cast() { tell({ k: 'room', p: LK.players, s: LK.state }); redraw(); }
function redraw() { if (!LK) return; strip(); if (LK.view === 'lobby') lobby(); if (LK.view === 'end') ending(); }
function lobby() {
  LK.view = 'lobby'; var ids = Object.keys(LK.players), host = LK.role === 'host', busy = LK.state === 'race';
  sheet('<h2>' + (host ? W.online ? 'Your room is open' : 'Race number' : 'You’re in') + '</h2>' + (host && W.online ? '<p class="soft">Invites sent. People appear here when they join.</p>' : host ? '<div class="big code">' + esc(LK.code) + '</div><p class="soft">On the other phones: Family, On the same Wi-Fi, then enter this number.</p>' : '<p class="soft">' + (busy ? 'They’re racing now. You’re in the next one.' : 'Waiting for the host to start.') + '</p>') +
    '<div class="people">' + ids.map(function (k) { var p = LK.players[k]; return '<span>' + face(p.who) + esc(p.name) + '</span>'; }).join('') + '</div>' + (ids.length > 1 ? Emo.row() : '') +
    (host && W.sendTo ? '<div class="seg" role="group" aria-label="Mode">' + [['race', 'Race each other'], ['team', 'Team up']].map(function (m) { return '<button data-a="m ' + m[0] + '" class="' + (LK.mode === m[0] ? 'on' : '') + '" aria-pressed="' + (LK.mode === m[0]) + '">' + m[1] + '</button>'; }).join('') + '</div>' : '') +
    (host && LK.mode === 'team' ? '<div class="foes">' + X.Q.BOSSES.map(function (b, i) { return '<button data-a="b ' + i + '" class="' + (LK.boss === i ? 'on' : '') + '" aria-pressed="' + (LK.boss === i) + '">' + X.img('boss_' + b.k) + b.name.split(' ').pop() + '</button>'; }).join('') + '</div><p class="soft small">A team win opens the next boss and earns the team medal. To play as a boss, beat them on your own on Hard.</p><button class="set" role="switch" aria-checked="' + LK.soft + '" data-a="soft"><span>Easy<small>Smaller boards and more time</small></span><i class="tog"></i></button><button class="btn main" data-a="go"' + (ids.length < 2 ? ' disabled' : '') + '>' + (ids.length < 2 ? 'Waiting for players' : 'Fight together') + '</button>' : host ? '<div class="seg" role="group" aria-label="Difficulty">' + 'ENHU'.split('').map(function (d) { return '<button data-a="d ' + d + '" class="' + (LK.d === d ? 'on' : '') + '" aria-pressed="' + (LK.d === d) + '">' + DNAME[d] + '</button>'; }).join('') + '</div><button class="btn main" data-a="go"' + (ids.length < 2 ? ' disabled' : '') + '>' + (ids.length < 2 ? 'Waiting for players' : 'Start the race') + '</button>' + (ids.length > 1 && W.sendTo && !W.online ? Object.keys(LK.kin).length >= ids.length - 1 ? '<p class="soft small center">Everyone here shares one camp.</p>' : '<button class="btn" data-a="camp">Share one camp</button>' : '') : '') + '<button class="btn" data-a="x">Leave</button>',
    { c: emote, m: function (m) { LK.mode = m; lobby(); }, b: function (i) { LK.boss = +i; lobby(); }, soft: function () { LK.soft = !LK.soft; lobby(); }, d: function (d) { LK.d = d; lobby(); }, x: function () { leave(false); }, go: function () { launch(); }, camp: invite }, null, stay);
}
function launch() {
  if (LK.mode === 'team') { var rm = LK; wait('Setting up camp'); LK.view = ''; return X.Q.teamBoards(LK.boss, LK.soft, function (raws) { if (LK !== rm) return; LK.state = 'race'; tell({ k: 'team', i: LK.boss, raws: raws, soft: LK.soft ? 1 : 0 }); cast(); together(LK.boss, raws, LK.soft); }); }
  var room = LK; wait('Drawing the board'); LK.view = '';
  Gen.numbered(LK.d, 1e6 + Math.floor(Math.random() * 1e6), function (raw) {
    if (LK !== room) return; LK.state = 'race'; LK.order = 0; Object.keys(LK.players).forEach(function (k) { var p = LK.players[k]; p.c = p.done = p.t = 0; p.in = 1; });
    tell({ k: 'go', raw: raw }); cast(); go(raw);
  });
}
function together(i, raws, soft) { // everyone fights the same boss on the same board
  var b = X.Q.BOSSES[i], left = 3, rm = LK; if (!b || !Array.isArray(raws) || !raws.length || raws.length > 3 || !raws.every(function (r) { return /^[ENHU][a-l]+$/.test(r) && Math.sqrt(r.length - 1) % 1 === 0; })) return; LK.view = 'team';
  (function count() {
    if (LK !== rm || LK.view !== 'team') return; if (left) { sheet('<div class="center col">' + X.img('boss_' + b.k, 'bossbig') + '<h2>' + b.name + '</h2><div class="big">' + left + '</div></div>', {}, null, function () {}); X.snd('x'); left--; return setTimeout(count, 1000); }
    hide(); X.Q.team(i, raws, soft, { host: LK.role === 'host', send: function (o) { if (LK) tell(o); }, done: function (won, b, r, pay, why) {
      if (!LK) return; var host = LK.role === 'host'; if (host) { LK.state = 'lobby'; cast(); spread(); } else if (LK.kin[0]) tell(mineEntry()); LK.view = 'after';
      sheet('<div class="center col">' + X.img(won ? 'p_trophy' : 'boss_' + b.k, 'bossbig') + '<h2>' + (won ? 'You beat ' + b.name + ' together!' : b.name + ' wins this time') + '</h2><p class="soft">' + (won ? 'In ' + fmt(r.t) + ', with ' + r.lamps + ' lantern' + (r.lamps === 1 ? '' : 's') + ' still lit.' : why) + '</p>' + (won ? '<p class="purse">+' + pay + ' ' + MALLOW + '</p>' : '') + '<div class="people mid">' + Object.keys(LK.players).map(function (k) { return '<span>' + face(LK.players[k].who) + esc(LK.players[k].name) + '</span>'; }).join('') + '</div></div>' + (host ? '<button class="btn main" data-a="re">' + (won ? 'Pick another boss' : 'Try again') + '</button>' : '<p class="soft center">The host can start another.</p>') + '<button class="btn" data-a="x">Leave</button>', { re: function () { if (won) lobby(); else launch(); }, x: function () { leave(true); } }, null, function () { leave(true); });
    } });
  })();
}
function go(raw) {
  if (!/^[ENHU][a-l]+$/.test(raw) || Math.sqrt(raw.length - 1) % 1) return; LK.view = 'race'; LK.told = 0; hide(); X.RAW['x:' + raw.slice(0, 20)] = raw;
  var left = 3; (function count() { if (!LK || LK.view !== 'race') return; if (left) { sheet('<div class="center col"><h2>Ready?</h2><div class="big">' + left + '</div></div>', {}, null, function () {}); X.snd('x'); left--; return setTimeout(count, 1000); } hide(); X.play('x:' + raw.slice(0, 20), { kind: 'wifi' }); strip(); X.snd('tent'); })();
}
function progress() { if (!LK || LK.view !== 'race') return; var c = X.tents().length; if (LK.role === 'host') { LK.players[0].c = c; cast(); } else tell({ k: 'p', c: c }); }
function slip() { // I guessed wrong. True if someone can use the free tent; otherwise the wait is longer instead
  if (!LK) return false; var n = X.G.n, any = Object.keys(LK.players).some(function (k) { var p = LK.players[k]; return +k !== LK.me && p.in && !p.done && n - p.c > 1; });
  if (any) { if (LK.role === 'host') tell({ k: 'gift', n: me().name, f: 0 }); else tell({ k: 'gift' }); } return any;
}
function finished(g) {
  if (!LK) return; if (LK.role === 'host') { arrive(0, g.time); spread(); } else { tell({ k: 'done', t: g.time }); if (LK.kin[0]) tell(mineEntry()); }
  setTimeout(function () { if (X.G === g && LK) ending(); }, 1700);
}
function arrive(id, t) { var p = LK.players[id]; if (!p || p.done || LK.state !== 'race') return; p.done = ++LK.order; p.t = Math.max(1, Math.min(35999, t | 0)); if (allIn()) LK.state = 'lobby'; cast(); }
function racers() { return Object.keys(LK.players).filter(function (k) { return LK.players[k].in; }); }
function allIn() { return racers().every(function (k) { return LK.players[k].done; }); }
function ending() {
  Emo.close(); LK.view = 'end'; var ids = racers().sort(function (a, b) { var x = LK.players[a], y = LK.players[b]; return (x.done || 99) - (y.done || 99); }), mine = LK.players[LK.me], done = allIn(), host = LK.role === 'host';
  if (!LK.told && mine && mine.done && ids.length > 1) { LK.told = 1; if (mine.done === 1) X.raced(); ids.forEach(function (k) { var p = LK.players[k]; if (+k !== LK.me && (mine.done === 1 || p.done === 1)) record(p.name, p.who, mine.done === 1); }); }
  sheet('<div class="center"><h2>' + (mine && mine.done === 1 ? 'You won!' : mine && mine.done ? 'You came ' + ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'][mine.done] : 'Finishing') + '</h2></div><div class="board-list">' + ids.map(function (k, i) { var p = LK.players[k]; return '<div><b class="rank">' + (p.done || '') + '</b>' + face(p.who) + '<span class="sp">' + esc(p.name) + '</span><b>' + (p.done ? fmt(p.t) : p.c + ' up') + '</b></div>'; }).join('') + '</div>' + Emo.row() +
    (host ? '<button class="btn main" data-a="again"' + (done ? '' : ' disabled') + '>' + (done ? 'Race again' : 'Waiting for the others') + '</button>' : '<p class="soft center">' + (done ? 'The host can start another race.' : 'Others are still racing.') + '</p>') + '<button class="btn" data-a="x">Leave</button>',
    { c: emote, x: function () { leave(true); }, again: function () { LK.state = 'lobby'; cast(); lobby(); } }, null, stay);
}
function emote(k) { // k: a key in EMOTES. Copies older than 4.7 only know the five plain cheers, so i goes along too
  if (!LK || !Emo.ok(k) || X.S.own.emo.indexOf(k) < 0) return; if (Emo.wait()) { toast('One at a time.'); return false; }
  var o = { k: 'cheer', i: EMOTES[k].b, m: k }; if (LK.role === 'host') { o.n = me().name; o.w = me().who; } tell(o); Emo.show(k, { who: me().who, mine: 1 });
}
function heardEmote(o, name, who) { var k = Emo.ok(o.m) ? o.m : Emo.basic(o.i); if (k) Emo.show(k, { who: who, name: name }); return k; }
function leave(toFamily) { Emo.close(); shut(); LK = null; hide(); if (toFamily || X.G) X.show('family'); }
function guest(m) { // sanitise anything that came from another phone
  var out = {}; Object.keys(m || {}).slice(0, 8).forEach(function (k) { var p = m[k] || {}; if (/^\d+$/.test(k)) out[k] = { name: clean(p.name, 14) || 'Camper', who: okWho(p.who), c: p.c | 0, done: Math.min(8, p.done | 0), t: p.t | 0, in: p.in ? 1 : 0 }; }); return out;
}
/* ---------- move everything to a new phone ---------- */
var MV = null;
function move() {
  if (!N || !N.host) return toast('This works in the Android app.');
  sheet('<h2>Move to a new phone</h2><p class="soft">Put both phones on the same Wi-Fi or hotspot, with this game open on each. The old phone keeps its copy.</p><button class="btn main" data-a="send">This is the old phone</button><label class="field-in">This is the new phone. Enter the number the old one shows.<input id="mc" inputmode="numeric" maxlength="5" autocomplete="off"></label><div class="btns"><button class="btn" data-a="x">Close</button><button class="btn" data-a="get">Copy to this phone</button></div>',
    { x: hide, send: function () { X.save(); MV = { send: 1 }; moving('Getting ready'); N.host(); }, get: function () { var c = $('#mc').value.replace(/\D/g, ''); if (c.length !== 5) return toast('The number has 5 digits.'); MV = { got: [], n: 0 }; moving('Looking for the old phone'); N.join(c); } });
}
function moving(t, extra) { sheet('<div class="center col"><h2>' + t + '</h2>' + (extra || '') + '</div><button class="btn" data-a="x">Cancel</button>', { x: moved }, null, moved); }
function moved() { MV = null; if (N && N.unlink) N.unlink(); hide(); }
function moveLink(type, id, text) {
  if (type === 'fail') { moved(); return toast({ nowifi: 'Connect to Wi-Fi or turn on a hotspot first.', nocode: 'Couldn’t find the old phone. Check the number and the Wi-Fi.' }[text] || 'That didn’t connect.'); }
  if (MV.send) {
    if (type === 'open') return moving('On the new phone', '<p class="soft">Open Settings, then Move to a new phone, and enter</p><div class="big code">' + esc(text) + '</div>');
    if (type === 'msg' && /"want"/.test(text)) { var b = b64(JSON.stringify(R())), n = Math.ceil(b.length / 3000); for (var i = 0; i < n; i++) to(id, { k: 'mv', i: i, n: n, c: sum(b), s: b.slice(i * 3000, i * 3000 + 3000) }); return; }
    if (type === 'msg' && /"thanks"/.test(text)) { moved(); toast('Copied to the new phone.'); } return;
  }
  if (type === 'open') return tell({ k: 'want' }); if (type === 'left') { moved(); return toast('The connection dropped. Try again.'); }
  var o; try { o = JSON.parse(text); } catch (e) { return; } if (o.k !== 'mv' || o.n > 2000) return; if (MV.got[o.i] === undefined) MV.n++; MV.got[o.i] = String(o.s); if (MV.n < o.n) return;
  var all = MV.got.join(''), r; try { if (sum(all) !== o.c) throw 0; r = JSON.parse(decodeURIComponent(escape(atob(all.replace(/-/g, '+').replace(/_/g, '/'))))); if (r.v !== 2 || !Array.isArray(r.people) || !r.people.length || !r.fam) throw 0; } catch (e) { moved(); return toast('The copy was damaged on the way. Try again.'); }
  r.people = r.people.slice(0, 20).map(function (p) { return { id: p.id | 0, name: clean(p.name, 14) || 'Camper', who: okWho(p.who), s: p.s }; });
  sheet('<h2>Use this copy?</h2><p class="soft">It has ' + r.people.map(function (p) { return esc(p.name); }).join(', ') + '. It replaces every player already on this phone.</p><div class="btns"><button class="btn" data-a="no">Cancel</button><button class="btn main" data-a="yes">Replace</button></div>', { no: moved, yes: function () { tell({ k: 'thanks' }); setTimeout(function () { moved(); X.adopt(r); toast('Welcome back!'); }, 400); } }, null, moved);
}
function hello() { tell({ k: 'hi', n: me().name, w: me().who, f: R().fam.id || '', re: LK.me >= 0 ? 1 : 0, tag: LK.tag = Math.random() }); }
window.onLink = function (type, id, text) {
  if (MV) return moveLink(type, id, text);
  if (!LK) return; var o = null; if (type === 'msg') { try { o = JSON.parse(text); } catch (e) { return; } if (!o || typeof o !== 'object') return; }
  if (type === 'fail') { shut(); LK = null; hide(); return toast({ nonet: 'Couldn’t reach the internet. Try again.', gone: 'That room has closed. Ask for a new invite.', nowifi: 'Connect to Wi-Fi or turn on a hotspot first.', busy: 'Couldn’t open a race. Try again in a moment.', nocode: 'No race found. Check the number and that you’re on the same Wi-Fi.' }[text] || 'That didn’t connect.'); }
  if (type === 'slow') { if (LK.view !== 'lobby' && LK.me < 0) wait('Waiting for ' + (LK.from ? esc(LK.from) : 'the host'), 'Their phone needs Tentative open. You’ll join as soon as it is.'); return; }
  if (type === 'back') { if (LK.role !== 'host') hello(); return; }
  if (LK.role === 'host') {
    if (type === 'open') { LK.code = text; if (LK.ready) LK.ready(); return lobby(); }
    if (type === 'left') { delete LK.players[id]; delete LK.kin[id]; if (LK.state === 'race' && allIn()) LK.state = 'lobby'; return cast(); }
    if (o.k === 'hi') { var was = LK.players[id]; LK.players[id] = guest({ 1: { name: o.n, who: o.w } })[1]; if (was) ['c', 'done', 't', 'in'].forEach(function (k) { LK.players[id][k] = was[k]; }); else if (!o.re && W.online) toast(LK.players[id].name + ' joined.'); tell({ k: 'you', to: id, tag: o.tag }); if (o.f && o.f === R().fam.id) { LK.kin[id] = 1; to(id, { k: 'fam', id: o.f }); swap(id); } return cast(); }
    if (!LK.players[id]) return;
    if (o.k === 'join' && R().fam.id) { LK.kin[id] = 1; to(id, { k: 'fam', id: R().fam.id }); swap(id); return cast(); }
    if (o.k === 'camp' && LK.kin[id]) { if (store(o)) spread(); return; }
    if (o.k === 'gift') { var gp = LK.players[id], tg = Date.now(); if (LK.state !== 'race' || gp.done || tg - (gp.g || 0) < 3500) return; gp.g = tg; tell({ k: 'gift', n: gp.name, f: id }); return X.freebie(gp.name); }
    if (o.k === 'p') { LK.players[id].c = Math.max(0, Math.min(12, o.c | 0)); return cast(); }
    if (o.k === 'op' || o.k === 'oops') { Object.keys(LK.players).forEach(function (k) { if (+k && +k !== id) to(+k, { k: o.k, at: o.at | 0, d: o.d, s: o.s, n: LK.players[id].name }); }); return X.Q.heard(o, LK.players[id].name); }
    if (o.k === 'done') return arrive(id, o.t);
    if (o.k === 'cheer') { var pl = LK.players[id], ek = heardEmote(o, pl.name, pl.who); if (ek) tell({ k: 'cheer', i: EMOTES[ek].b, m: ek, n: pl.name, w: pl.who, f: id }); return; }
    return;
  }
  if (type === 'open') return hello();
  if (type === 'left') { shut(); LK = null; hide(); if (X.G) X.show('family'); return toast('The race closed.'); }
  if (o.k === 'you' && o.tag === LK.tag) { LK.me = o.to | 0; return; }
  if (o.k === 'invite') { if (LK.view === 'lobby') invited(clean(o.n, 14) || 'The host'); return; }
  if (o.k === 'fam') { R().fam.id = clean(o.id, 24); LK.kin[0] = 1; X.save(); swap(0); return; }
  if (o.k === 'camp') { if (LK.kin[0]) store(o); return; }
  if (o.k === 'room') { LK.players = guest(o.p); if (LK.me >= 0 && !LK.players[LK.me] && W.online && Date.now() - (LK.asked || 0) > 8000) { LK.asked = Date.now(); hello(); } LK.state = o.s === 'race' ? 'race' : 'lobby'; if (!LK.view) return lobby(); if (LK.view === 'end' && racers().every(function (k) { return !LK.players[k].done; })) return lobby(); return redraw(); }
  if (o.k === 'team') return together(o.i | 0, o.raws, !!o.soft);
  if (o.k === 'op' || o.k === 'oops' || o.k === 'left') return X.Q.heard(o, clean(o.n, 14) || (LK.players[0] || {}).name || 'The host');
  if (o.k === 'go' && typeof o.raw === 'string') return go(o.raw);
  if (o.k === 'gift') { if (+o.f !== LK.me && LK.view === 'race') X.freebie(clean(o.n, 14) || 'Someone'); return; }
  if (o.k === 'cheer' && (o.f === undefined ? o.n !== me().name : +o.f !== LK.me)) heardEmote(o, clean(o.n, 14) || 'Camper', okWho(o.w));
};
var beats = 0;
setInterval(function () { if (!LK || LK.me < 0 || (W && W.online && ++beats % 3)) return; if (LK.role === 'host') tell({ k: 'room', p: LK.players, s: LK.state }); else tell({ k: 'ping' }); }, 4000);

/* ---------- same phone: two players, one at each end ---------- */
var D = null, SIZES = [['5E', 'Tiny'], ['6E', 'Small'], ['7E', 'Medium'], ['8N', 'Tricky']], picks = null;
function duelSetup() {
  var ps = R().people.map(function (p) { return { name: p.name, who: p.who, id: p.id }; }); if (ps.length < 8) ps.push({ name: 'Guest', who: ps.length && ps[0].who === 'duck' ? 'frog' : 'duck', id: 0 });
  if (!picks || picks.some(function (q) { return !ps.some(function (p) { return p.id === q.p.id; }); })) picks = [{ p: ps.filter(function (p) { return p.id === R().cur; })[0], z: '6E' }, { p: ps.filter(function (p) { return p.id !== R().cur; })[0], z: '6E' }];
  function side(i) { return '<div class="corner">' + '<div class="people">' + ps.map(function (p) { return '<button data-a="p' + i + ' ' + p.id + '" class="' + (picks[i].p.id === p.id ? 'on' : '') + '" aria-pressed="' + (picks[i].p.id === p.id) + '">' + face(p.who) + esc(p.name) + '</button>'; }).join('') + '</div><div class="seg">' + SIZES.map(function (z) { return '<button data-a="z' + i + ' ' + z[0] + '" class="' + (picks[i].z === z[0] ? 'on' : '') + '" aria-pressed="' + (picks[i].z === z[0]) + '">' + z[1] + '</button>'; }).join('') + '</div></div>'; }
  function choose(i, id) { var p = ps.filter(function (x) { return x.id === +id; })[0]; if (picks[1 - i].p.id === p.id) picks[1 - i].p = picks[i].p; picks[i].p = p; duelSetup(); }
  function size(i, z) { picks[i].z = z; duelSetup(); }
  sheet('<h2>Race on this phone</h2><p class="soft">Put the phone between you. Give the stronger player a bigger board to even it out.</p>' + side(0) + '<div class="center"><b>vs</b></div>' + side(1) + '<button class="btn main" data-a="go">Start</button><button class="btn" data-a="x">Close</button>',
    { p0: function (v) { choose(0, v); }, p1: function (v) { choose(1, v); }, z0: function (v) { size(0, v); }, z1: function (v) { size(1, v); }, x: hide, go: function () { duel(); } });
}
function duel() {
  var raws = {}, need = picks.map(function (q) { return q.z; }).filter(function (z, i, a) { return a.indexOf(z) === i; }), m = Gen.maker(Math.random);
  sheet('<div class="center col">' + X.img('p_duel', 'propbig') + '<h2>Setting up camp</h2></div>', {}, null, function () {});
  (function slice() { var z = need[0], end = Date.now() + 14, b = null; if (!z) { hide(); return begin(raws); } while (!b && Date.now() < end) b = m.attempt(+z[0], z[1]); if (b) { raws[z] = b.s; need.shift(); } setTimeout(slice, 0); })();
}
function begin(raws) {
  X.enter(); var h = '<div class="duel">' + [1, 0].map(function (i) { return '<section class="half' + (i ? ' flip' : '') + '"><div class="duelbar">' + face(picks[i].p.who) + '<b>' + esc(picks[i].p.name) + '</b><span class="pips"></span></div><div class="stage"><div class="board" role="grid" aria-label="' + esc(picks[i].p.name) + '’s board"></div></div><div class="shout"></div></section>'; }).join('') + '<button class="icon round duelx" data-a="x" aria-label="Leave the race">' + IC.cross + '</button></div>';
  app.innerHTML = h; X.bind(app, { x: function () { D = null; X.show('family'); } });
  var els = app.querySelectorAll('.half'), d = D = { over: false, live: false, sides: [] };
  picks.forEach(function (q, i) {
    var el = els[1 - i], P = Logic.make(raws[q.z], true), sol = {}, s = { q: q, el: el, P: P, b: new Array(P.N).fill(0), last: null, cold: 0, miss: 0 }, bd = el.querySelector('.board');
    Logic.solve(P.reg, P.n, 1)[0].forEach(function (k, r) { sol[r * P.n + k] = 1; }); s.sol = sol; s.view = Board.make(bd, P, X.look);
    s.up = function () { return s.b.filter(function (v) { return v === 2; }).length; };
    s.draw = function (pop) { s.b.forEach(function (v, c) { var e = s.view.cells[c]; if (e._v !== v) { e._v = v; e.innerHTML = v === 1 ? X.XSVG : v === 2 ? tent(X.S.use.tent, c === pop ? 'pop' : '') : ''; } }); var n = s.up(); el.querySelector('.pips').innerHTML = Array(P.n + 1).join('x').split('').map(function (_, k) { return '<i class="' + (k < n ? 'on' : '') + '"></i>'; }).join(''); };
    s.shout = function (t) { el.querySelector('.shout').textContent = t; };
    s.free = function () { var l = Object.keys(sol).map(Number).filter(function (c) { return s.b[c] !== 2; }), c = l[Math.random() * l.length | 0]; s.b[c] = 2; s.last = null; s.draw(c); Live.puff(s.view.cells[c]); s.shout('Free tent!'); setTimeout(function () { if (!d.over && Date.now() > s.cold) s.shout(''); }, 1300); };
    function pitch(c) {
      if (!sol[c]) { s.b[c] = 1; s.miss++; var ot = d.sides[1 - i], ok = ot.P.n - ot.up() > 1, ms = ok ? 4000 : 10000; s.cold = Date.now() + ms; X.snd('bad'); bd.classList.add('iced', 'shake'); s.draw(); s.shout(ok ? 'Wait!' : 'Wait 10!'); if (ok) ot.free(); return setTimeout(function () { bd.classList.remove('iced', 'shake'); if (!d.over) s.shout(''); }, ms); }
      s.b[c] = 2; X.snd('tent'); s.draw(c); Live.puff(s.view.cells[c]); if (s.up() === P.n) won(i);
    }
    Board.input(bd, { n: P.n, cells: s.view.cells, flip: i === 1, get: function (c) { return s.b[c]; }, on: function () { return d.live && !d.over && Date.now() > s.cold; }, start: function () {}, mark: function (c, v) { s.b[c] = v; s.draw(); X.snd('x'); }, end: function () { s.last = null; },
      tap: function (c) { var now = Date.now(), l = s.last; s.last = null; if (s.b[c] === 2) return; if (l && l.c === c && now - l.t < 380) return pitch(c); s.b[c] = s.b[c] ? 0 : 1; s.last = { c: c, t: now }; s.draw(); X.snd('x'); } });
    d.sides.push(s); s.draw();
  });
  var left = 3; (function count() { if (D !== d) return; d.sides.forEach(function (s) { s.shout(left ? String(left) : 'Go!'); }); if (left--) { X.snd('x'); return setTimeout(count, 800); } d.live = true; X.snd('tent'); setTimeout(function () { d.sides.forEach(function (s) { if (!d.over) s.shout(''); }); }, 600); })();
  function won(i) {
    d.over = true; var a = d.sides[i], b = d.sides[1 - i]; a.shout('You win!'); b.shout('So close!'); a.el.querySelector('.board').classList.add('won'); X.snd('win'); X.celebrate(); X.countCamp();
    [a, b].forEach(function (s, k) { var p = R().people.filter(function (x) { return x.id === s.q.p.id; })[0], o = (k ? a : b).q.p; if (p) { var key = p.id + '|' + o.name, r = R().fam.rivals; r[key] = r[key] || { name: p.name, vs: o.name, who: o.who, w: 0, l: 0 }; r[key][k ? 'l' : 'w']++; if (!k) p.s.mallow += 2; } }); X.save();
    setTimeout(function () { if (D !== d) return; sheet('<div class="center col">' + face(a.q.p.who, 'huge') + '<h2>' + esc(a.q.p.name) + ' wins!</h2><p class="soft">' + esc(b.q.p.name) + ' had ' + b.up() + ' of ' + b.P.n + ' tents up.</p></div><button class="btn main" data-a="re">Rematch</button><div class="btns"><button class="btn" data-a="ch">Change boards</button><button class="btn" data-a="x">Done</button></div>', { re: function () { duel(); }, ch: function () { D = null; X.show('family'); duelSetup(); }, x: function () { hide(); D = null; X.show('family'); } }, null, function () { hide(); D = null; X.show('family'); }); }, 2400);
  }
}

return { slip: slip, emote: emote, settle: settle, versus: versus, me: me, person: person, pick: pick, mail: mail, note: note, away: away, dev: dev, openDare: openDare, dareCode: dareCode, lastSolved: lastSolved, total: total, hostOnline: hostOnline, joinOnline: joinOnline, unshare: unshare, move: move, dare: dare, openCode: openCode, dareText: dareText, encode: encode, decode: decode, strip: strip, raceWin: raceWin, wifi: wifi, leave: leave, progress: progress, duelSetup: duelSetup,
  get D() { return D; }, set D(v) { D = v; }, get LK() { return LK; } };
};
