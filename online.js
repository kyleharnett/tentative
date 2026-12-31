/* Tentative – camp groups: private online rankings, challenges, races and team bosses.
   A group is a random 24-letter code. Whoever has the code is in; nothing can be listed or searched. */
window.Online = function (X) {
'use strict';
var BASE = window.TL_NET || 'https://tentative-62ed4-default-rtdb.firebaseio.com', esc = X.esc, fmt = X.fmt, state = 'idle', openId = null, tab = 'c';
function $(s) { return document.querySelector(s); }
function clean(t, n) { return String(t === undefined || t === null ? '' : t).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n); }
function rand(n) { var a = new Uint8Array(n), s = ''; crypto.getRandomValues(a); for (var i = 0; i < n; i++) s += 'abcdefghijkmnpqrstuvwxyz23456789'[a[i] % 32]; return s; }
var seq = 0; function key() { return Date.now().toString(36) + ('000' + (seq++ % 46656).toString(36)).slice(-3) + rand(4); }
function groups() { return X.S.groups; }
/* Everyone with the game shares this one. Each player says yes once before anything is sent. */
var CIRCLE = { id: 'j4ti8swga2ryngezfswp9gcm', name: 'Friends and family' };
function pid() { if (!X.S.pid) { X.S.pid = rand(16); X.save(); } return X.S.pid; }

/* ---------- talking to the database ---------- */
function call(how, path, body) { // a blip in the connection gets three more tries
  var n = 0; function go() { return once(how, path, body).catch(function (e) { if (/^http 4/.test(e.message) || ++n > 3) throw e; return new Promise(function (f) { setTimeout(f, [400, 1200, 2500][n - 1]); }).then(go); }); } return go();
}
function once(how, path, body) {
  var c = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (c) c.abort(); }, 12000);
  return fetch(BASE + path + '.json', { method: how, body: body === undefined ? undefined : JSON.stringify(body), signal: c ? c.signal : undefined, cache: 'no-store' }).then(function (r) { clearTimeout(t); if (!r.ok) throw Error('http ' + r.status); return r.json(); }, function (e) { clearTimeout(t); throw e; });
}
function note(o) { return { at: { '.sv': 'timestamp' }, d: JSON.stringify(o) }; }
function open1(v) { try { var o = JSON.parse(v.d); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } }

/* ---------- my record, and everyone else's ---------- */
/* Group invites are sealed to the person invited, because other players' mail can be read by anyone in the shared group. */
function b64(u) { return btoa(String.fromCharCode.apply(null, u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''); }
function un64(s) { var t = atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; }
function pk() { if (!X.S.sk) { X.S.sk = b64(nacl.box.keyPair().secretKey); X.save(); } return b64(nacl.box.keyPair.fromSecretKey(un64(X.S.sk)).publicKey); }
function seal(to, o) { var k = nacl.box.keyPair(), n = nacl.randomBytes(24); return { p: b64(k.publicKey), n: b64(n), x: b64(nacl.box(new TextEncoder().encode(JSON.stringify(o)), n, un64(to), k.secretKey)) }; }
function unseal(v) { try { var o = nacl.box.open(un64(v.x), un64(v.n), un64(v.p), un64(X.S.sk)); o = o && JSON.parse(new TextDecoder().decode(o)); return o && /^[a-z0-9]{24}$/.test(o.g) && clean(o.t, 24) ? { g: o.g, t: clean(o.t, 24) } : null; } catch (e) { return null; } }

function mine() {
  var s = X.S, m = X.F.me(), t = X.today(), d = s.daily[t], w = s.weekly || {};
  return { n: m.name, w: m.who, v: X.dev(), s: s.st.solved, k: s.week.k, c: s.week.n, d: d ? t : '', t: d ? Math.max(1, d.t + d.m * 15) : 0, bk: w.k || '', bt: w.t || 0, bs: w.soft || 0, z: s.blitz || 0, h: s.hike || 0, gb: s.burst || 0, gf: s.fuse || 0, gd: s.dash || 0, pk: pk() };
}
function num(x, m) { return Math.max(0, Math.min(m, x | 0)); }
function theirs(id, v) {
  var o = v && open1(v); if (!o) return null;
  return { pid: id, name: clean(o.n, 14) || 'Camper', who: okWho(o.w), dev: clean(o.v, 24), sv: num(o.s, 1e6), k: clean(o.k, 10), c: num(o.c, 9999), d: clean(o.d, 10), t: num(o.t, 86400), bk: clean(o.bk, 10), bt: num(o.bt, 86400), bs: o.bs ? 1 : 0, z: num(o.z, 999), h: num(o.h, 999), gb: num(o.gb, 999), gf: num(o.gf, 9999), gd: num(o.gd, 86400), pk: /^[\w-]{43}$/.test(o.pk) ? o.pk : '', at: +v.at || 0 };
}
var sent = {}, timer = null, busy = false;
function net() { return X.R.fam.net || (X.R.fam.net = {}); }
function publish() { // only when something changed
  if (!X.F.me()) return Promise.resolve(); var rec = mine(), j = JSON.stringify(rec), me = pid();
  return Promise.all(groups().map(function (g) { var k = g.id + me; if (sent[k] === j) return; return call('PUT', '/g/' + g.id + '/m/' + me, note(rec)).then(function () { sent[k] = j; }); }));
}
function dirty() { if (!groups() || !groups().length) return; clearTimeout(timer); timer = setTimeout(function () { publish().catch(function () {}); }, 2500); }
function pull(g) {
  return call('GET', '/g/' + g.id + '/m').then(function (all) {
    var was = X.stage(), out = {}; var ids = Object.keys(all || {}); if (g.id === CIRCLE.id) X.R.fam.players = ids.length; // keep friends, then whoever played most recently
    ids.sort(function (a, b) { return (friend(b) ? 1 : 0) - (friend(a) ? 1 : 0) || (+all[b].at || 0) - (+all[a].at || 0); }).slice(0, 150).forEach(function (id) { var p = theirs(id, all[id]); if (p) out[id] = p; }); net()[g.id] = out; X.save(true);
    if (X.stage() > was) X.toast(CAMP[X.stage()][1] + ' arrived at your camp');
  });
}
/* while the game is open, mail arrives at once */
var again = false, lines = [], lineKey = '';
function live() {
  var want = document.hidden || !X.F.me() ? [] : groups().slice(0, 3).map(function (g) { return BASE + '/g/' + g.id + '/mail/' + pid() + '.json'; }), k = want.join(); if (k === lineKey) return; lineKey = k; lines.forEach(function (l) { l.close(); });
  lines = window.EventSource ? want.map(function (u) { var e = new EventSource(u); e.addEventListener('put', function (m) { try { if (JSON.parse(m.data).data) sync(); } catch (x) {} }); e.onerror = function () { if (e.readyState === 2) lineKey = ''; }; return e; }) : [];
}
function sync() { // send mine, fetch theirs, collect mail
  if (busy) again = true; if (busy || !X.F.me() || !groups().length || document.hidden) return Promise.resolve(); busy = true; again = false; live(); var me = pid();
  return publish().then(function () { var bad = 0, l = groups(); return Promise.all(l.map(function (g) { return pull(g).then(function () { return post(g, me); }).catch(function () { bad++; }); })).then(function () { if (bad && bad === l.length) throw Error('offline'); return others(); }); }).then(function () { state = 'ok'; watch(); }, function () { state = 'offline'; }).then(function () { busy = false; if (X.refresh) X.refresh(); if (again) sync(); });
}
setInterval(function () { if (!X.G) sync(); }, 45000); setInterval(function () { if (X.S.groups) { live(); if (X.idle()) welcome(); } }, 5000);
window.addEventListener('online', sync); document.addEventListener('visibilitychange', function () { live(); if (!document.hidden) sync(); });

/* people on other phones, each once, for the shared rankings */
function people() {
  var seen = {}, own = X.dev(), wifi = X.R.fam.others || {}, out = []; if (!X.S.groups) return out;
  groups().forEach(function (g) { var m = net()[g.id] || {}; Object.keys(m).forEach(function (id) { var p = m[id]; if (!seen[id] && !X.S.hide[id] && p.dev !== own && !wifi[p.dev]) { seen[id] = 1; out.push(p); } }); }); return out;
}
function campCount() { // boards solved by the group that builds this phone's camp
  var g = X.R.fam.campG, m = g && net()[g] || {}, own = X.dev(), wifi = X.R.fam.others || {};
  return Object.keys(m).reduce(function (n, id) { var p = m[id]; return p.dev === own || wifi[p.dev] ? n : n + p.sv; }, 0);
}

function shown(m) { return Object.keys(m).filter(function (k) { return !X.S.hide[k]; }).map(function (k) { return m[k]; }); }
/* ---------- comparing with everyone ---------- */
function field() { // me and every visible person in any of my groups, once each
  var seen = {}, out = [], me = pid(); groups().forEach(function (g) { shown(net()[g.id] || {}).forEach(function (p) { if (!seen[p.pid] && p.pid !== me) { seen[p.pid] = 1; out.push(p); } }); }); out.push(theirs(me, { at: Date.now(), d: JSON.stringify(mine()) })); return out;
}
var PLACE = ['', '1st', '2nd', '3rd']; function place(n) { return PLACE[n] || n + (n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'); }
function rank(what) { // a line for the finish screen
  if (!X.F.me() || !groups().length) return ''; var t = X.today(), l = field().filter(function (p) { return p.d === t && p.t; }).sort(function (a, b) { return a.t - b.t; }), i = l.map(function (p) { return p.pid; }).indexOf(pid()); if (l.length < 2 || i < 0) return '';
  return i === 0 ? 'Fastest daily so far, ahead of ' + l[1].name : place(i + 1) + ' of ' + l.length + ' on today’s daily. ' + l[0].name + ' leads with ' + fmt(l[0].t);
}
function compare() { // the card on the Camp screen
  if (!X.F.me()) return ''; if (!groups().length) return X.S.circle === 2 ? '' : '<i class="cmp"></i>'; var wk = X.monday(), me = pid(), l = field().map(function (p) { return { p: p, n: p.k === wk ? p.c : 0 }; }).sort(function (a, b) { return b.n - a.n || (a.p.pid === me ? -1 : b.p.pid === me ? 1 : b.p.at - a.p.at); }); if (l.length < 2) return '<i class="cmp"></i>';
  var i = l.map(function (x) { return x.p.pid; }).indexOf(me), up = l[i - 1], head = !l[i].n ? 'Solve a board to get on this week’s list' : i === 0 ? l[1].n === l[0].n ? 'Tied for first with ' + esc(l[1].p.name) : 'You’re leading this week' : 'You’re ' + place(i + 1) + ' this week, ' + (up.n - l[i].n || 'level') + (up.n - l[i].n ? ' behind ' : ' with ') + esc(up.p.name), from = Math.max(0, Math.min(i - 1, l.length - 3));
  return '<button class="item cmp" data-a="group ' + (groups().filter(function (g) { return g.id === X.R.fam.campG; })[0] || groups()[0]).id + '"><span class="sp"><h3>' + head + '</h3><span class="cmprow">' + l.slice(from, from + 3).map(function (x, k) { return '<span class="' + (x.p.pid === me ? 'me' : '') + '">' + face(x.p.who) + '<b>' + x.n + '</b><small>' + (x.n ? place(from + k + 1) + ' ' : '') + esc(x.p.pid === me ? 'You' : x.p.name) + '</small></span>'; }).join('') + '</span></span>' + IC.next + '</button>';
}
function welcome() { // asked once per player, on the Camp screen
  if (window.TL_QUIET || !X.F.me() || !X.S.seen || !X.idle() || !X.atCamp()) return; if (X.S.circle === 1) return offerBell(); if (X.S.circle) return; if (groups().some(function (g) { return g.id === CIRCLE.id; })) { X.S.circle = 1; return; } if (!linking) ask();
}
function connected() { return groups().some(function (g) { return g.id === CIRCLE.id; }); }
var linking = false;
function connect(then, quiet) { // one tap: into the shared group, and notifications on
  if (!X.F.me()) return X.F.person(null, function (b) { if (!b) connect(then); }); if (linking) return; if (connected()) { if (!quiet) X.show('family'); return; } linking = true;
  linking = false; X.S.circle = 1; X.S.groups = [{ id: CIRCLE.id, name: CIRCLE.name }].concat(groups()); X.R.fam.campG = X.R.fam.campG || CIRCLE.id; var N = X.N; if (N && N.watch) { X.S.bell = 1; N.allowNotes(); } X.save(); if (webBell() && !X.S.bell) { X.S.feat.bell = 3; webAsk(); } if (then) then(true); X.snd('coin'); if (!quiet && X.idle() && !X.atCamp()) X.show('family');
  call('GET', '/g/' + CIRCLE.id + '/name').then(function (n) { return n ? 0 : call('PUT', '/g/' + CIRCLE.id + '/name', CIRCLE.name); }).then(function () { X.toast('You’re connected!'); }, function () { X.toast('You’re in. Scores will show up when you’re back online.'); }); return sync();
}
function offerBell() { // once, for people who connected before notifications existed
  var N = X.N, w = webBell(); if (!w && (!N || !N.getApp)) return; var old = !w && !N.instant, step = old ? 2 : 3; if (X.S.feat.bell >= step || (!old && X.S.bell)) return; X.S.feat.bell = step; X.save();
  X.sheet('<div class="center col">' + X.img('p_lantern_on', 'propbig') + '<h2>Know when you’re invited</h2><p class="soft">Get a notification when someone challenges you or wants to race.' + (old ? ' This needs the newest app. Install it over this one and your progress stays.' : '') + '</p></div><button class="btn main" data-a="go">' + (old ? 'Download the new app' : 'Turn on notifications') + '</button><button class="btn" data-a="x">Not now</button>', { x: X.hide, go: function () { if (w) { bell(); return X.hide(); } X.hide(); if (old) N.getApp(); else bell(); } });
}
function ask() {
  if (!X.F.me()) return X.F.person(null, function (b) { if (!b) ask(); }); var kid = X.S.set.nolives;
  X.sheet('<div class="center col">' + X.img('p_trophy', 'propbig') + '<h2>See how you compare</h2><p class="soft">Connect with friends and family who play, to compare scores, send challenges and race.</p><p class="soft small">They’ll see <b>' + esc(X.F.me().name) + '</b>, your animal and your scores. The game has a public download page, so use a nickname.' + (kid ? ' Kids, ask a parent first.' : '') + '</p></div><button class="btn main" data-a="yes">Connect me</button><button class="btn" data-a="name">Change my name first</button><button class="btn" data-a="no">Not now</button>',
    { yes: function (_, b) { b.disabled = true; connect(function (ok) { b.disabled = false; if (ok) X.hide(); }); }, name: function () { X.F.person(X.F.me(), ask); }, no: function () { X.S.circle = 2; X.save(); X.hide(); } }, function () { X.S.circle = 2; X.save(); });
}
/* ---------- notifications (Android app 3.4 and later) ---------- */
/* Android insists on a "Listening for invites" note while a closed game keeps a line open, so that is off unless asked for (S.live). Without it the app looks every 15 minutes or so. Copies older than listen() can only do the open line. */
/* The iPhone and web version: alerts come through the browser, and only for a copy on the Home Screen. */
var told = ''; function webBell() { return !!(window.PUSHER && RING && PUSHER.can()); }
function register(force) { // keeps the helper's note of this phone up to date
  if (!webBell()) return Promise.resolve(false); var ids = X.R.people.filter(function (p) { return p.s.bell && p.s.pid && (p.s.groups || []).length; }).map(function (p) { return p.s.pid; }), done = X.R.people.filter(function (p) { return p.s.bell; }).every(function (p) { return p.s.weekly.k === X.monday(); }) ? X.monday() : '', k = ids.join() + done + new Date().toDateString();
  if (!force && (k === told || (!ids.length && !told))) return Promise.resolve(true); told = k;
  return PUSHER.sub(ids.length > 0).then(function (s) { return s ? ring({ p: ids, s: s, z: new Date().getTimezoneOffset(), b: done }, '/on') : !ids.length; }).then(function (ok) { if (!ok) told = ''; return ok; }, function () { told = ''; return false; });
}
function webAsk() { // straight from a tap: iPhones insist
  var me = X.S; return PUSHER.ask().then(function (a) { if (a !== 'granted') { X.toast(a === 'denied' ? 'Notifications are blocked. Turn them on in your phone’s Settings, under Notifications, Tentative.' : 'No problem. You can turn them on later.'); return; } me.bell = 1; X.save(); return register(true).then(function (ok) { if (!ok) { me.bell = 0; X.save(); } if (X.view() === 'family') X.show('family'); X.toast(ok ? 'You’ll hear when someone invites or challenges you.' : 'Couldn’t reach the internet. Try again.'); }); });
}
function calm() { var N = X.N; return !!(N && (N.listen || !N.instant)); }
function live2() { X.S.live = X.S.live ? 0 : 1; X.save(); watch(); X.show('family'); X.toast(X.S.live ? 'Instant alerts are on.' : 'Instant alerts are off.'); }
function watch() { var N = X.N; if (window.PUSHER) register(); if (N && N.listen && X.S.groups) N.listen(!!(X.S.bell && X.S.live)); if (N && N.watch && X.S.groups) N.watch(X.S.bell && (X.S.live || calm()) ? JSON.stringify(X.R.people.reduce(function (o, p) { (p.s.groups || []).forEach(function (g) { if (p.s.pid && p.s.bell) o.push(BASE + '/g/' + g.id + '/mail/' + p.s.pid + '.json'); }); return o; }, [])) : '[]', X.S.bell && X.S.weekly.k !== X.monday()); }
function bell() {
  if (webBell()) { if (!X.S.bell) return webAsk(); X.S.bell = 0; X.save(); register(true); X.show('family'); return X.toast('Notifications are off.'); }
  var N = X.N; if (!N.instant) return X.sheet('<h2>Turn on notifications</h2><p class="soft">This needs a fresh copy of the app, installed over this one. Your progress stays.</p><button class="btn main" data-a="go">Download it</button><button class="btn" data-a="x">Later</button>', { go: function () { X.hide(); N.getApp(); }, x: X.hide });
  X.S.bell = X.S.bell ? 0 : 1; X.save(); if (X.S.bell) N.allowNotes(); watch(); X.show('family'); X.toast(X.S.bell ? 'You’ll hear when someone invites or challenges you.' : 'Notifications are off.');
}
/* ---------- mail between members ---------- */
function mail(gid, to, o) { var m = X.F.me(), id = key(); o.n = m.name; o.w = m.who; o.f = pid(); return call('PUT', '/g/' + gid + '/mail/' + to + '/' + id, note(o)).then(function (r) { if (/^(dare|cheer|room)$/.test(o.k)) ring({ g: gid, p: to, i: id }); return r; }); }
/* iPhones can't check for mail while the game is closed, so a small helper (tools/push) asks Apple to ring them. It is only told which mail to look at. */
var RING = window.TL_RING !== undefined ? window.TL_RING : 'https://ring.tentative-game.workers.dev';
function ring(o, way) { return RING ? fetch(RING + (way || '/ring'), { method: 'POST', body: JSON.stringify(o), headers: { 'content-type': 'text/plain' }, keepalive: true }).then(function (r) { return r.ok; }, function () { return false; }) : Promise.resolve(false); }
function post(g, me) {
  return call('GET', '/g/' + g.id + '/mail/' + me).then(function (all) {
    Object.keys(all || {}).sort().forEach(function (id) {
      var v = all[id], o = open1(v), age = Date.now() - (+v.at || 0); call('DELETE', '/g/' + g.id + '/mail/' + me + '/' + id).catch(function () {}); if (!o || me !== X.S.pid || X.S.hide[o.f]) return;
      var name = clean(o.n, 14) || 'Camper', from = { gid: g.id, pid: clean(o.f, 24), name: name, who: okWho(o.w) };
      if (o.inv) return invited(from, unseal(o.inv)); if (o.k === 'yes') return X.toast(name + ' joined your group.');
      if (o.k === 'friend' && !friend(from.pid)) { X.S.asks = (X.S.asks || []).filter(function (a) { return a.pid !== from.pid; }).concat([{ pid: from.pid, name: name, who: from.who }]).slice(-10); X.save(); return X.toast(name + ' added you as a friend. Add them back in Family.'); }
      if (o.k === 'cheer') { var ek = Emo.ok(o.m) ? o.m : Emo.basic(o.i); if (ek && X.G) X.toast(name + ' ' + EMOTES[ek].e); else if (ek) Emo.show(ek, { who: from.who, name: name }); }
      if (o.k === 'dare' && typeof o.c === 'string' && X.F.decode(o.c)) { X.S.inbox.push({ c: o.c.slice(0, 1500), from: from }); X.S.inbox = X.S.inbox.slice(-20); X.save(); X.toast(name + (X.F.decode(o.c).re ? ' answered your challenge' : ' challenged you') + '. It’s in Family.'); }
      if (o.k === 'room' && age < 6e5 && /^[a-z0-9]{10}$/.test(o.r)) { held = { from: from, r: o.r, team: o.team, till: Date.now() + 6e5 - age }; if (!X.idle()) X.toast(name + (o.team ? ' wants help with a boss' : ' wants to race') + '. You can join when you’re done here.'); }
    });
  });
}
var held = null; setInterval(function () { if (!held) return; if (Date.now() > held.till) held = null; else if (X.idle()) { var h = held; held = null; knock(h.from, h.r, h.team, h.to); } }, 500); // waits for a quiet moment
/* a race invite for someone else who plays on this phone */
/* an invite to someone's group: asked once, and kept in Family until it is answered */
var fresh = null; setInterval(function () { if (fresh && X.idle() && !held) { var i = fresh; fresh = null; if (X.S.invites.indexOf(i) >= 0) offer(i); } }, 500);
function invited(from, o) {
  if (!o || find(o.g)) return; X.S.invites = X.S.invites.filter(function (i) { return i.g !== o.g; }).concat([{ g: o.g, t: o.t, from: from }]).slice(-10); X.save(); fresh = X.S.invites[X.S.invites.length - 1]; if (!X.idle()) X.toast(from.name + ' invited you to ' + o.t + '. It’s in Family.');
}
function forget(i) { X.S.invites = X.S.invites.filter(function (x) { return x !== i; }); X.save(); }
function offer(i) {
  X.sheet('<div class="center col">' + face(i.from.who, 'huge') + '<h2>' + esc(i.from.name) + ' invited you to ' + esc(i.t) + '</h2><p class="soft">You’ll share a ranking and build a camp together. ' + WHAT + '</p></div><button class="btn main" data-a="yes">Join ' + esc(i.t) + '</button><button class="btn" data-a="later">Decide later</button><button class="btn" data-a="no">No thanks</button>', {
    later: X.hide, no: function () { forget(i); X.hide(); if (X.view() === 'family') X.show('family'); }, yes: function (_, b) {
      if (groups().length >= 6) return X.toast('Six groups is the most you can be in. Leave one first.'); b.disabled = true;
      call('GET', '/g/' + i.g + '/name').then(function (n) { n = clean(n, 24); forget(i); X.hide(); if (!n) return X.toast('That group doesn’t exist any more.'); add(i.g, n); mail(i.from.gid, i.from.pid, { k: 'yes' }).catch(function () {}); }, function () { b.disabled = false; X.toast('Couldn’t reach the internet. Try again.'); });
    } });
}
function others() {
  var l = []; X.R.people.forEach(function (p) { if (p.s !== X.S && p.s.pid) (p.s.groups || []).slice(0, 2).forEach(function (g) { l.push([p, g]); }); });
  return Promise.all(l.slice(0, 6).map(function (x) { var path = '/g/' + x[1].id + '/mail/' + x[0].s.pid; return call('GET', path).then(function (all) { Object.keys(all || {}).forEach(function (id) { var v = all[id], o = open1(v), age = Date.now() - (+v.at || 0); if (!o || o.k !== 'room' || !/^[a-z0-9]{10}$/.test(o.r)) return; call('DELETE', path + '/' + id).catch(function () {}); if (age < 6e5) held = { from: { gid: x[1].id, pid: clean(o.f, 24), name: clean(o.n, 14) || 'Camper', who: okWho(o.w) }, r: o.r, team: o.team, to: x[0].id, till: Date.now() + 6e5 - age }; }); }).catch(function () {}); }));
}
function knock(from, rid, team, to) {
  var p = to && X.R.people.filter(function (q) { return q.id === to; })[0];
  X.sheet('<div class="center col">' + face(from.who, 'huge') + '<h2>' + esc(from.name) + (team ? ' needs help with a boss' : ' started a race') + '</h2>' + (p ? '<p class="soft">This invite is for ' + esc(p.name) + '.</p>' : '') + '</div><button class="btn main" data-a="go">Join in</button><button class="btn" data-a="x">Not now</button>', { go: function () { X.hide(); if (p) X.F.pick(p.id); X.F.joinOnline(wire(from.gid), rid, from.name); }, x: X.hide });
}
function waiting() { return X.S.invites.map(function (v, i) { return '<button class="item" data-a="invited ' + i + '"><span class="pic">' + face(v.from.who) + '</span><span class="sp"><h3>' + esc(v.from.name) + ' invited you to ' + esc(v.t) + '</h3><span class="soft small">Tap to join</span></span>' + IC.next + '</button>'; }).join('') + (X.S.inbox || []).map(function (m, i) { var o = X.F.decode(m.c); return o ? '<button class="item" data-a="inbox ' + i + '"><span class="pic">' + face(o.who) + '</span><span class="sp"><h3>' + esc(o.name) + (o.re ? ' answered your challenge' : ' challenged you') + '</h3><span class="soft small">' + (o.re ? 'See who won' : X.Q.gameOf(o.id) ? X.Q.GAMES[X.Q.gameOf(o.id).k].name + ', beat ' + X.Q.shows(X.Q.gameOf(o.id).k, o.t - 1) : 'Beat ' + fmt(o.t)) + '</span></span>' + IC.next + '</button>' : ''; }).join(''); }
function openMail(i) { var m = X.S.inbox.splice(i, 1)[0]; X.save(); if (m) X.F.openDare(m.c, m.from); }
function answer(from, code) { return mail(from.gid, from.pid, { k: 'dare', c: code }).then(function () { X.toast('Your result is on its way to ' + from.name + '.'); }, function () { X.toast('Couldn’t send your result. Check your connection.'); }); }

/* ---------- groups ---------- */
function sum(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 46649; return ('00' + h.toString(36)).slice(-3); }
function code(id) { return 'CAMP.' + id + '.' + sum(id); }
function parse(t) { var m = /CAMP\.([a-z0-9]{24})\.([a-z0-9]{3})/.exec(t || ''); return m && sum(m[1]) === m[2] ? m[1] : null; }
var WHAT = 'Members see your name, animal and scores. Use a nickname, and check with a parent first if you’re a kid.';
function add(id, name) { if (!groups().some(function (g) { return g.id === id; })) groups().push({ id: id, name: name }); if (!X.R.fam.campG || X.R.fam.campG === CIRCLE.id) X.R.fam.campG = id; X.save(); openId = id; X.show('group'); X.snd('coin'); return sync(); }
function create() {
  if (!X.F.me()) return X.F.person(null, create); if (groups().length >= 6) return X.toast('Six groups is the most you can be in.');
  X.sheet('<h2>Start a family group</h2><p class="soft">Name it, then pick who to invite. They get the invite inside the game. ' + WHAT + '</p><label class="field-in">Group name<input id="gn" maxlength="24" autocomplete="off" placeholder="Family"></label><button class="btn main" data-a="ok">Start the group</button><button class="btn" data-a="p">I was sent an invite link</button><button class="btn" data-a="x">Cancel</button>', { x: X.hide, p: function () { join(); }, ok: function (_, b) {
    var n = clean($('#gn').value, 24), id = rand(24); if (!n) return X.toast('Give it a name first.'); b.disabled = true;
    call('PUT', '/g/' + id + '/name', n).then(function () { X.hide(); add(id, n); invite(id); }, function () { b.disabled = false; X.toast('Couldn’t reach the internet. Try again.'); });
  } });
}
function join(text, auto) {
  if (!X.F.me()) return X.F.person(null, function (b) { join(text, b); });
  function go(t, b) {
    var id = parse(t); if (!id) return X.toast('No invite found. Copy the whole message first.'); if (groups().some(function (g) { return g.id === id; })) { X.hide(); openId = id; return X.show('group'); } if (groups().length >= 6) return X.toast('Six groups is the most you can be in.');
    if (b) b.disabled = true;
    call('GET', '/g/' + id + '/name').then(function (n) { if (b) b.disabled = false; n = clean(n, 24); if (!n) return X.toast('That group doesn’t exist any more.'); function yes(all) { X.hide(); if (all) connect(null, true); else if (!connected()) X.S.circle = 2; add(id, n); } if (auto) return yes(true); var all = !connected(); X.sheet('<div class="center col">' + X.img('p_map', 'propbig') + '<h2>Join ' + esc(n) + '?</h2><p class="soft">' + (all ? 'You’ll also be connected for scores, challenges and races. Anyone with the game can see your name, animal and scores, so use a nickname. Kids, ask a parent first.' : WHAT) + '</p></div><button class="btn main" data-a="yes">Join as ' + esc(X.F.me().name) + '</button>' + (all ? '<button class="btn" data-a="only">Join just this group</button>' : '') + '<button class="btn" data-a="x">Not now</button>', { x: X.hide, yes: function () { yes(all); }, only: function () { yes(false); } }); }, function () { if (b) b.disabled = false; X.toast('Couldn’t reach the internet. Try again.'); });
  }
  if (typeof text === 'string') return go(text); var N = X.N;
  X.sheet('<h2>Join a group</h2><p class="soft">Copy the invite you were sent, then paste it here.</p>' + (N && N.paste ? '<button class="btn main" data-a="paste">Paste from clipboard</button>' : '') + '<label class="field-in">Or paste it yourself<textarea id="gc" rows="3"></textarea></label><div class="btns"><button class="btn" data-a="x">Close</button><button class="btn" data-a="ok">Join</button></div>', { x: X.hide, paste: function (_, b) { go(N.paste(), b); }, ok: function (_, b) { go($('#gc').value, b); } });
}
function find(id) { return groups().filter(function (g) { return g.id === id; })[0]; }
function inviteText(g) { return '⛺ Join “' + g.name + '” in Tentative. Tap to join:\n' + X.home() + '#' + code(g.id); }
function sendDare(to, c) { return mail(to.via, to.p.pid, { k: 'dare', c: c }).then(function () { X.toast('Challenge sent to ' + to.p.name + '.'); }, function () { X.toast('Couldn’t send. Check your connection.'); }); }
function challenge(c, what, text) { // pick who gets it
  var l = X.S.groups ? known({ id: '' }) : [];
  X.sheet('<h2>Who can beat it?</h2><p class="soft">' + what + '. They get the same boards.</p>' + (l.length ? '<div class="board-list">' + l.map(function (x, i) { return '<div>' + face(x.p.who) + '<span class="sp">' + esc(x.p.name) + '</span><button class="btn slim main" data-a="c ' + i + '">Challenge</button></div>'; }).join('') + '</div>' : '') + '<button class="btn" data-a="s">' + IC.share + 'Text it to someone</button><button class="btn" data-a="x">Done</button>', { x: function () { X.hide(); X.show('clock'); }, s: function () { X.send(text); }, c: function (i, b) { b.disabled = true; b.textContent = 'Sent'; sendDare(l[i], c); } }, null, function () { X.hide(); X.show('clock'); });
}
function champs(k) { var f = { blitz: 'z', burst: 'gb', fuse: 'gf', dash: 'gd' }[k], here = X.R.people.filter(function (p) { return p.s[k]; }).map(function (p) { return { who: p.who, name: p.name, v: p.s[k] }; }); return here.concat(people().filter(function (p) { return p[f]; }).map(function (p) { return { who: p.who, name: p.name, v: p[f] }; })); }
var asked = {};
function known(g) { // everyone I can see who isn't in this group yet
  var inn = net()[g.id] || {}, seen = {}, out = [], me = pid(); groups().forEach(function (h) { if (h.id !== g.id) shown(net()[h.id] || {}).forEach(function (p) { if (p.pid !== me && !inn[p.pid] && !seen[p.pid]) { seen[p.pid] = 1; out.push({ p: p, via: h.id }); } }); }); return out.sort(function (a, b) { return (friend(b.p.pid) ? 1 : 0) - (friend(a.p.pid) ? 1 : 0) || b.p.at - a.p.at; }).slice(0, 40);
}
function sendInvite(g, to) { return mail(to.via, to.p.pid, { k: 'dare', inv: seal(to.p.pk, { g: g.id, t: g.name }) }).then(function () { asked[g.id + to.p.pid] = 1; X.snd('coin'); X.toast('Invite sent to ' + to.p.name + '.'); }, function () { X.toast('Couldn’t send. Check your connection.'); }); }
function invite(id) {
  var g = find(id || openId), l = known(g);
  function draw() {
    X.sheet('<h2>Invite to ' + esc(g.name) + '</h2>' + (!connected() ? '<p class="soft">Connect first, and you can invite anyone who plays with one tap.</p><button class="btn main" data-a="c">Connect me</button>' : l.length ? '<p class="soft">They get it inside the game. Pick only people you trust, since members can invite others.</p><div class="board-list">' + l.map(function (x, i) { var done = asked[g.id + x.p.pid]; return '<div>' + face(x.p.who) + '<span class="sp">' + esc(x.p.name) + (x.p.pk ? '' : '<br><span class="soft small">Needs to open the newest version once</span>') + '</span><button class="btn slim' + (done || !x.p.pk ? '' : ' main') + '" data-a="i ' + i + '"' + (done || !x.p.pk ? ' disabled' : '') + '>' + (done ? 'Invited' : 'Invite') + '</button></div>'; }).join('') + '</div>' : '<p class="soft">Nobody else to invite yet. Once people install the game and connect, they show up here.</p>') +
      '<button class="btn" data-a="s">' + IC.share + 'Text a link to someone new</button><button class="btn" data-a="x">Done</button>', { x: X.hide, c: function () { connect(function () { l = known(g); draw(); }, true); }, s: function () { X.hide(); X.send(inviteText(g)); }, i: function (i, b) { b.disabled = true; sendInvite(g, l[i]).then(function () { if (document.body.contains(b)) draw(); }); } });
  }
  draw(); sync().then(function () { var n = known(g); if (n.length !== l.length && !$('#veil').hidden && /^Invite to/.test($('#sheet').textContent)) { l = n; draw(); } });
}
function drop() {
  var g = find(openId); X.sheet('<h2>Leave ' + esc(g.name) + '?</h2><p class="soft">Your name and scores are removed from the group. ' + (g.id === CIRCLE.id ? 'You can come back any time from Family.' : 'You’d need a new invite to come back.') + '</p><div class="btns"><button class="btn" data-a="no">Stay</button><button class="btn main" data-a="yes">Leave</button></div>', { no: X.hide, yes: function (_, b) {
    b.disabled = true; call('DELETE', '/g/' + g.id + '/m/' + pid()).then(function () { X.S.groups = groups().filter(function (x) { return x.id !== g.id; }); if (g.id === CIRCLE.id) X.S.circle = 2; delete sent[g.id + pid()]; if (!X.R.people.some(function (p) { return (p.s.groups || []).some(function (x) { return x.id === g.id; }); })) { delete net()[g.id]; if (X.R.fam.campG === g.id) X.R.fam.campG = X.S.groups[0] ? X.S.groups[0].id : ''; } X.save(); X.hide(); X.show('family'); }, function () { b.disabled = false; X.toast('You need to be online to leave.'); });
  } });
}

/* ---------- screens ---------- */
function count(g) { return g.id === CIRCLE.id && X.R.fam.players || Object.keys(net()[g.id] || {}).length || 1; }
/* ---------- friends ---------- */
/* Everyone in the shared group has agreed to be seen, so adding a friend only marks them on this phone. They hear about it and can add you back. */
function friend(id) { return !!(X.S.friends || {})[id]; }
function befriend(id, quiet) {
  if (!X.S.friends) X.S.friends = {}; X.S.asks = (X.S.asks || []).filter(function (a) { return a.pid !== id; }); var p = (net()[CIRCLE.id] || {})[id], nm = p ? p.name : 'They';
  if (friend(id)) { delete X.S.friends[id]; X.save(); return X.toast(nm + (p ? ' is' : ' are') + ' off your friends list.'); }
  X.S.friends[id] = 1; X.save(); X.snd('coin'); X.toast(nm + (p ? ' is' : ' are') + ' on your friends list.'); if (!quiet) mail(CIRCLE.id, id, { k: 'friend' }).catch(function () {});
}
function asks() { return (X.S.asks || []).filter(function (a) { return !friend(a.pid) && !X.S.hide[a.pid]; }).map(function (a) { return '<div class="item flat"><span class="pic">' + face(a.who) + '</span><span class="sp"><h3>' + esc(a.name) + ' added you</h3><span class="soft small">Add them back to see them in your list</span></span><button class="btn slim main" data-a="addback ' + a.pid + '">Add</button><button class="icon" data-a="nofriend ' + a.pid + '" aria-label="Dismiss">✕</button></div>'; }).join(''); }
function addback(id) { befriend(id, true); X.show('family'); }
function nofriend(id) { X.S.asks = (X.S.asks || []).filter(function (a) { return a.pid !== id; }); X.save(); X.show('family'); }
function crowd() { return shown(net()[CIRCLE.id] || {}).filter(function (p) { return p.pid !== pid(); }).sort(function (a, b) { return (friend(b.pid) ? 1 : 0) - (friend(a.pid) ? 1 : 0) || a.name.localeCompare(b.name); }); }
function playersPage(top) {
  openId = CIRCLE.id; var l = crowd(), n = count(CIRCLE); if (!connected()) return '<div class="wrap">' + top('Players') + '<button class="btn main" data-a="circle">Connect me</button></div>';
  return '<div class="wrap"><button class="btn slim" data-a="tab family">' + IC.back + 'Family</button>' + top('Players') + '<div class="item flat pcount"><b>' + n + '</b><span class="sp"><h3>' + (n === 1 ? 'player' : 'players') + ' so far</h3><span class="soft small">Everyone who has connected, you included</span></span></div>' +
    (l.length ? '<label class="field-in">Find someone<input id="pf" maxlength="14" autocomplete="off" placeholder="Type a name"></label><div class="board-list" id="plist">' + l.map(function (p) { var f = friend(p.pid); return '<div data-n="' + esc(p.name.toLowerCase()) + '">' + face(p.who) + '<span class="sp">' + esc(p.name) + '<br><span class="soft small">' + p.sv + (p.sv === 1 ? ' board' : ' boards') + ' solved</span></span><button class="btn slim' + (f ? '' : ' main') + '" data-a="friend ' + p.pid + '" aria-pressed="' + f + '" aria-label="' + (f ? 'Remove ' : 'Add ') + esc(p.name) + '">' + (f ? 'Friends ✓' : 'Add') + '</button><button class="icon" data-a="gwho ' + p.pid + '" aria-label="Challenge or cheer ' + esc(p.name) + '">' + IC.next + '</button></div>'; }).join('') + '</div><p class="soft" id="pnone" hidden>Nobody by that name. They may be playing privately, or haven’t connected yet.</p>' : '<p class="soft">Nobody else yet. Share the game and they’ll show up here.</p>') +
    '<button class="set" role="switch" aria-checked="true" data-a="private"><span>Let players find me<small>Turn this off to play privately. Your name and scores come off this list, and family groups keep working.</small></span><i class="tog"></i></button></div>';
}
function mountPlayers() { var i = $('#pf'); if (i) i.oninput = function () { var q = i.value.trim().toLowerCase(), any = false; document.querySelectorAll('#plist > div').forEach(function (d) { var hit = d.dataset.n.indexOf(q) >= 0; d.hidden = !hit; any = any || hit; }); $('#pnone').hidden = any; }; }
function flip(id, b) { befriend(id); var f = friend(id); if (b) { b.textContent = f ? 'Friends ✓' : 'Add'; b.classList.toggle('main', !f); b.setAttribute('aria-pressed', f); } }
function line(p, v, rank, me) { return '<div' + (me ? ' class="self"' : '') + '><b class="rank">' + (v ? rank : '') + '</b>' + face(p.who) + '<span class="sp">' + esc(p.name) + (me ? ' <span class="soft small">you</span>' : '') + '</span><b>' + v + '</b>' + (me ? '' : '<button class="icon" data-a="gwho ' + p.pid + '" aria-label="Challenge or cheer ' + esc(p.name) + '">' + IC.next + '</button>') + '</div>'; }
function section() { // friends and family, right on the Family screen
  var N = X.N, h = waiting() + asks() + '<h3>Friends and family</h3>', wk = X.monday(), me = pid();
  if (!connected()) return h + '<p class="soft">Compare scores, send challenges and race people anywhere. Anyone with the game can see your name, animal and scores. Kids, ask a parent first.</p><button class="btn main" data-a="circle">Connect me</button>';
  openId = CIRCLE.id; var m = net()[CIRCLE.id] || {}, some = Object.keys(m).some(friend), kin = {}; groups().forEach(function (g) { if (g.id !== CIRCLE.id) Object.keys(net()[g.id] || {}).forEach(function (k) { kin[k] = 1; }); });
  var l = shown(m).filter(function (p) { return p.pid !== me && (!some || friend(p.pid) || kin[p.pid]); }).concat([theirs(me, { at: Date.now(), d: JSON.stringify(mine()) })]).map(function (p) { return { p: p, n: p.k === wk ? p.c : 0 }; }).sort(function (a, b) { return b.n - a.n || a.p.name.localeCompare(b.p.name); });
  h += '<p class="soft small">' + (state === 'offline' ? 'Offline. Showing the last scores.' : 'Boards solved this week') + '</p><div class="board-list">' + l.map(function (x, i) { return i < 6 || x.p.pid === me ? line(x.p, x.n, i + 1, x.p.pid === me) : ''; }).join('') + '</div>' + (l.length < 2 ? '<p class="soft">It’s just you so far. Send the link and they’ll show up here.</p>' : '');
  h += '<button class="item" data-a="tab players"><span class="pic"><b class="pnum">' + count(CIRCLE) + '</b></span><span class="sp"><h3>' + (count(CIRCLE) === 1 ? 'Player' : 'Players') + ' so far</h3><span class="soft small">' + (some ? 'Find more people to add' : 'Find people and add them as friends') + '</span></span>' + IC.next + '</button>';
  return h + '<button class="btn main" data-a="invite">' + IC.share + 'Invite someone new</button><button class="btn" data-a="tellgame">Just share the game</button>' + (Object.keys(m).length > 1 ? '<div class="btns"><button class="btn" data-a="race">Race live</button><button class="btn" data-a="group ' + CIRCLE.id + '">All rankings</button></div>' : '') + (webBell() ? '<button class="set" role="switch" aria-checked="' + !!X.S.bell + '" data-a="bell"><span>Notifications<small>When someone invites or challenges you</small></span><i class="tog"></i></button>' : '') + (N && N.getApp ? '<button class="set" role="switch" aria-checked="' + !!(X.S.bell && N.instant) + '" data-a="bell"><span>Notifications<small>When someone invites or challenges you</small></span><i class="tog"></i></button>' + (X.S.bell && N.instant ? '<button class="set" role="switch" aria-checked="' + !!X.S.live + '" data-a="live"><span>Instant alerts<small>' + (X.S.live ? 'Android shows a “Listening for invites” note while this is on' : calm() ? 'Off: the game checks about every 15 minutes while it’s closed' : 'Off: alerts wait until you open the game') + '</small></span><i class="tog"></i></button>' + (!X.S.live && !calm() ? '<button class="btn" data-a="newapp">Get the newest app for quiet alerts</button>' : '') : '') : '');
}
function priv() { return '<h3>Your family groups</h3>' + groups().filter(function (g) { return g.id !== CIRCLE.id; }).map(function (g) { var l = net()[g.id] || {}; return '<button class="item" data-a="group ' + g.id + '"><span class="stackf">' + Object.keys(l).slice(0, 3).map(function (k) { return face(l[k].who); }).join('') + '</span><span class="sp"><h3>' + esc(g.name) + '</h3><span class="soft small">' + count(g) + ' camper' + (count(g) === 1 ? '' : 's') + '</span></span>' + IC.next + '</button>'; }).join('') + '<p class="soft small">A private ranking and shared camp, just for the people you invite.</p><button class="btn" data-a="newgroup">Start a family group</button><button class="btn" data-a="joingroup">I was sent an invite link</button>'; }
var TABS = [['c', 'Week'], ['t', 'Daily'], ['bt', 'Boss'], ['z', 'Blitz'], ['gb', '60 Seconds'], ['gf', 'Fuse'], ['gd', 'Dash'], ['h', 'Hike']];
function page(top) {
  var g = find(openId); if (!g) return '<div class="wrap">' + top('Group') + '<button class="btn" data-a="tab family">Back to Family</button></div>';
  var m = net()[g.id] || {}, me = pid(), wk = X.monday(), t = X.today(), all = shown(m); if (!m[me]) all.push(theirs(me, { at: Date.now(), d: JSON.stringify(mine()) }));
  var val = { c: function (p) { return p.k === wk ? p.c : 0; }, t: function (p) { return p.d === t ? p.t : 0; }, bt: function (p) { return p.bk === wk ? p.bt : 0; }, z: function (p) { return p.z; }, h: function (p) { return p.h; }, gb: function (p) { return p.gb; }, gf: function (p) { return p.gf; }, gd: function (p) { return p.gd; } }[tab], time = tab === 't' || tab === 'bt' || tab === 'gd';
  all.sort(function (a, b) { var x = val(a), y = val(b); if (!x || !y) return (y ? 1 : 0) - (x ? 1 : 0) || a.name.localeCompare(b.name); return tab === 'bt' && a.bs !== b.bs ? a.bs - b.bs : time ? x - y : y - x; });
  var tot = all.reduce(function (n, p) { return n + p.sv; }, 0), rank = 0;
  return '<div class="wrap"><button class="btn slim" data-a="tab family">' + IC.back + 'Family</button>' + top(esc(g.name)) + '<p class="soft small">' + (state === 'offline' ? 'Offline. Showing the last scores.' : count(g) + ' campers, ' + tot + ' boards solved together') + '</p><div class="btns"><button class="btn main" data-a="gplay">Play together</button><button class="btn" data-a="' + (g.id === CIRCLE.id ? 'invite' : 'ginvite') + '">' + IC.share + 'Invite</button></div>' + X.goalBox(all, g.id) +
    '<div class="seg cats" role="group" aria-label="Ranking">' + TABS.map(function (x) { return '<button data-a="gtab ' + x[0] + '" class="' + (tab === x[0] ? 'on' : '') + '" aria-pressed="' + (tab === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div><p class="soft small">' + { c: 'Boards solved since Monday', t: 'Today’s daily, fastest first', bt: 'This week’s boss, fastest first', z: 'Best Blitz', h: 'Best Long Hike', gb: 'Most tents in Sixty Seconds', gf: 'Most tents in Short Fuse', gd: 'Fastest Three-Board Dash' }[tab] + '</p>' +
    '<div class="board-list">' + all.map(function (p) { var v = val(p); return '<div' + (p.pid === me ? ' class="self"' : '') + '><b class="rank">' + (v ? ++rank : '') + '</b>' + face(p.who) + '<span class="sp">' + esc(p.name) + (p.pid === me ? ' <span class="soft small">you</span>' : '') + (tab === 'bt' && v && p.bs ? ' <span class="soft small">gentle</span>' : '') + '</span><b>' + (v ? time ? fmt(v) : v : '–') + '</b>' + (p.pid === me ? '' : '<button class="icon" data-a="gwho ' + p.pid + '" aria-label="Challenge or cheer ' + esc(p.name) + '">' + IC.next + '</button>') + '</div>'; }).join('') + '</div>' +
    (X.R.fam.campG === g.id ? '<p class="soft small">This group helps build your camp.</p>' : '<button class="btn" data-a="gcamp">Build my camp with this group</button>') + '<button class="btn" data-a="gleave">Leave this group</button></div>';
}
function mineToo(id) { return groups().filter(function (h) { return h.id !== CIRCLE.id && !(net()[h.id] || {})[id]; }); } // my groups this person isn't in
function poke(id) {
  var g = find(openId), p = (net()[g.id] || {})[id]; if (!p) return; var l = X.F.lastSolved();
  X.sheet('<div class="center col">' + face(p.who, 'huge') + '<h2>' + esc(p.name) + '</h2></div>' + Emo.row() + '<h3>Challenge ' + esc(p.name) + '</h3><div class="btns two">' + Object.keys(X.Q.GAMES).map(function (k) { return '<button class="btn" data-a="t ' + k + '">' + X.Q.GAMES[k].name + '</button>'; }).join('') + '</div><p class="soft small">Play now, and your score goes to them with the same boards.</p>' + (l.length ? '<p class="soft small">Or send a board you’ve solved. They race your time.</p>' + l.slice(0, 4).map(function (s, i) { return '<button class="item" data-a="d ' + i + '"><span class="sp"><h3>' + s.p.title + '</h3><span class="soft small">' + X.size(s.p) + '</span></span><b>' + fmt(X.F.total(s)) + '</b></button>'; }).join('') : '<p class="soft">Solve a board first, then send it from here.</p>') + (p.pk ? mineToo(id).map(function (h, i) { return '<button class="btn" data-a="g ' + i + '"' + (asked[h.id + id] ? ' disabled' : '') + '>' + (asked[h.id + id] ? 'Invited to ' : 'Invite to ') + esc(h.name) + '</button>'; }).join('') : '') + (g.id === CIRCLE.id || (net()[CIRCLE.id] || {})[id] ? '<button class="btn" data-a="f">' + (friend(id) ? 'Remove from friends' : 'Add as a friend') + '</button>' : '') + '<button class="btn" data-a="hide">Hide ' + esc(p.name) + '</button><button class="btn" data-a="x">Close</button>',
    { f: function () { befriend(id); X.hide(); X.show(X.view()); }, t: function (k) { X.hide(); X.Q.game(k, null, { p: p, via: g.id }); }, g: function (i, b) { b.disabled = true; sendInvite(mineToo(id)[i], { p: p, via: g.id }); }, hide: function () { X.S.hide[id] = 1; X.save(); X.hide(); X.show('group'); X.toast(p.name + ' is hidden from you.'); }, x: X.hide, c: function (k) { if (!Emo.ok(k)) return; if (Emo.wait()) return X.toast('One at a time.'); mail(g.id, id, { k: 'cheer', i: EMOTES[k].b, m: k }).then(function () { X.toast(EMOTES[k].e + ' sent'); }, function () { X.toast('Couldn’t send. Check your connection.'); }); }, d: function (i) { X.hide(); mail(g.id, id, { k: 'dare', c: X.F.dareCode(l[i]) }).then(function () { X.toast('Challenge sent to ' + p.name + '.'); }, function () { X.toast('Couldn’t send. Check your connection.'); }); } });
}
function together() {
  var g = find(openId), others = shown(net()[g.id] || {}).filter(function (p) { return p.pid !== pid(); }).sort(function (a, b) { return (friend(b.pid) ? 1 : 0) - (friend(a.pid) ? 1 : 0) || b.at - a.at; }).slice(0, 24).map(function (p) { return p.pid; }); if (!others.length) return X.toast('Invite someone to the group first.'); var on = {};
  function row() { return others.map(function (k) { var p = net()[g.id][k]; return '<button data-a="p ' + k + '" class="' + (on[k] ? 'on' : '') + '" aria-pressed="' + !!on[k] + '">' + face(p.who) + esc(p.name) + '</button>'; }).join(''); }
  function go(team) { var l = Object.keys(on).filter(function (k) { return on[k]; }); if (!l.length) return X.toast('Pick who to invite.'); X.hide(); var rid = rand(10); X.F.hostOnline(wire(g.id), rid, team, function () { l.forEach(function (k) { mail(g.id, k, { k: 'room', r: rid, team: team ? 1 : 0 }).catch(function () {}); }); }); }
  if (others.length === 1) on[others[0]] = 1;
  X.sheet('<h2>Play together</h2><p class="soft">Pick up to 7 people. Anyone with notifications on gets told. Text anyone else to open the game.</p><div class="people">' + row() + '</div><button class="btn main" data-a="race">Race each other</button><button class="btn main" data-a="team">Team up on a boss</button><button class="btn" data-a="x">Close</button>', { p: function (k) { if (!on[k] && Object.keys(on).filter(function (q) { return on[q]; }).length >= 7) return X.toast('Seven is the most.'); on[k] = !on[k]; $('#sheet .people').innerHTML = row(); }, race: function () { go(false); }, team: function () { go(true); }, x: X.hide });
}

/* ---------- a room: the same messages as a Wi-Fi race, carried by the database ---------- */
function wire(gid) {
  var path, src = null, queue = [], sending = false, dead = false, ids = {}, back = {}, seen = {}, done = {}, next = 1, me = rand(12), host = false, beat = null, last = 0, heard = false, W = { online: true }, way, ready, fresh = true, started = false, clock = Date.now(), said = 0, gone = false;
  function up(kind, id, text) { if (!dead) setTimeout(function () { if (!dead || kind === 'left' || kind === 'fail') window.onLink(kind, id, text); }, 0); }
  function out() { return host ? 'down' : 'up'; }
  function flush() { // one write at a time keeps messages in order; everything waiting goes in one write
    if (sending || !queue.length || dead || gone) return; sending = true; var b = [], n = 0; while (queue.length && (n += queue[0][1].length * 1.2 + 24) < 4000 || !b.length) b.push(queue.shift());
    var id = key(), tries = 0;
    (function put() { once('PUT', path + '/' + out() + '/' + id, note({ f: me, b: b })).then(function () { sending = false; if (host) setTimeout(function () { if (!dead) once('DELETE', path + '/down/' + id).catch(function () {}); }, 60000); flush(); }, function () { if (dead) return; if (++tries > 30) { up('left', 0, ''); return; } setTimeout(put, Math.min(4000, 500 * tries)); }); })();
  }
  function got(id, v) {
    if (done[id]) return; var o = v && open1(v); if (!o || !Array.isArray(o.b) || typeof o.f !== 'string' || o.f === me) return; done[id] = 1;
    if (host) {
      once('DELETE', path + '/up/' + id).catch(function () {}); if (!ids[o.f]) { if (next > 7) return; ids[o.f] = next; back[next++] = o.f; } var n = ids[o.f]; if (o.bye) { delete seen[n]; return up('left', n, ''); } seen[n] = Date.now(); o.b.forEach(function (x) { if (typeof x[1] === 'string') up('msg', n, x[1]); });
    } else { last = Date.now(); heard = true; o.b.forEach(function (x) { if ((!x[0] || x[0] === me) && typeof x[1] === 'string') up('msg', 0, x[1]); }); }
  }
  function tune() { // (re)open the line; anything missed meanwhile is still waiting in the room
    if (dead) return; if (src) src.close(); fresh = true; var e = src = new EventSource(BASE + path + '/' + way + '.json');
    e.onopen = function () { fresh = true; };
    e.addEventListener('put', function (ev) {
      var m; if (e !== src) return; try { m = JSON.parse(ev.data); } catch (x) { return; }
      if (m.path !== '/') { if (m.data) got(m.path.slice(1), m.data); return; }
      var snap = fresh; fresh = false; if (!started) { started = true; clearTimeout(limit); ready(); }
      if (m.data) Object.keys(m.data).sort().forEach(function (k) { got(k, m.data[k]); }); else if (!snap && !host) { gone = true; up('left', 0, ''); }
    });
    e.addEventListener('cancel', function () { if (e === src) up(started ? 'left' : 'fail', 0, 'nocode'); });
    e.onerror = function () { if (e === src && e.readyState === 2) { src = null; setTimeout(function () { if (!src) tune(); }, 1500); } };
  }
  var limit = 0; function listen(w, f) { way = w; ready = f; limit = setTimeout(function () { if (!started) up('fail', 0, 'nonet'); }, 25000); tune(); }
  function slept() { var now = Date.now(), gap = now - clock; clock = now; if (gap < 7000) return false; last += gap; Object.keys(seen).forEach(function (n) { seen[n] += gap; }); return true; } // the phone was locked or in another app
  function awake() { if (dead || document.hidden) return; slept(); tune(); if (!host) up('back', 0, ''); }
  document.addEventListener('visibilitychange', awake); window.addEventListener('online', awake);
  W.host = function (rid) {
    host = true; path = '/g/' + gid + '/room/' + rid; call('PUT', path + '/info/open', note({ f: me, b: [] })).catch(function () {}).then(function () { if (!dead) listen('up', function () { up('open', 0, ''); }); });
    beat = setInterval(function () { slept(); Object.keys(seen).forEach(function (n) { if (Date.now() - seen[n] > 90000) { delete seen[n]; up('left', +n, ''); } }); }, 3000);
  };
  W.join = function (rid) {
    path = '/g/' + gid + '/room/' + rid; last = Date.now(); listen('down', function () { last = Date.now(); up('open', 0, ''); }); var asking = false;
    beat = setInterval(function () { // quiet for a while: is the room still there?
      slept(); var q = Date.now() - last; if (!heard && q > 5000 && !said) { said = 1; up('slow', 0, ''); } if (q < (heard ? 30000 : 14000) || asking) return; asking = true;
      once('GET', path + '/info/open').then(function (v) { asking = false; if (!v || q > 6e5) up(heard ? 'left' : 'fail', 0, 'gone'); else if (!heard) up('back', 0, ''); }, function () { asking = false; });
    }, 3000);
  };
  W.send = function (t) { queue.push([0, t]); flush(); };
  W.sendTo = function (id, t) { if (back[id]) { queue.push([back[id], t]); flush(); } };
  W.unlink = function () {
    if (dead) return; dead = true; clearInterval(beat); clearTimeout(limit); document.removeEventListener('visibilitychange', awake); window.removeEventListener('online', awake); if (src) src.close(); src = null;
    if (host) { call('DELETE', path).catch(function () {}); setTimeout(function () { call('DELETE', path).catch(function () {}); }, 4000); } else if (!gone) once('PUT', path + '/up/' + key(), note({ f: me, b: [], bye: 1 })).catch(function () {});
  };
  return W;
}
return { sendDare: sendDare, challenge: challenge, champs: champs, offer: function (i) { if (X.S.invites[i]) offer(X.S.invites[i]); }, CIRCLE: CIRCLE, connect: connect, connected: connected, priv: priv, race: function () { openId = CIRCLE.id; together(); }, welcome: welcome, ask: ask, compare: compare, rank: rank, playersPage: playersPage, mountPlayers: mountPlayers, flip: flip, addback: addback, nofriend: nofriend, goPrivate: function () { openId = CIRCLE.id; drop(); }, bell: bell, live: live2, newApp: function () { X.N.getApp(); }, section: section, page: page, create: create, join: join, parse: parse, invite: invite, leave: drop, open: function (id) { openId = id; X.show('group'); sync(); }, setTab: function (t) { tab = t; }, poke: poke, together: together, inbox: openMail, answer: answer, people: people, campCount: campCount, dirty: dirty, sync: sync, build: function () { X.R.fam.campG = openId; X.save(); X.toast('This group now builds your camp.'); }, count: function () { return (X.S.inbox || []).length + (X.S.invites || []).length; }, code: code, get state() { return state; } };
};
