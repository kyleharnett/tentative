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
  cut.dataset.dread = boss && boss.legend ? 1 : 0; cut.innerHTML = '<div class="reel"></div><i class="lb"></i><i class="lb low"></i><div class="cast me">' + critter(me.who) + '</div><div class="cast foe">' + (boss ? X.img('boss_' + boss.k) : '') + '</div><div class="cast thing"></div><div class="line" aria-live="polite"></div><button class="cutskip">Skip</button>'; if (boss) X.voice(boss.k);
  function next() {
    if (Date.now() < ready) return; ready = Date.now() + 260; var b = beats[++i]; if (!b) return finish();
    var reel = cut.querySelector('.reel'), bg = b.bg && 'camp_' + b.bg + (b.stage === undefined ? X.stage() : b.stage);
    if (bg && reel.dataset.bg !== bg) { reel.dataset.bg = bg; var im = document.createElement('div'); im.className = 'shot s' + i % 3; im.style.backgroundImage = 'url(img/' + bg + '.webp)'; reel.appendChild(im); if (reel.children.length > 2) reel.removeChild(reel.firstChild); }
    cut.className = 'by-' + (b.by || 'none') + (b.fx ? ' fx-' + b.fx : '') + (b.away ? ' gone' : '') + (b.whole ? ' whole' : ''); if (b.fx) { void cut.offsetWidth; cut.classList.add('now'); }
    var th = cut.querySelector('.thing'); th.innerHTML = b.prop ? X.img(b.prop) : ''; th.classList.toggle('on', !!b.prop);
    cut.querySelector('.line').innerHTML = (b.by ? '<b>' + esc(b.by === 'me' ? me.name : boss.name) + '</b>' : '') + '<p>' + b.say + '</p><small>Tap to go on</small>';
    X.hush(); if (b.by === 'boss' && boss) X.talk(boss.k, b.say); X.snd(b.fx === 'lunge' ? boss.sound : b.fx === 'eyes' ? 'creak' : b.fx === 'boom' || b.fx === 'shake' || b.fx === 'dark' ? 'boom' : b.fx === 'win' ? 'win' : 'x');
  }
  function finish() { if (!cutEnd) return; X.hush(); cutEnd = null; cut.hidden = true; cut.innerHTML = ''; cutBoss = null; if (then) then(); X.music(); }
  cut.onclick = function (e) { if (e.target.closest('.cutskip')) finish(); else next(); };
  next(); X.music();
}
/* the camp grew: fade from how it was to how it is */
function reveal(from, to) { scene([{ bg: 'day', stage: from, say: 'While your family was out solving boards, something turned up at camp.', away: 1, whole: 1 }, { bg: 'day', stage: to, fx: 'win', say: '<strong>' + CAMP[to][1] + '!</strong> ' + CAMP[to][0] + ' boards solved together.', away: 1, whole: 1 }], function () { X.celebrate(); }); }

/* ---------- bosses ---------- */
var OLD = [
  { k: 'raccoon', name: 'Rascal', what: 'the marshmallow thief', trick: 'steal', tip: 'He swipes one of your ✕ marks every 12 seconds. Remember your reasoning.', full: ['7N'], soft: ['6E'], bg: 'night',
    open: [['', 'Late at night, something rustles by the picnic table.', 'p_mallow'], ['boss', 'Ooh, marshmallows. And look at all these little ✕ marks. Mine now!'], ['me', 'Hey! Those took me ages!']],
    end: [['boss', 'Fine, fine. Take your camp back. You’re quick.'], ['me', 'You can stay for one marshmallow. One.']], jeer: ['Yoink!', 'Finders keepers!', 'You weren’t using that, were you?'],
    taunt: ['Mmm, tastes like victory. And marshmallow.', 'I’m not a thief. I’m a collector!', 'Is that a snack behind you? Made you look!', 'My paws are quicker than your brain!'], good: ['Hey! I was napping there!', 'Okay, that was pretty good.', 'Lucky guess, camper!'], lose: 'Too slow! Thanks for the snacks!' },
  { k: 'frog', name: 'Croaker', what: 'the weather-maker', trick: 'fog', tip: 'Fog rolls in, then lifts for a few seconds. Can’t wait? Tap a cloud to blow it away.', full: ['8N'], soft: ['6E'], bg: 'day',
    open: [['', 'A grey mist rolls in off the lake.'], ['boss', 'Lovely day for a fog. Can’t have you seeing where you’re going!'], ['me', 'I’ll wait it out. Fog always moves.']],
    end: [['boss', 'Ribbit. You saw right through me.'], ['me', 'The canoe’s yours if you clear the lake.']], jeer: ['Lost already?', 'Can’t see a thing, can you?', 'More fog, I think.'],
    taunt: ['I croak, you choke. That’s the deal.', 'Is it foggy, or do you need glasses?', 'Time’s fun when you’re having flies!', 'Ribbit. That’s frog for good luck.'], good: ['How did you see that?', 'Hopping mad! I’m hopping mad!', 'Hmph. Beginner’s luck.'], lose: 'Lost in the fog! Follow my voice. No, the other way.' },
  { k: 'owl', name: 'Professor Hoot', what: 'who turns out the lights', trick: 'dark', tip: 'You can only see near your last tap and around your tents. Tap around to explore.', full: ['8H'], soft: ['7E'], bg: 'night',
    open: [['', 'Every lantern in camp goes out at once.', 'p_lantern_off', 'dark'], ['boss', 'I give hints all day long. Tonight you get none. Whooo needs light?'], ['me', 'My tents still glow. That’s enough.']],
    end: [['boss', 'Splendid reasoning. Full marks.'], ['me', 'Does this mean my hints are safe?']], jeer: ['Hooo dear.', 'Think it through.', 'That one was in the textbook.'],
    taunt: ['Whooo turned out the lights? I did.', 'I shall be marking this in red ink.', 'Take your time. I’m up all night.', 'This will be on the exam.'], good: ['A most logical tent.', 'Hoo hoo! Somebody studied.', 'Correct. How irritating.'], lose: 'See me after class.' },
  { k: 'moose', name: 'Big Antlers', what: 'on the charge', trick: 'charge', tip: 'Finish before he reaches camp. A mistake brings him 20 seconds closer.', full: ['8H'], soft: ['7E'], time: [300, 420], bg: 'day',
    open: [['', 'The ground starts to shake.', '', 'shake'], ['boss', 'THIS IS MY MEADOW. I’M COMING THROUGH!', '', 'shake'], ['me', 'Then I’d better get these tents up fast.']],
    end: [['boss', 'Hm. You left room for me to walk through. Very thoughtful.'], ['me', 'No two tents touching. It’s the rule.']], jeer: ['Closer!', 'MOVE IT!', 'I can smell the pancakes!'],
    taunt: ['HERE I COME!', 'Do these antlers make me look fast?', 'I brake for nobody! I don’t have brakes!', 'Save me some maple syrup!'], good: ['Whoa! Nearly tripped on that one!', 'Who put a tent there?', 'Not bad for a two-legger!'], lose: 'CAMP FLATTENED! Got any pancakes?' },
  { k: 'bear', name: 'Old Grizz', what: 'king of the campground', trick: 'all', tip: 'Three boards, one set of lanterns. He borrows a trick for each: stealing, fog, then darkness.', full: ['7N', '8H', '9H'], soft: ['5E', '6E', '7E'], bg: 'night',
    open: [['', 'The forest goes quiet. Too quiet.'], ['boss', 'So you’re the one who beat Rascal, Croaker, Hoot and Antlers.', '', 'shake'], ['boss', 'This has been my campground for forty winters. Prove you belong here.', '', 'boom'], ['me', 'Three boards. You’re on.']],
    end: [['boss', 'Forty winters, and nobody has ever pitched a camp like that.'], ['me', 'There’s room at the fire. There’s always room.'], ['', 'And that is how Old Grizz got his own chair by the campfire.', 'p_trophy']], jeer: ['Grrr. Sloppy.', 'My cubs pitch better.', 'Is that all?'],
    taunt: ['I’ve eaten picnics tougher than you.', 'You woke me up for this?', 'Forty winters. Forty campers. Zero wins.', 'Take your time. I’m a bear. I can wait.'], good: ['Hrrm. Not bad, cub.', 'You’re starting to annoy me.', 'So you can pitch a tent. So what?'], lose: 'Come back when you’ve grown some fur, cub.' }
];
var SAY = { steal: 'swipes a ✕ every 12 seconds', fog: 'brings drifting fog', dark: 'turns out the lights', charge: 'is on the way to your camp', leaf: 'buries squares in leaves', ice: 'freezes squares solid', flip: 'turns the board upside down', paint: 'keeps changing the colours' };
var SAY2 = { leaf: 'drop leaves', steal: 'swipe your ✕ marks', ice: 'freeze squares', paint: 'change the colours' };
var TIP = { steal: 'One of your ✕ marks gets swiped every 12 seconds.', fog: 'Fog rolls in, then lifts for a few seconds. Tap a cloud to blow it away.', dark: 'You can only see near your last tap and around your tents.', charge: 'Finish before time runs out. A mistake costs 20 seconds.', leaf: 'Leaves keep landing on the board. Tap one to brush it off.', ice: 'Frozen squares can’t be touched until they thaw.', flip: 'The board turns upside down every 16 seconds.', paint: 'The patches change colour every 12 seconds. Their shapes stay put.', all: 'Three boards, one set of lanterns, and a new pair of tricks each time.',
  stalk: 'Eyes on the board! Tap them before he pounces.', dim: 'Your light is shrinking. Tap a firefly to fill it up.', tide: 'The water is rising. Pitching a tent pushes it back.', roots: 'Tap a root to cut it.', forget: 'The patches will fade. Remember them.', thief: 'Crows are after your tents. Tap them off.', web: 'Tap the spider to drive her off. Tap a web twice.', decoy: 'Some of these tents are fake. Tap them down.', watch: 'When the whistle blows, get ready to freeze.', freeze: 'Keep marking. If you stop, the board ices over.' };
var BOSSES = OLD.concat(CAST.map(function (c) {
  var l = c[10], t = c[3].split(' '), b = { k: c[0], name: c[1], what: c[2], trick: t.indexOf('charge') >= 0 ? 'charge' : t[0], tricks: t, tip: t.map(function (x) { return TIP[x]; }).join(' '), full: c[4].split(' '), soft: c[5].split(' '), time: c[6] || null, bg: c[7], song: c[8], pace: c[9],
    open: [['', l[0], '', c[7] === 'night' ? 'dark' : 'shake'], ['boss', l[1]], ['me', l[2]]], end: [['boss', l[3]], ['me', l[4]]], jeer: l[5], taunt: l[6], good: l[7], lose: l[8] };
  if (t[0] === 'all') { b.tricks = null; b.rounds = [['leaf', 'ice'], ['flip', 'fog'], ['paint', 'steal']]; } return b;
}));
LEGENDS.forEach(function (b) { b.legend = 1; b.trick = 'legend'; b.bg = 'night'; b.song = 'm_dread'; });
/* how hard: 0 easy, 1 hard, 2 nightmare. What's kept per boss in S.boss: .5 beaten as a team, 1 easy, 2 hard, 3 nightmare */
var level = 0, LEVELS = ['Easy', 'Hard', 'Nightmare'], PAY = [15, 40, 100];
function medal(v, big) {
  var m = v >= 3 ? ['#FFD24A', '#C98A12', '#7A3FC0', 'Nightmare'] : v >= 2 ? ['#E8EEF3', '#9AA9B6', '#2F6FA8', 'Hard'] : v >= 1 ? ['#DFA06A', '#9A5A2A', '#3F8A5A', 'Easy'] : v ? ['#8FE0D0', '#2F9080', '#2F7A6C', 'Team'] : ['#9AA5A266', '#7A858266', '#7A858244', ''];
  return '<svg class="mdl' + (big ? ' big' : '') + '" viewBox="0 0 32 36" aria-hidden="true"><path d="M8 1h7l3 11h-7zM24 1h-7l-3 11h7z" fill="' + m[2] + '"/><circle cx="16" cy="22" r="12.500" fill="' + m[1] + '"/><circle cx="16" cy="21.500" r="10.500" fill="' + m[0] + '"/>' + (v && v < 1 ? '<g fill="#1F5A50"><circle cx="12" cy="18.500" r="2.600"/><circle cx="20" cy="18.500" r="2.600"/><path d="M7.500 27c0-6 9-6 9 0zM15.500 27c0-6 9-6 9 0z"/></g>' : v ? '<path d="M16 14.500l2.100 4.300 4.800.700-3.500 3.300.900 4.700-4.300-2.300-4.300 2.300.900-4.700-3.500-3.300 4.800-.700z" fill="' + m[1] + '"/>' : '') + '</svg>';
}
function rank(v) { return v >= 3 ? 'beaten on Nightmare' : v >= 2 ? 'beaten on Hard' : v >= 1 ? 'beaten on Easy' : v ? 'beaten as a team' : 'not beaten yet'; }
/* Nightmare: the same boss with two lanterns, bigger boards and one more trick */
function nightly(b) {
  if (b.night) return b; var o = {}, i = BOSSES.indexOf(b), more = ['leaf', 'steal', 'ice', 'paint']; Object.keys(b).forEach(function (k) { o[k] = b[k]; }); o.night = 1;
  function plus(t, j) { var l = more.filter(function (x) { return t.indexOf(x) < 0; }); return t.concat(l[(i + j) % l.length]); }
  if (b.rounds || b.trick === 'all') o.rounds = (b.rounds || [['steal'], ['fog'], ['dark']]).map(plus); else { o.tricks = plus(b.tricks || [b.trick], 0); o.extra = o.tricks[o.tricks.length - 1]; }
  o.full = b.full.map(function (z) { return z.slice(-1) === 'N' ? '9H' : parseInt(z, 10) < 9 ? '10H' : '9U'; }); if (b.time) o.time = [Math.round(b.time[0] * 1.5), 0]; return o;
}
/* every boss drops something that can't be bought */
function prize(k) { var l = LOOT[k]; return l ? KINDS[l[0]][l[1]].name.toLowerCase() : ''; }
function take(k) { var l = LOOT[k]; if (!l || X.S.own[l[0]].indexOf(l[1]) >= 0) return null; X.S.own[l[0]].push(l[1]); return l; }
var waiting = 0;
function masks() { var l = Object.keys(X.S.boss || {}).filter(function (k) { return X.S.boss[k] >= 2 && X.S.own.who.indexOf('b_' + k) < 0; }).map(function (k) { X.S.own.who.push('b_' + k); return ['who', 'b_' + k]; }); return l.concat(Object.keys(X.S.boss || {}).filter(function (k) { return X.S.boss[k] === 3 && X.S.own.who.indexOf('g_' + k) < 0; }).map(function (k) { X.S.own.who.push('g_' + k); return ['who', 'g_' + k]; })); } // beaten alone on Hard: play as them. On Nightmare: in gold
function claim() { // prizes from bosses beaten before there were prizes, or beaten as a team
  clearTimeout(waiting); if (window.TL_QUIET || !X.S.boss) return; if (!X.idle()) { if (X.atCamp()) waiting = setTimeout(claim, 1200); return; } var got = Object.keys(X.S.boss).map(take).filter(Boolean).concat(masks()); if (!got.length) return; X.save(); X.snd('win'); X.celebrate();
  X.sheet('<div class="center"><h2>' + (got.length === 1 ? 'A prize for you!' : got.length + ' prizes for you!') + '</h2><p class="soft">From the bosses you’ve beaten. Beat one on Hard and you can play as them.</p></div><div class="gear">' + got.map(function (l) { return '<div class="won1">' + X.pic(l[0], l[1]) + KINDS[l[0]][l[1]].name + '</div>'; }).join('') + '</div><button class="btn main" data-a="s">See them in the Store</button><button class="btn" data-a="x">Later</button>', { s: function () { X.hide(); X.show('shop'); }, x: function () { X.hide(); } }, null, function () { X.hide(); });
}
var GANGS = ['The Fern Hollow gang', 'The troublemakers', 'Party crashers', 'The show-offs', 'Campfire legends'];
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

function start(b, hold) { var easy = !b.legend && level === 0; if (level === 2 && !b.legend && !b.week && !hold) b = nightly(b); var r = { kind: 'boss', q: 1, b: b, title: b.name, lamps: b.night ? 2 : 3, night: !!b.night, list: easy ? b.soft : b.full, at: 0, t: 0, left: b.time ? b.time[easy ? 1 : 0] : 0, max: b.time ? b.time[easy ? 1 : 0] : 0, soft: easy, miss: 0 }; if (!hold) deal(r); return r; }
function trickNow(r) { return !r.b ? [] : r.b.rounds ? r.b.rounds[r.at] || [] : r.b.tricks || (r.b.trick === 'all' ? [['steal', 'fog', 'dark'][r.at]] : [r.b.trick]); }
function has(r, t) { return r.tricks && r.tricks.indexOf(t) >= 0; }

/* ---------- weekly boss: the same boss, board and pair of tricks on every phone ---------- */
var PAIRS = [['steal', 'fog'], ['fog', 'dark'], ['steal', 'dark'], ['fog', 'charge'], ['steal', 'charge'], ['dark', 'charge']], NEW = PAIRS.concat([['leaf', 'steal'], ['ice', 'fog'], ['flip', 'steal'], ['paint', 'fog'], ['leaf', 'charge'], ['ice', 'dark'], ['flip', 'charge'], ['paint', 'leaf']]);
function wkNo() { var p = X.monday().split('-'); return Math.round(Date.UTC(+p[0], p[1] - 1, +p[2]) / 6048e5); }
function bounty() { var w = wkNo(), wide = X.monday() > '2026-12-28', b = wide ? BOSSES[w * 7 % BOSSES.length] : BOSSES[w % 5], t = wide ? NEW[w * 3 % NEW.length] : PAIRS[w % 6], o = {}; Object.keys(b).forEach(function (k) { o[k] = b[k]; }); o.tricks = t; o.rounds = null; o.trick = t.indexOf('charge') >= 0 ? 'charge' : t[0]; o.time = o.trick === 'charge' ? [360, 480] : null; o.week = X.monday(); o.full = [['8N', '8H', '9H'][w % 3]]; o.soft = ['6E']; o.tip = 'This week ' + b.name + ' ' + SAY[t[0]] + ' and ' + SAY[t[1]] + '. Everyone gets the same board. A mistake adds 15 seconds to your time.'; o.open = [['', 'A poster is nailed to the camp sign: WANTED, ' + b.name + '.', 'p_post'], ['boss', 'I’ve been practising. This time I brought two tricks.'], ['me', 'Good. I was getting bored.']]; o.end = [['boss', 'Same time next week?'], ['me', 'I’ll put the kettle on.']]; return o; }
function weekly() { if (!X.F.me()) return X.F.person(null, weekly); var b = bounty(); scene(beats(b.open, b), function () { ask(b, function () { var r = start(b, true); seeded(r.list[0], wkNo() * 7919 + (level ? 3 : 5), function (raw) { r.raws = [raw]; deal(r); }); }); }, b); }
function seeded(z, seed, f) { var m = Gen.maker(Gen.random(seed)); (function go() { var end = Date.now() + 14, b = null; while (!b && Date.now() < end) b = m.attempt(parseInt(z, 10), z.slice(-1)); if (b) f(z.slice(-1) + b.s); else setTimeout(go, 0); })(); }
function ask(b, go) {
  if (!b.legend) {
    var v = b.week ? 0 : wins()[b.k] || 0, l = b.week ? 2 : 3, h = '', acts = { x: function () { X.hide(); } };
    for (var i = 0; i < l; i++) { (function (i) {
      var shut = i === 2 && v < 2, won = v >= i + 1, ex = i === 2 && !shut && nightly(b).extra; acts['e' + i] = function () { level = i; X.hide(); go(); };
      var what = i === 0 ? b.week ? 'A small board' : 'Smaller boards, and slower tricks' : i === 1 ? b.week ? 'The real thing' : won ? 'Their icon is yours' : 'Win to play as ' + b.name : shut ? 'Beat ' + b.name + ' alone on Hard first' : won ? 'The golden icon is yours' : 'Two lanterns, bigger boards, ' + (ex ? 'and they also ' + SAY2[ex] : 'extra tricks') + '. Win a golden icon';
      h += '<button class="item lvl' + (i === 2 ? ' nm' : '') + '" data-a="e' + i + '"' + (shut ? ' disabled' : '') + '>' + (b.week ? '' : medal(won ? i + 1 : 0, 1)) + '<span class="sp"><h3>' + LEVELS[i] + '</h3><span class="small">' + what + '</span></span>' + (shut ? '' : '<b class="purse">+' + (b.week ? [25, 40][i] : won ? 5 : PAY[i]) + ' ' + MALLOW + '</b>') + '</button>';
    })(i); }
    return X.sheet('<div class="center col pickl">' + X.img('boss_' + b.k, 'bossbig') + '<h2>' + b.name + '</h2><p class="soft">' + b.tip + ' No hints.</p></div>' + h + '<button class="btn" data-a="x">Not yet</button>', acts);
  }
  X.sheet('<div class="center col">' + X.img('boss_' + b.k, 'bossbig') + '<h2>' + b.name + '</h2><p class="soft">' + b.tip + ' No hints.</p>' + (b.legend ? '<p class="soft small">Three boards, one set of lanterns, and no easy setting. A little spooky for small campers.</p>' : '') + '</div><button class="btn main" data-a="go">' + (b.legend ? 'Face ' + b.name.replace('The ', 'the ') : 'Fight for the camp') + '</button><button class="btn" data-a="x">Not yet</button>', { go: function () { X.hide(); go(); }, x: function () { X.hide(); } }); }
function hunters() { // everyone's best this week, Hard first
  var wk = X.monday(), l = X.R.people.filter(function (p) { return p.s.weekly && p.s.weekly.k === wk; }).map(function (p) { return { name: p.name, who: p.who, t: p.s.weekly.t, soft: p.s.weekly.soft }; }).concat(X.F.away().filter(function (p) { return p.bk === wk && p.bt; }).map(function (p) { return { name: p.name, who: p.who, t: p.bt, soft: p.bs }; }));
  return l.sort(function (a, b) { return (a.soft - b.soft) || a.t - b.t; });
}

/* ---------- team up: one board and one set of lanterns shared by every phone in the room ---------- */
function teamBoards(i, soft, f) { var l = soft ? BOSSES[i].soft : BOSSES[i].full, out = []; (function go() { if (out.length === l.length) return f(out); fetch(l[out.length], function (raw) { out.push(raw); go(); }); })(); }
function team(i, raws, soft, link) { level = soft ? 0 : 1; var r = start(BOSSES[i], true); r.team = link; r.raws = raws; r.early = []; deal(r); }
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
  g.hist = []; X.redraw(); pitched(); if (tent) { X.snd('tent'); X.say(name + ' pitched a tent.'); } if (o.s) { heckle('jeer'); X.say('A ✕ is gone.'); }
  if (X.tents().length === g.n) X.win();
}
function dimmed() { var r = X.G.race; strip(); if (r.lamps === 0) { var g = X.G; g.over = true; wait(800, function () { if (X.G === g) { g.over = false; lost('Your lanterns went out.'); } }); } }

/* ---------- drawing boards for multi-round play ---------- */
var stock = {}, maker = Gen.maker(Math.random), jobs = [];
function fetch(z, f) { if (stock[z]) { var s = stock[z]; stock[z] = null; return f(s); } jobs.push([z, f]); if (jobs.length === 1) slice(); }
function slice() { var j = jobs[0], end = Date.now() + 12, b = null; if (!j) return; while (!b && Date.now() < end) b = maker.attempt(parseInt(j[0], 10), j[0].slice(-1)); if (b) { jobs.shift(); j[1](j[0].slice(-1) + b.s); } if (jobs.length) setTimeout(slice, 0); }
function ahead(r) { if (r.game) { if (!r.game.boards || r.at + 1 < r.game.boards) ready1(r, r.at + 1, function () {}); return; } if (r.raws) return; var z = size(r, r.at + 1); if (z && !stock[z]) fetch(z, function (s) { stock[z] = s; }); }
var CLIMB = ['5E', '6E', '7E', '7N', '8N', '8H', '9N', '9H', '8U', '10H', '9U', '10U'];
function size(r, i) { return r.kind === 'hike' ? CLIMB[Math.min(i, CLIMB.length - 1)] : r.list[i]; }
/* Against the clock. A seed decides every board, so a challenge is the same game for both people. */
var GAMES = {
  burst: { name: 'Sixty Seconds', what: 'Pitch as many tents as you can in one minute. A mistake costs 5 seconds.', pic: 'p_lantern_on', left: 60, miss: 5, unit: 'tent', z: function (i) { return i < 4 ? '5E' : i < 9 ? '6E' : '7E'; } },
  fuse: { name: 'Short Fuse', what: 'You start with 30 seconds. Every tent adds 3, every mistake burns 8. How long can you last?', pic: 'p_mallow', left: 30, max: 60, add: 3, miss: 8, unit: 'tent', z: function (i) { return i < 2 ? '5E' : i < 5 ? '6E' : i < 8 ? '7E' : i < 11 ? '7N' : '8N'; } },
  dash: { name: 'Three-Board Dash', what: 'Three boards back to back, fastest total time. A mistake adds 10 seconds.', pic: 'p_compass', boards: 3, miss: 10, unit: '', z: function (i) { return ['5E', '6E', '7E'][i]; } },
  blitz: { name: 'Blitz', what: 'Clear as many boards as you can in 3 minutes. A clean board wins back 5 seconds, and every third clean one in a row wins 15. A mistake costs 10.', pic: 'p_duel', left: 180, miss: 10, unit: 'board', z: function (i) { return i < 3 ? '5E' : i < 8 ? '6E' : i < 14 ? '7E' : '8E'; } }
};
function score(r) { return r.kind === 'dash' ? Math.max(1, r.t) : r.kind === 'blitz' ? r.at : r.n; }
function better(k, a, b) { return k === 'dash' ? a < b : a > b; }
function shows(k, v) { return k === 'dash' ? fmt(v) : v + ' ' + GAMES[k].unit + (v === 1 ? '' : 's'); }
function gameOf(id) { var a = String(id).split(':'); return a.length === 3 && a[0] === 'g' && GAMES.hasOwnProperty(a[1]) && /^[1-9]\d{0,6}$/.test(a[2]) ? { k: a[1], seed: +a[2] } : null; }
function game(k, o, to, seed) { // o: whose challenge this answers; to: who gets it when it's done
  var g = GAMES[k]; deal({ kind: k, q: 1, game: g, title: g.name, seed: seed || 1 + Math.floor(Math.random() * 9e6), at: 0, t: 0, n: 0, miss: 0, left: g.left, max: g.left, o: o || null, to: to || null, pre: {} });
}
function ready1(r, i, f) { // the board for round i, made once
  var p = r.pre[i]; if (typeof p === 'string') return f(p); if (p) return p.push(f); r.pre[i] = [f]; Gen.seeded(r.game.z(i), r.seed * 64 + i, function (raw) { var l = r.pre[i]; r.pre[i] = raw; l.forEach(function (h) { h(raw); }); });
}
function code(r) { var m = X.F.me(); return X.F.encode(['g:' + r.kind + ':' + r.seed, m.name, m.who, score(r) + 1, []].concat(r.o ? [[r.o.name, r.o.t]] : [])); }
function finish(r) {
  var g = X.G, k = r.kind, v = score(r), old = X.S[k] || 0, best = v > 0 && (!old || better(k, v, old)), pay = k === 'dash' ? 5 : Math.min(10, Math.floor(v / (k === 'blitz' ? 2 : 4))), o = r.o; g.over = true; X.foot(); if (best) X.S[k] = v; X.S.feat[k] = 1; X.S.mallow += pay; X.save();
  var won = o && better(k, v, o.t - 1), tie = o && v === o.t - 1, m = X.F.me(); if (o) X.F.settle('g:' + k + ':' + r.seed, o, won); if (o && o.from) X.answer(o.from, code(r)); if (r.to && v) X.sendDare(r.to, code(r)); if (best || won) { X.celebrate(); X.snd('win'); } else X.snd('boom');
  function out() { X.hide(); X.show('clock'); }
  X.sheet('<div class="center col"><h2>' + (o ? tie ? 'A dead heat!' : won ? 'You beat ' + esc(o.name) + '!' : esc(o.name) + ' keeps the lead' : k === 'dash' ? 'Dash done' : k === 'fuse' ? 'Fizzled out' : 'Time’s up') + '</h2>' + (o ? X.F.versus({ who: m.who, name: m.name, t: shows(k, v) }, { who: o.who, name: o.name, t: shows(k, o.t - 1) }) : '<div class="big">' + (k === 'dash' ? fmt(v) : v) + '</div>') + '<p class="soft">' + (o ? '' : k === 'dash' ? '' : (v === 1 ? GAMES[k].unit : GAMES[k].unit + 's') + (k === 'blitz' ? ' cleared. ' : ' pitched. ')) + (best ? 'That’s your best yet!' : old ? 'Your best is ' + shows(k, old) + '.' : '') + (r.to && v ? ' Sent to ' + esc(r.to.p.name) + '.' : '') + '</p>' + (pay ? '<p class="purse">+' + pay + ' ' + MALLOW + '</p>' : '') + '</div>' +
    (v && !(o && o.from) && !r.to ? '<button class="btn main" data-a="d">' + (o ? 'Send your result back' : 'Challenge someone to beat it') + '</button>' : '') + '<div class="btns"><button class="btn" data-a="re">' + (o ? 'Try again' : 'Go again') + '</button><button class="btn" data-a="x">Done</button></div>',
    { d: function () { if (o) return X.send(text(r)); X.challenge(code(r), GAMES[k].name + ', ' + shows(k, v), text(r)); }, re: function () { X.hide(); if (o) game(k, { name: o.name, who: o.who, t: o.t }, null, r.seed); else game(k); }, x: out }, null, out);
}
function text(r) { var m = X.F.me(), v = score(r); return (r.o ? m.name + ' answered ' + r.o.name + ': ' : '⛺ ' + m.name + ' dares you: ') + GAMES[r.kind].name + ', ' + shows(r.kind, v) + '.' + (r.o ? '' : ' Same boards for you. Can you beat it?') + '\nTap to play:\n' + X.home() + '#' + code(r); }
function clockPage(top) {
  var h = '<div class="wrap"><button class="btn slim" data-a="tab camp">' + IC.back + 'Camp</button>' + top + '<p class="soft">Play for your best, then challenge someone. They get the very same boards.</p>';
  Object.keys(GAMES).forEach(function (k) { var g = GAMES[k], v = X.S[k]; h += '<button class="item" data-a="mode ' + k + '"><span class="pic">' + X.img(g.pic) + '</span><span class="sp"><h3>' + g.name + '</h3><span class="soft small">' + g.what + (v ? '<br><b>Your best: ' + shows(k, v) + '</b>' : '') + '</span></span>' + IC.next + '</button>'; });
  Object.keys(GAMES).forEach(function (k) { var l = X.champs(k).sort(function (a, b) { return better(k, a.v, b.v) ? -1 : a.v === b.v ? 0 : 1; }).slice(0, 5); if (l.length > 1) h += '<h3>Best at ' + GAMES[k].name + '</h3><div class="board-list">' + l.map(function (p, i) { return '<div><b class="rank">' + (i + 1) + '</b>' + face(p.who) + '<span class="sp">' + esc(p.name) + '</span><b>' + (k === 'dash' ? fmt(p.v) : p.v) + '</b></div>'; }).join('') + '</div>'; });
  return h + '</div>';
}
var token = 0;
function deal(r) {
  var me = ++token, z = r.game ? '' : size(r, r.at), slow = wait(350, function () { X.sheet('<div class="center"><h2>Setting up the next board</h2></div><button class="btn" data-a="x">Stop</button>', { x: function () { token++; X.hide(); X.show('quest'); } }, null, function () { token++; X.hide(); X.show(r.game ? 'clock' : 'quest'); }); });
  (r.game ? function (_, f) { ready1(r, r.at, f); } : r.raws ? function (_, f) { f(r.raws[r.at]); } : fetch)(z, function (raw) { clearTimeout(slow); if (me !== token) return; X.hide(); var id = 'x:q' + Math.random(); X.RAW[id] = raw; X.play(id, r); });
}

/* ---------- during a board ---------- */
/* bosses tease in a speech bubble next to their name, out of the way of the board */
function heckle(kind) {
  var g = X.G, r = g && g.race, bar = document.querySelector('.bossbar'); if (!r || !r.b || !r.b[kind] || !bar || g.over) return;
  r.bag = r.bag || {}; if (!r.bag[kind] || !r.bag[kind].length) r.bag[kind] = r.b[kind].slice().sort(function () { return Math.random() - .5; }); var t = r.bag[kind].pop(), old = bar.querySelector('.bubble'); if (old) old.remove();
  var e = document.createElement('p'); e.className = 'bubble'; e.setAttribute('aria-live', 'polite'); e.textContent = t; bar.appendChild(e); r.spoke = r.beat; r.next = 16 + Math.random() * 14; var im = bar.querySelector('img'); im.classList.remove('chat'); void im.offsetWidth; im.classList.add('chat');
  X.talk(r.b.k, t); setTimeout(function () { e.classList.add('bye'); setTimeout(function () { e.remove(); }, 300); }, 2600 + t.length * 45);
}
/* leaves and ice sit on squares and get in the way */
function covers(r) { return r.cover || (r.cover = {}); }
function drop(kind, k) {
  var g = X.G, r = g.race, c = covers(r), free = []; g.b.forEach(function (v, i) { if (v !== 2 && !c[i]) free.push(i); });
  while (k-- && free.length) { var i = free.splice(Math.random() * free.length | 0, 1)[0], q = g.cells[i], e = document.createElement('div'); e.className = 'cover ' + kind; e.style.cssText = 'left:' + q.offsetLeft + 'px;top:' + q.offsetTop + 'px;width:' + q.offsetWidth + 'px;height:' + q.offsetHeight + 'px'; e.innerHTML = kind === 'leaf' ? LEAF[Math.random() * LEAF.length | 0] : ''; $('.board').appendChild(e); c[i] = { e: e, kind: kind, till: r.beat + (r.soft ? 5 : 7) }; }
}
function lift(r, i) { var c = covers(r), x = c[i]; if (!x) return; delete c[i]; x.e.classList.add('off'); setTimeout(function () { x.e.remove(); }, 350); }
function block(i) { var r = X.G.race, x = covers(r)[i]; if (eerie(i)) return true; if (has(r, 'fog') && blow(i)) return true; if (!x) return false; if (x.kind === 'leaf') { lift(r, i); X.snd('x'); } else if (r.beat !== r.chill) { r.chill = r.beat; X.say('Frozen solid. Give it a few seconds.'); } return true; }
var LEAF = ['#D9602B', '#E9A23B', '#A8442A', '#7FA03A'].map(function (c, i) { return '<svg viewBox="0 0 40 40" style="transform:rotate(' + (i * 83 - 40) + 'deg)"><path d="M20 2c3 5 5 5 9 4-1 4 0 6 6 8-5 3-6 5-5 10-4-1-7 0-8 4l-2 10-2-10c-1-4-4-5-8-4 1-5 0-7-5-10 6-2 7-4 6-8 4 1 6 1 9-4z" fill="' + c + '" stroke="#0004" stroke-width="1"/><path d="M20 8v24M20 20l7-6M20 22l-7-6" stroke="#0003" stroke-width="1.6" fill="none"/></svg>'; });
var CANTURN = window.CSS && CSS.supports && CSS.supports('rotate', '180deg');
var fogs = [], light = null;
function begin() { // called once the board is on screen
  var g = X.G, r = g.race, bd = $('.board'), i; fogs = []; light = null; r.tricks = trickNow(r); r.beat = 0; r.spoke = 0; r.next = 5; r.cover = {}; r.turned = false; if (r.hue) { r.hue = 0; X.paint(); } if (r.b) X.voice(r.b.k); if (r.b && r.b.rounds) X.say(r.tricks.map(function (t) { return TIP[t]; })[0]);
  if (has(r, 'fog')) for (i = 0; i < (r.soft ? 2 : 3); i++) { var f = document.createElement('div'); f.className = 'fog gone'; bd.appendChild(f); fogs.push(f); } r.zones = []; r.mid = 0;
  legendary(bd, r);
  if (has(r, 'dark') || has(r, 'dim')) { light = document.createElement('canvas'); light.className = 'gloom'; bd.appendChild(light); r.spot = g.P.N / 2 | 0; glow(); bd.addEventListener('pointerdown', look, true); bd.addEventListener('pointermove', look, true); }
  if (r.team) { r.seen = g.b.slice(); var q = r.early; r.early = []; q.forEach(function (x) { heard(x[0], x[1]); }); X.say('Work together. ' + (has(r, 'fog') ? 'The fog hides different squares on each phone.' : has(r, 'dark') ? 'Each of you lights a different spot.' : 'You share one board and three lanterns.')); }
  strip(); ahead(r);
}
/* Fog comes in banks: clouds roll in over different ninths of the board each time, stay a while, then lift. A tap blows one away until the next bank. */
var BANK = 14, STAY = 8;
function roll(r) {
  var s = r.soft ? 27 : 30, last = r.zones, free = [0, 1, 2, 3, 5, 6, 7, 8].filter(function (z) { return last.indexOf(z) < 0; }); if (r.mid++ % 3 === 2) free.push(4); r.zones = [];
  fogs.forEach(function (f) { var z = free.splice(Math.random() * free.length | 0, 1)[0], x = 19 + z % 3 * 31 + Math.random() * 6 - 3, y = 19 + (z / 3 | 0) * 31 + Math.random() * 6 - 3; r.zones.push(z); f.x = x / 100; f.y = y / 100; f.r = s / 200; f.style.cssText = 'transition:none;width:' + s + '%;height:' + s + '%;left:' + (x - s / 2) + '%;top:' + (y - s / 2) + '%'; f.className = 'fog gone'; void f.offsetWidth; f.style.transition = ''; f.className = 'fog'; });
  if (!r.told) { r.told = 1; X.say('Tap a cloud to blow it away.'); }
}
function rise() { fogs.forEach(function (f) { if (f.className === 'fog') f.className = 'fog gone'; }); }
function under(i) { // the cloud over a square, if any
  var q = X.G.cells[i], bd = $('.board'), x = (q.offsetLeft + q.offsetWidth / 2) / bd.clientWidth, y = (q.offsetTop + q.offsetHeight / 2) / bd.clientHeight; return fogs.filter(function (f) { return f.x && Math.hypot(x - f.x, y - f.y) < f.r * .95; });
}
function blow(i) {
  var hit = under(i), up = hit.filter(function (f) { return f.className === 'fog'; }), now = Date.now(); if (up.length) { up.forEach(function (f) { f.className = 'fog blown'; f.at = now; }); X.snd('swipe'); return true; }
  return hit.some(function (f) { return f.className === 'fog blown' && now - f.at < 350; }); // the second half of a double tap shouldn't leave a mark
}
function look(e) { var g = X.G, bd = $('.board'); if (!g || !g.race || !(has(g.race, 'dark') || has(g.race, 'dim'))) return; if (e.type === 'pointermove' && !e.buttons && e.pointerType === 'mouse') return; var b = bd.getBoundingClientRect(), n = g.n, x = Math.floor((e.clientX - b.left) / b.width * n), y = Math.floor((e.clientY - b.top) / b.height * n); if (g.race.turned) { x = n - 1 - x; y = n - 1 - y; } if (x >= 0 && y >= 0 && x < n && y < n) { g.race.spot = y * n + x; glow(); } }
function glow() {
  var g = X.G; if (!light || !g) return; var w = light.clientWidth, c = light.getContext('2d'), u = (w - 8) / g.n; if (!w) return; light.width = light.height = w; c.fillStyle = 'rgba(6,12,28,.955)'; c.fillRect(0, 0, w, w); c.globalCompositeOperation = 'destination-out';
  function hole(i, q) { var x = 4 + (i % g.n + .5) * u, y = 4 + ((i / g.n | 0) + .5) * u, k = c.createRadialGradient(x, y, u * q * .45, x, y, u * q); k.addColorStop(0, 'rgba(0,0,0,1)'); k.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = k; c.beginPath(); c.arc(x, y, u * q, 0, 7); c.fill(); }
  var dim = has(g.race, 'dim'); hole(g.race.spot, dim ? g.race.wick : g.race.soft ? 3.6 : 2.9); X.tents().forEach(function (t) { hole(t, dim ? 1.45 : 1.9); });
}
function paw(c) {
  var g = X.G, e = g.cells[c], im = document.createElement('div');
  im.className = 'paw'; im.innerHTML = X.img('boss_' + g.race.b.k); im.style.left = e.offsetLeft + e.offsetWidth / 2 + 'px'; im.style.top = e.offsetTop + e.offsetHeight / 2 + 'px'; $('.board').appendChild(im);
  X.snd('swipe'); wait(1000, function () { im.remove(); });
}
function swipe(g) {
  var xs = []; g.b.forEach(function (v, c) { if (v === 1) xs.push(c); }); if (!xs.length) return; var c = rnd(xs); paw(c);
  wait(380, function () { if (X.G !== g || g.over || g.b[c] !== 1) return; g.b[c] = 0; X.redraw(); if (g.race.team) sync(true); }); heckle('jeer'); X.say('A ✕ is gone.');
}
function tick() { // once a second
  var g = X.G, r = g.race; r.t++; r.beat++;
  if (has(r, 'steal') && (!r.team || r.team.host) && r.beat % (r.soft ? 18 : 12) === 0) swipe(g);
  if (has(r, 'fog') && r.beat >= 4) { var fb = (r.beat - 4) % BANK; if (fb === 0) roll(r); else if (fb === STAY) rise(); }
  if (has(r, 'leaf') && r.beat % (r.soft ? 20 : 14) === 3 && Object.keys(covers(r)).length < 6) drop('leaf', r.soft ? 2 : 3);
  if (has(r, 'ice')) { Object.keys(covers(r)).forEach(function (i) { if (r.cover[i].kind === 'ice' && r.beat >= r.cover[i].till) lift(r, i); }); if (r.beat % (r.soft ? 16 : 11) === 3) drop('ice', r.soft ? 2 : 4); }
  if (has(r, 'flip') && CANTURN && r.beat % (r.soft ? 24 : 16) === 0) { r.turned = !r.turned; $('.board').classList.toggle('turned', r.turned); X.snd('swipe'); }
  if (has(r, 'paint') && r.beat % (r.soft ? 18 : 12) === 0) { r.hue = (r.hue || 0) + 1; X.paint(); X.snd('swipe'); }
  haunt(g, r);
  if (r.b && r.beat - r.spoke > r.next) heckle('taunt');
  if (r.max && r.team && r.team.host && r.beat % 5 === 0) send({ k: 'left', n: r.left });
  if (r.max) { r.left--; if (r.left === 30 && r.b) X.say(r.b.name + ' is nearly here!'); if (r.game && r.left < 6 && r.left > 0) X.snd('x'); if (r.left <= 0) { r.left = 0; strip(); return r.game ? finish(r) : lost(r.b.name + ' reached the camp.'); } }
  strip();
}
function clock(g) { return g.race.max ? fmt(Math.max(0, g.race.left)) : fmt(g.race.t); }
function strip() {
  var g = X.G, el = $('.field'), r = g.race, up = X.tents().length, k = r.list ? r.list.length : 1; if (!el) return;
  if (r.game) { var gv = r.kind === 'dash' ? r.at + 1 : r.kind === 'blitz' ? r.at : r.n; el.innerHTML = '<div class="tally' + (r.max && r.left <= 10 ? ' hot' : '') + '">' + (r.kind === 'dash' ? 'Board <b>' + Math.min(3, gv) + '</b> of 3' : '<b>' + gv + '</b> ' + r.game.unit + (gv === 1 ? '' : 's')) + extra(r) + (r.o ? '<span class="soft">' + esc(r.o.name) + ': ' + shows(r.kind, r.o.t - 1) + '</span>' : '') + '</div>'; return; }
  if (r.kind !== 'boss') { el.innerHTML = '<div class="tally"><b>' + r.at + '</b> ' + (r.at === 1 ? 'board' : 'boards') + ' cleared' + (extra(r) || '<span class="soft small">' + (r.lamps < 5 ? 'Lantern in ' + (3 - r.at % 3) : 'Lanterns full') + '</span>') + '</div>'; return; }
  var hp = 1 - (r.at + up / g.n) / k; if (!el.querySelector('.hp')) el.innerHTML = '<div class="bossbar">' + X.img('boss_' + r.b.k) + '<span><b>' + r.b.name + '</b><span class="hp"><i></i></span></span></div>' + (r.b.trick === 'charge' ? '<div class="run"><span class="ground"><i class="go2">' + X.img('boss_' + r.b.k) + '</i>' + X.img('tent_ridge') + '</span></div>' : '');
  var i = el.querySelector('.hp i'), w = hp * 100 + '%'; if (i.style.width !== w) { i.style.width = w; if (up || r.at) { var f = el.querySelector('.bossbar img'); f.classList.remove('ouch'); void f.offsetWidth; f.classList.add('ouch'); } }
  var m = el.querySelector('.go2'); if (m) m.style.left = (1 - r.left / r.max) * 86 + '%';
}
function pitched() { var g = X.G, r = g.race; relief(r); if (r.game) { r.n++; if (r.game.add) r.left = Math.min(r.game.max, r.left + r.game.add); } glow(); strip(); g.b.forEach(function (v, i) { if (v === 2) lift(r, i); }); if (r.b && r.beat - r.spoke > 4 && Math.random() < .45 && X.tents().length < g.n) heckle('good'); }
function mistake() { // returns extra text for the message line
  var r = X.G.race, out = ''; r.miss++; if (r.team) send({ k: 'oops', at: r.at });
  if (r.game) { if (r.max) r.left = Math.max(1, r.left - r.game.miss); else r.t += r.game.miss; out = r.max ? ' ' + r.game.miss + ' seconds lost.' : ' ' + r.game.miss + ' seconds added.'; }
  else { r.lamps--; heckle('jeer'); if (r.b && r.max) { r.left = Math.max(1, r.left - 20); } }
  dimmed(); return out;
}
function bonus(r, t) { r.plusText = t; r.plusAt = Date.now(); X.snd('coin'); strip(); }
function extra(r) { return r.plusAt && Date.now() - r.plusAt < 3000 ? '<em class="gain">' + r.plusText + '</em>' : ''; }
function solved(g) {
  var r = g.race; if (r.team) sync(); X.S.st.solved++; if (!g.miss) X.S.st.flawless++; X.countCamp(); r.at++; X.save(); $('.board').classList.add('won'); [].forEach.call(document.querySelectorAll('.fog,.gloom,.cover,.stalk,.firefly,.water,.roots,.blank,.crow,.spider,.crust,.fake,.glare'), function (e) { e.remove(); }); light = null; stripSafe(r);
  if (r.kind === 'blitz') { r.run = g.miss ? 0 : (r.run || 0) + 1; if (r.run) { r.plus = r.run % 3 ? 5 : 15; r.left += r.plus; bonus(r, '+' + r.plus + ' seconds'); } }
  if (r.kind === 'hike' && r.at % 3 === 0 && r.lamps < 5) { r.lamps++; X.redraw(); bonus(r, 'Lantern found!'); }
  if (r.game && r.at === r.game.boards) return wait(500, function () { if (X.G === g) finish(r); });
  if (r.kind !== 'boss' || r.at < r.list.length) { X.snd('win'); return wait(r.game ? 450 : 1300, function () { if (X.G === g) deal(r); }); }
  X.snd('win'); X.celebrate(); var b = r.b, had = wins()[b.k]; if (!b.week) wins()[b.k] = Math.max(had || 0, r.team ? .5 : r.soft ? 1 : r.night ? 3 : 2);
  var lv = r.soft ? 0 : r.night ? 2 : 1, pay = b.legend ? had ? 20 : 100 : (had || 0) < lv + 1 ? PAY[lv] : 5, ft = X.S.feat, tm = r.t + r.miss * 15; if (r.team) { ft.team = 1; pay = 10; } if (b.k === 'bear' && !b.week && !r.soft && !r.miss && !r.team) ft.iron = 1;
  if (b.week) { var wk = X.S.weekly, better = wk.k !== b.week || (wk.soft && !r.soft) || (!!wk.soft === !!r.soft && tm < wk.t); pay = wk.k === b.week ? wk.soft && !r.soft ? 15 : 5 : r.soft ? 25 : 40; ft.week = (ft.week || 0) + (wk.k === b.week ? 0 : 1); if (better) X.S.weekly = { k: b.week, t: tm, soft: r.soft ? 1 : 0 }; }
  X.S.mallow += pay; var fw = b.k === 'bear' && !b.week && X.S.own.fx.indexOf('fireworks') < 0; if (fw) { X.S.own.fx.push('fireworks'); X.S.use.fx = 'fireworks'; } var won = b.week || r.team ? null : take(b.k), mask = b.week || r.team ? [] : masks(); X.save();
  wait(1700, function () { if (X.G !== g) return; scene(beats(b.end, b), function () {
    if (r.team) return r.team.done(true, b, r, pay);
    X.celebrate(); var n = b.legend ? null : nextBoss(), i = BOSSES.indexOf(n);
    X.sheet('<div class="center col">' + (b.legend || b.week ? X.img('p_trophy', 'bossbig') : medal(lv + 1, 1).replace('big', 'huge')) + '<h2>' + b.name + ' is beaten!</h2><p class="soft">In ' + fmt(b.week ? tm : r.t) + (b.legend ? '' : ', on ' + LEVELS[lv]) + '.' + (fw ? ' You earned the Fireworks celebration.' : '') + '</p>' + (won ? '<div class="prize">' + X.pic(won[0], won[1]) + '<span><b>' + KINDS[won[0]][won[1]].name + '</b><small>Your prize. Find it in the Store.</small></span></div>' : '') + mask.map(function (q) { var gold = q[1].slice(0, 2) === 'g_'; return '<div class="prize">' + X.pic('who', q[1]) + '<span><b>Play as ' + (gold ? 'golden ' : '') + KINDS.who[q[1]].name.replace('Golden ', '') + '</b><small>Won on ' + (gold ? 'Nightmare' : b.legend ? 'the trail' : 'Hard') + '. Look under Animals.</small></span></div>'; }).join('') + (!b.legend && !b.week && lv < 2 ? '<p class="soft small">' + (lv ? 'Nightmare is open now. There’s a golden icon in it.' : 'Beat them on Hard to play as ' + b.name + '.') + '</p>' : '') + (b.legend ? '<p class="soft">' + after(b) + '</p>' : '') + '<p class="purse">+' + pay + ' ' + MALLOW + '</p></div>' + (n ? '<button class="btn main" data-a="n">Next: ' + n.name + '</button>' : '') + '<button class="btn" data-a="x">' + (b.legend ? 'Back to the Deep Woods' : 'Back to adventures') + '</button>', { n: function () { X.hide(); X.show('quest'); meet(i); }, x: home2 }, null, home2); function home2() { X.hide(); X.show(b.legend ? 'legends' : 'quest'); }
  }, b); });
}
function stripSafe(r) { var i = document.querySelector('.hp i'); if (i && r.list) i.style.width = (1 - r.at / r.list.length) * 100 + '%'; }
function lost(why) {
  var g = X.G, r = g.race; function home3() { X.hide(); X.show(r.b && r.b.legend ? 'legends' : 'quest'); } g.over = true; X.foot(); X.snd('boom'); if (r.b) { X.talk(r.b.k, r.b.lose); why = '“' + r.b.lose + '”<br>' + why; } if (r.team) return r.team.done(false, r.b, r, 0, why);
  if (r.kind === 'boss') return X.sheet('<div class="center col">' + X.img('boss_' + r.b.k, 'bossbig') + '<h2>' + r.b.name + ' wins this time</h2><p class="soft">' + why + '</p></div><button class="btn main" data-a="re">Try again</button><button class="btn" data-a="x">Back to adventures</button>', { re: function () { X.hide(); if (r.b.week) { var raws = r.raws; r = start(r.b, true); r.raws = raws; deal(r); } else start(r.b); }, x: home3 }, null, home3);
  var k = r.kind, old = X.S[k] || 0, best = r.at > old, pay = Math.min(30, r.at); if (best) X.S[k] = r.at; X.S.mallow += pay; X.save(); if (best) X.celebrate();
  X.sheet('<div class="center col"><h2>' + 'The hike ends here' + '</h2><div class="big">' + r.at + '</div><p class="soft">' + (r.at === 1 ? 'board' : 'boards') + ' cleared. ' + (best ? 'That’s your best yet!' : 'Your best is ' + old + '.') + '</p>' + (pay ? '<p class="purse">+' + pay + ' ' + MALLOW + '</p>' : '') + '</div><button class="btn main" data-a="re">Go again</button><button class="btn" data-a="x">Back to adventures</button>', { re: function () { X.hide(); mode(k); }, x: function () { X.hide(); X.show('quest'); } }, null, function () { X.hide(); X.show('quest'); });
}
function mode(k) { if (GAMES[k]) return game(k); deal({ kind: 'hike', q: 1, title: 'Long Hike', lamps: 3, at: 0, t: 0 }); }

/* ---------- screen ---------- */
/* ---------- the Legends of the Deep Woods ---------- */
function beatFull() { return BOSSES.filter(function (b) { return wins()[b.k] >= 2; }).length; }
function tasks(b) { // what has to be done before this one will show itself
  var n = b.need, l = [], S = X.S; if (n.after) { var p = LEGENDS.filter(function (x) { return x.k === n.after; })[0]; l.push(['Beat ' + (opened2(p) || wins()[p.k] ? p.name : 'the one before'), wins()[p.k] ? 1 : 0, 1]); }
  l.push([n.full === 25 ? 'Beat all 25 bosses on Hard' : 'Beat ' + n.full + ' bosses on Hard', beatFull(), n.full]); if (n.solved) l.push(['Solve ' + n.solved + ' boards', S.st.solved, n.solved]); if (n.daily) l.push(['Solve ' + n.daily + ' dailies', Object.keys(S.daily).length, n.daily]);
  if (n.hike) l.push(['Clear ' + n.hike + ' boards in one Long Hike', S.hike || 0, n.hike]); if (n.blitz) l.push(['Clear ' + n.blitz + ' boards in one Blitz', S.blitz || 0, n.blitz]); if (n.bounty) l.push(['Beat a boss that’s wanted this week', S.feat.week ? 1 : 0, 1]); if (n.flawless) l.push(['Solve ' + n.flawless + ' boards with no mistakes', S.st.flawless || 0, n.flawless]); if (n.train) l.push(['Learn all ten techniques in Training camp', Object.keys(S.train || {}).length, n.train]); return l;
}
function opened2(b) { return !!wins()[b.k] || tasks(b).every(function (t) { return t[1] >= t[2]; }); }
function lurking() { return LEGENDS.filter(function (b) { return !wins()[b.k]; })[0]; }
function after(b) { var n = lurking(); return !n ? 'All ten Legends are at rest. The Deep Woods are yours.' : n.hint; }
function card() { // the way in, from Adventures and Camp
  var n = lurking(), t = n && tasks(n), ready = n && opened2(n), d = t && t.filter(function (x) { return x[1] >= x[2]; }).length;
  return '<button class="item dread" data-a="tab legends"><span class="pic">' + (n ? '<span class="lurk' + (ready ? ' out' : '') + '">' + X.img('boss_' + n.k) + '</span>' : X.img('tent_haunted_lit')) + '</span><span class="sp"><h3>' + (ready ? n.name + ' is waiting' : 'The Deep Woods') + '</h3><span class="small">' + (n ? ready ? 'You’ve earned this fight' : n.hint + ' ' + d + ' of ' + t.length + ' steps done' : 'All ten Legends beaten') + '</span></span>' + IC.next + '</button>';
}
function legendsPage(top) {
  var h = '<div class="wrap"><button class="btn slim" data-a="tab quest">' + IC.back + 'Adventures</button>' + top + '<p class="soft">Ten Legends live past the last campsite. They only come out for campers who’ve earned it.</p>', now = lurking();
  LEGENDS.forEach(function (b, i) {
    var o = opened2(b), won = wins()[b.k], next = b === now; if (o) X.voice(b.k);
    h += '<div class="item flat dread legend">' + '<span class="lurk big' + (o ? ' out' : '') + '">' + X.img('boss_' + b.k) + (won ? '<i class="tick">' + X.img('p_trophy') + '</i>' : '') + '</span><div class="sp"><h3>' + (o ? b.name : '???') + '</h3><p class="small">' + (o ? b.what.charAt(0).toUpperCase() + b.what.slice(1) : b.hint) + '</p>' +
      (o ? '<p class="small">' + (won ? 'Beaten. You can play as this one now.' : 'Prize: ' + prize(b.k) + ' and 100 marshmallows') + '</p><button class="btn' + (won ? '' : ' main') + '" data-a="legend ' + i + '">' + (won ? 'Fight again' : 'Face it') + '</button>' : next || !b.need.after ? tasks(b).map(function (t) { var ok = t[1] >= t[2]; return '<div class="task' + (ok ? ' ok' : '') + '"><span>' + (ok ? '✓ ' : '') + t[0] + '</span><b>' + Math.min(t[1], t[2]) + '/' + t[2] + '</b><div class="bar"><i style="width:' + Math.min(100, t[1] / t[2] * 100) + '%"></i></div></div>'; }).join('') : '') + '</div></div>';
  });
  return h + '</div>';
}
function face1(i) { var b = LEGENDS[i]; if (!b || !opened2(b)) return X.toast('Not yet. Finish the steps first.'); if (!X.F.me()) return X.F.person(null, function () { face1(i); }); scene(beats(b.open, b), function () { ask(b, function () { start(b); }); }, b); }
function omen() { // told once, at Camp, when a Legend has been earned
  var b = lurking(); if (window.TL_QUIET || !b || !opened2(b) || X.S.feat['lg_' + b.k]) return; if (!X.idle()) { if (X.atCamp()) setTimeout(omen, 1500); return; } X.S.feat['lg_' + b.k] = 1; X.save(); X.snd(b.sound);
  X.sheet('<div class="center col"><span class="lurk huge out">' + X.img('boss_' + b.k) + '</span><h2>Something followed you home</h2><p class="soft">' + b.hint + ' You’ve earned a fight with <b>' + b.name + '</b>.</p></div><button class="btn main" data-a="go">Into the Deep Woods</button><button class="btn" data-a="x">Not tonight</button>', { go: function () { X.hide(); X.show('legends'); }, x: function () { X.hide(); } }, null, function () { X.hide(); });
}
/* their tricks */
function legendary(bd, r) { // at the start of a board
  r.eyes = []; r.fly = null; r.wick = 3.6; r.wet = 0; r.low = true; r.root = []; r.crows = []; r.spid = null; r.crust = {}; r.fakes = []; r.look = 0; r.idle = 0; r.sig = ''; bd.classList.remove('forgot'); var pl = document.querySelector('.playing'); if (pl) pl.style.setProperty('--frost', 0); if (has(r, 'watch')) { var gl = document.createElement('div'); gl.className = 'glare'; gl.innerHTML = '<i></i><i></i>'; bd.appendChild(gl); }
  if (pl) pl.classList.toggle('dreadful', !!(r.b && r.b.legend));
  if (has(r, 'tide')) { var w = document.createElement('div'); w.className = 'water'; w.style.height = 0; bd.appendChild(w); }
  if (has(r, 'roots')) { var v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); v.setAttribute('class', 'roots'); v.setAttribute('viewBox', '0 0 ' + X.G.n + ' ' + X.G.n); bd.appendChild(v); }
  if (has(r, 'forget')) { var f = document.createElement('div'); f.className = 'blank'; f.style.setProperty('--n', X.G.n); bd.insertBefore(f, X.G.cells[0]); }
}
function perch(cls, c) { var q = X.G.cells[c], e = document.createElement('div'); e.className = cls; e.style.cssText = 'left:' + (q.offsetLeft + q.offsetWidth / 2) + 'px;top:' + (q.offsetTop + q.offsetHeight / 2) + 'px;--u:' + q.offsetWidth + 'px'; $('.board').appendChild(e); return e; }
function open9(c) { var n = X.G.n, y = c / n | 0, x = c % n, l = []; for (var i = -1; i < 2; i++) for (var j = -1; j < 2; j++) if (y + i >= 0 && y + i < n && x + j >= 0 && x + j < n) l.push((y + i) * n + x + j); return l; }
function wetRow(r, y) { var n = X.G.n; return r.low ? y >= n - r.wet : y < r.wet; }
function haunt(g, r) { // once a second
  var n = g.n, b = r.beat;
  if (has(r, 'stalk')) {
    r.eyes.slice().forEach(function (e) { var age = b - e.at; e.el.dataset.age = age; if (age < 5) return; r.eyes.splice(r.eyes.indexOf(e), 1); e.el.classList.add('pounce'); X.snd('growl'); var hit = open9(e.c).filter(function (c) { return g.b[c] === 1; }); wait(260, function () { if (X.G !== g || g.over) return; hit.forEach(function (c) { if (g.b[c] === 1) g.b[c] = 0; }); X.redraw(); }); wait(900, function () { e.el.remove(); }); if (hit.length) { heckle('jeer'); X.say('He tore out ' + hit.length + (hit.length === 1 ? ' ✕.' : ' ✕ marks.')); } });
    if (b % 12 === 5) for (var k = r.at && r.b.k === 'alpha' ? 2 : 1; k--;) { var free = [], best = []; g.b.forEach(function (v, c) { if (v === 2 || covers(r)[c] || (has(r, 'tide') && wetRow(r, c / n | 0)) || r.eyes.some(function (e) { return e.c === c; })) return; free.push(c); if (open9(c).filter(function (d) { return g.b[d] === 1; }).length > 2) best.push(c); }); if (!free.length) break; var c = rnd(best.length ? best : free), el = perch('stalk', c); el.innerHTML = '<i></i><i></i>'; r.eyes.push({ c: c, el: el, at: b }); X.snd('creak'); }
  }
  if (has(r, 'dim')) {
    r.wick = Math.max(1.2, r.wick - .075); if (r.fly && b - r.fly.at > 9) { r.fly.el.remove(); r.fly = null; }
    if (!r.fly && b % 11 === 7) { var o = []; g.b.forEach(function (v, c) { if (v !== 2 && !covers(r)[c]) o.push(c); }); if (o.length) { var f = rnd(o); r.fly = { c: f, el: perch('firefly', f), at: b }; } } glow();
  }
  if (has(r, 'tide') && b > 2) { var t = (b - 3) % 26; if (t === 0) { r.low = !r.low; r.wet = 0; } if (t < 17 && t % 2 === 1) { r.wet = Math.min(Math.ceil(n * .56), r.wet + 1); if (r.wet === 2) X.snd('growl'); } if (t === 22) r.wet = 0; flood(r); }
  if (has(r, 'roots') && b > 3 && b % 3 === 0) { grow(g, r); }
  haunt2(g, r);
  if (has(r, 'forget')) { var q = b % 15; if (q === 6) { $('.board').classList.add('forgot'); X.snd('creak'); } if (q === 12) $('.board').classList.remove('forgot'); }
}
var CROW = '<svg viewBox="0 0 48 48"><path d="M7 33c5 1 8-2 11-7 3-6 8-10 14-10 3 0 5 1 6 3l8 3-8 2c0 8-6 14-15 14-6 0-11-2-16-5z" fill="#14151D"/><path d="M18 27c5-1 10 0 14 4-5 4-11 4-16 1z" fill="#333A5C"/><circle cx="34" cy="20.500" r="2.200" fill="#FF2436"/><path d="M22 38l-2 6M27 38l1 6" stroke="#B08A3A" stroke-width="2.200" stroke-linecap="round"/></svg>',
  SPID = '<svg viewBox="0 0 48 48"><g stroke="#140C18" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M18 20 8 12 3 18M18 24 6 23 2 30M18 28 9 33 7 42M20 31l-5 8 1 7M30 20l10-8 5 6M30 24l12-1 4 7M30 28l9 5 2 9M28 31l5 8-1 7"/></g><ellipse cx="24" cy="30" rx="9" ry="10" fill="#1C141F"/><path d="M24 24l4 5-4 7-4-7z" fill="#C22A45"/><circle cx="24" cy="17" r="6.500" fill="#1C141F"/><g fill="#FF3355"><circle cx="21.500" cy="14.500" r="1.700"/><circle cx="26.500" cy="14.500" r="1.700"/><circle cx="19" cy="17.500" r="1.100"/><circle cx="29" cy="17.500" r="1.100"/></g></svg>',
  WEB = '<svg viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="1.300" opacity=".95"><path d="M20 20 1 1M20 20 39 1M20 20 1 39M20 20 39 39M20 20V0M20 20v20M20 20H0M20 20h20"/><path d="M20 13q-3 1-5 2-1 2-2 5 1 3 2 5 2 1 5 2 3-1 5-2 1-2 2-5-1-3-2-5-2-1-5-2zM20 6q-5 1-10 4-3 5-4 10 1 5 4 10 5 3 10 4 5-1 10-4 3-5 4-10-1-5-4-10-5-3-10-4z"/></svg>';
function crust(r, c, kind) { if (r.crust[c]) return; var e = perch('crust ' + kind, c); e.innerHTML = kind === 'web' ? WEB : ''; r.crust[c] = { n: 2, e: e }; }
function crusts(r) { return Object.keys(r.crust).length; }
function free1(g, r) { var l = []; g.b.forEach(function (v, c) { if (v !== 2 && !covers(r)[c] && !r.crust[c] && !r.fakes.some(function (f) { return f.c === c; })) l.push(c); }); return l; }
function vanish(e) { e.classList.add('fled'); setTimeout(function () { e.remove(); }, 380); }
function haunt2(g, r) { // the later Legends, once a second
  var n = g.n, b = r.beat;
  if (has(r, 'thief')) {
    r.crows.slice().forEach(function (w) { var age = b - w.at; w.el.dataset.age = age; if (age < 6) return; r.crows.splice(r.crows.indexOf(w), 1); w.el.classList.add('off'); setTimeout(function () { w.el.remove(); }, 900); if (g.b[w.c] !== 2) return; g.b[w.c] = 0; X.redraw(); X.snd('caw'); heckle('jeer'); X.say('A crow flew off with a tent! Pitch it again.'); });
    if (b % 10 === 4) { var t = X.tents().filter(function (c) { return !r.crows.some(function (w) { return w.c === c; }); }); if (t.length) { var c = rnd(t), el = perch('crow', c); el.innerHTML = CROW; r.crows.push({ c: c, el: el, at: b }); X.snd('caw'); } }
  }
  if (has(r, 'web') && b > 3) {
    var s = r.spid; if (!s) s = r.spid = { back: 4 };
    if (!s.el && b >= s.back) { var e = free1(g, r).filter(function (c) { var x = c % n, y = c / n | 0; return !x || !y || x === n - 1 || y === n - 1; }); if (e.length) { s.c = s.was = rnd(e); s.el = perch('spider', s.c); s.el.innerHTML = SPID; X.snd('skitter'); } }
    else if (s.el) { var y = s.c / n | 0, x = s.c % n, o = [[y - 1, x], [y + 1, x], [y, x - 1], [y, x + 1]].filter(function (q) { return q[0] >= 0 && q[1] >= 0 && q[0] < n && q[1] < n && g.b[q[0] * n + q[1]] !== 2; }).map(function (q) { return q[0] * n + q[1]; }), p = o.filter(function (c) { return c !== s.was; }), ate = p.filter(function (c) { return g.b[c] === 1; }), to = rnd(ate.length ? ate : p.length ? p : o.length ? o : [s.c]);
      if (g.b[s.c] !== 2 && crusts(r) < g.P.N * .22 && (g.b[s.c] === 1 || Math.random() < .35)) { if (g.b[s.c] === 1) { g.b[s.c] = 0; X.redraw(); } crust(r, s.c, 'web'); }
      s.was = s.c; s.c = to; s.moved = Date.now(); var q = g.cells[to]; s.el.style.left = q.offsetLeft + q.offsetWidth / 2 + 'px'; s.el.style.top = q.offsetTop + q.offsetHeight / 2 + 'px'; s.el.style.setProperty('--turn', (to - s.was === 1 ? 90 : to - s.was === -1 ? -90 : to > s.was ? 180 : 0) + 'deg'); }
  }
  if (has(r, 'decoy') && b % 7 === 3 && r.fakes.length < 4) { var l = free1(g, r); if (l.length) { var d = rnd(l), f = perch('fake', d); f.innerHTML = tent(X.S.use.tent); r.fakes.push({ c: d, el: f }); X.snd('creak'); } }
  if (has(r, 'watch') && b > 1) {
    var w = (b - 2) % 17, bd = $('.board'); if (w === 8) { X.snd('whistle'); X.say('The whistle! Hands off the board.'); bd.classList.add('hark'); }
    if (w === 10) { r.look = Date.now(); r.caught = 0; bd.classList.remove('hark'); bd.classList.add('looking'); X.say('He’s looking. Don’t move!'); } if (w === 14) { r.look = 0; bd.classList.remove('looking'); X.say(r.caught ? 'He’s gone. For now.' : 'He didn’t see you.'); }
  }
  if (has(r, 'freeze')) {
    var sig = g.b.join(''); if (sig !== r.sig) { r.sig = sig; r.idle = 0; } else r.idle++; var pl = document.querySelector('.playing'); if (pl) pl.style.setProperty('--frost', Math.min(1, r.idle / 9)); if (r.idle === 5) { X.say('You’re slowing down. Keep moving!'); X.snd('icy'); }
    if (r.idle > 6 && r.idle % 2 === 1 && crusts(r) < g.P.N * .38) { var ic = free1(g, r); if (ic.length) crust(r, rnd(ic), 'rime'); }
  }
}
function relief2(r) { var g = X.G; Object.keys(r.crust || {}).forEach(function (c) { if (g.b[c] === 2) { vanish(r.crust[c].e); delete r.crust[c]; } }); if (has(r, 'freeze')) Object.keys(r.crust).slice(0, 3).forEach(function (c) { vanish(r.crust[c].e); delete r.crust[c]; }); }
function eerie2(i) { // 1: handled and finished with this square. 2: handled, but another tap may follow straight away
  var g = X.G, r = g.race, hit = 0;
  if (r.fly && r.fly.c === i) return 0;
  if (r.look) { if (!r.caught && Date.now() - r.look > 450) { r.caught = 1; var m = []; g.b.forEach(function (v, c) { if (v === 1) m.push(c); }); for (var k = Math.min(8, m.length); k--;) g.b[m.splice(Math.random() * m.length | 0, 1)[0]] = 0; X.redraw(); X.snd('growl'); heckle('jeer'); X.say('He saw you move! He tore up some of your marks.'); } return 2; }
  r.crows.slice().forEach(function (w) { if (w.c !== i) return; r.crows.splice(r.crows.indexOf(w), 1); vanish(w.el); X.snd('swipe'); hit = 1; }); if (hit) return 1;
  var s = r.spid; if (s && s.el && (s.c === i || s.was === i && Date.now() - s.moved < 550)) { vanish(s.el); s.el = null; s.back = r.beat + 9; X.snd('skitter'); return 1; }
  r.fakes.slice().forEach(function (f) { if (f.c !== i) return; r.fakes.splice(r.fakes.indexOf(f), 1); vanish(f.el); X.snd('x'); hit = 1; }); if (hit) return 1;
  var c = r.crust[i]; if (c) { if (r.hitAt === i && Date.now() - r.hitWhen < 60) return 2; r.hitAt = i; r.hitWhen = Date.now(); X.snd('x'); if (--c.n) { c.e.classList.add('cracked'); return 2; } vanish(c.e); delete r.crust[i]; return 1; }
  return 0;
}
function flood(r) { var w = document.querySelector('.water'); if (!w) return; w.classList.toggle('top', !r.low); w.style.height = r.wet / X.G.n * 100 + '%'; }
function relief(r) { // a tent went up
  if (!r.b || !r.b.legend) return; relief2(r);
  if (has(r, 'dim')) r.wick = Math.min(3.6, r.wick + 1); if (has(r, 'tide') && r.wet) { r.wet = Math.max(0, r.wet - 2); flood(r); }
  if (has(r, 'stalk')) r.eyes = r.eyes.filter(function (e) { if (X.G.b[e.c] !== 2) return true; e.el.remove(); return false; }); if (has(r, 'roots')) { r.root.forEach(function (p) { p.forEach(function (c, i) { if (X.G.b[c] === 2) p.length = Math.min(p.length, i); }); }); drawRoots(r); }
}
function grow(g, r) {
  var n = g.n, used = {}, tot = 0; r.root = r.root.filter(function (p) { return p.length; }); r.root.forEach(function (p) { p.forEach(function (c) { used[c] = 1; tot++; }); }); if (tot > g.P.N * .34) return; function ok(c) { return !used[c] && g.b[c] !== 2; }
  if (r.root.length < 3 && (!r.root.length || r.beat % 9 === 0)) { var e = []; for (var c = 0; c < g.P.N; c++) { var y = c / n | 0, x = c % n; if ((!x || !y || x === n - 1 || y === n - 1) && ok(c)) e.push(c); } if (e.length) { r.root.push([rnd(e)]); X.snd('creak'); } }
  else r.root.forEach(function (p) { var c = p[p.length - 1], y = c / n | 0, x = c % n, o = []; if (y && ok(c - n)) o.push(c - n); if (y < n - 1 && ok(c + n)) o.push(c + n); if (x && ok(c - 1)) o.push(c - 1); if (x < n - 1 && ok(c + 1)) o.push(c + 1); if (o.length && p.length < n) { var d = rnd(o); p.push(d); used[d] = 1; } });
  drawRoots(r);
}
function drawRoots(r) {
  var v = document.querySelector('.roots'), n = X.G.n; if (!v) return; v.innerHTML = r.root.filter(function (p) { return p.length; }).map(function (p) {
    var f = p[0], y0 = f / n | 0, x0 = f % n, pts = [[x0 === 0 ? -.1 : x0 === n - 1 ? n + .1 : x0 + .5, x0 === 0 || x0 === n - 1 ? y0 + .5 : y0 === 0 ? -.1 : n + .1]].concat(p.map(function (c, i) { return [c % n + .5 + (i % 2 ? .1 : -.08), (c / n | 0) + .5 + (i % 3 ? -.07 : .1)]; })), d = pts.map(function (q) { return q.join(','); }).join(' '), t = pts.slice(1).map(function (q, i) { var s = i % 2 ? 1 : -1; return '<path d="M' + q[0] + ' ' + q[1] + 'l' + .34 * s + ' ' + -.3 + 'M' + q[0] + ' ' + q[1] + 'l' + -.3 * s + ' ' + .34 + '"/>'; }).join('');
    return '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#150C06" stroke-width=".2">' + t + '</g><polyline points="' + d + '" stroke="#150C06" stroke-width=".62"/><polyline points="' + d + '" stroke="#5A4028" stroke-width=".46"/><g stroke="#5A4028" stroke-width=".11">' + t + '</g><polyline points="' + d + '" stroke="#8C6A45" stroke-width=".12" stroke-dasharray=".5 .35"/></g>';
  }).join('');
}
function eerie(i) { // a tap on a square something is sitting on
  var g = X.G, r = g.race, now = Date.now(), done = false; if (!r.b || !r.b.legend) return false; if (r.hush === i && now - r.hushAt < 350) return true; var e2 = r.crust ? eerie2(i) : 0; if (e2) { if (e2 === 1) { r.hush = i; r.hushAt = now; } return true; }
  if (r.eyes) r.eyes.slice().forEach(function (e) { if (e.c !== i) return; r.eyes.splice(r.eyes.indexOf(e), 1); e.el.classList.add('fled'); setTimeout(function () { e.el.remove(); }, 350); X.snd('swipe'); done = true; });
  if (!done && r.fly && r.fly.c === i) { r.fly.el.classList.add('fled'); var x = r.fly.el; setTimeout(function () { x.remove(); }, 350); r.fly = null; r.wick = 3.6; glow(); X.snd('coin'); done = true; }
  if (!done && has(r, 'roots')) r.root.forEach(function (p) { var k = p.indexOf(i); if (k >= 0) { p.length = k; done = true; } }); if (done && has(r, 'roots')) { drawRoots(r); X.snd('x'); }
  if (!done && has(r, 'tide') && wetRow(r, i / g.n | 0)) { if (r.beat !== r.chill) { r.chill = r.beat; X.say('That’s under water. Pitch a tent to push it back.'); } return true; }
  if (done) { r.hush = i; r.hushAt = now; } return done;
}
function page(top) {
  var w = wins(), h = '<div class="wrap"><button class="btn slim" data-a="tab camp">' + IC.back + 'Camp</button>' + top;
  var bo = bounty(), hl = hunters(); h += '<h3>Wanted this week</h3><button class="item bosscard" data-a="weekly"><span class="pic">' + X.img('boss_' + bo.k) + '</span><span class="sp"><h3>' + bo.name + ' returns</h3><span class="small">' + SAY[bo.tricks[0]].charAt(0).toUpperCase() + SAY[bo.tricks[0]].slice(1) + ' and ' + SAY[bo.tricks[1]] + '</span></span>' + IC.next + '</button>' + (hl.length ? '<div class="board-list">' + hl.map(function (p, i) { return '<div><b class="rank">' + (i + 1) + '</b>' + face(p.who) + '<span class="sp">' + esc(p.name) + (p.soft ? ' <span class="soft small">Easy</span>' : '') + '</span><b>' + fmt(p.t) + '</b></div>'; }).join('') + '</div>' : '');
  h += '<h3>Past the last campsite</h3>' + card();
  h += '<h3>Special challenges</h3><button class="item" data-a="tab clock"><span class="pic">' + X.img('p_compass') + '</span><span class="sp"><h3>Against the clock</h3><span class="soft small">Four timed games, and you can challenge anyone</span></span>' + IC.next + '</button>' + [['hike', 'Long Hike', 'Boards keep getting harder. Every third one you clear earns a lantern, up to five.', 'p_post']].map(function (m) { return '<button class="item" data-a="mode ' + m[0] + '"><span class="pic">' + X.img(m[3]) + '</span><span class="sp"><h3>' + m[1] + '</h3><span class="soft small">' + m[2] + '</span></span>' + IC.next + '</button>'; }).join('');
  h += '<h3>Trouble at camp</h3><div class="medals">' + [1, 2, 3].concat(BOSSES.some(function (b) { return w[b.k] === .5; }) ? .5 : []).map(function (v) { return '<span>' + medal(v) + '<b>' + BOSSES.filter(function (b) { return w[b.k] === v; }).length + '</b><small>' + (v < 1 ? 'Team' : LEVELS[v - 1]) + '</small></span>'; }).join('') + '</div><p class="soft small">Each boss shows your best win. Harder wins pay more, Hard gets you their icon, and Nightmare turns it to gold.</p>';
  var nb = nextBoss(), beat = BOSSES.filter(function (b) { return w[b.k]; }).length; if (nb) { X.voice(nb.k); var ni = BOSSES.indexOf(nb); h += '<button class="item bosscard" data-a="boss ' + ni + '"><span class="pic">' + X.img('boss_' + nb.k) + '</span><span class="sp"><h3>' + (beat ? 'Next: ' : 'First up: ') + nb.name + '</h3><span class="small">' + nb.what.charAt(0).toUpperCase() + nb.what.slice(1) + '. Prize: ' + prize(nb.k) + '</span></span>' + IC.next + '</button>'; }
  h += '<p class="soft small">' + beat + ' of ' + BOSSES.length + ' beaten</p>' + GANGS.map(function (nm, q) { return '<h3>' + nm + '</h3><div class="foes">' + BOSSES.slice(q * 5, q * 5 + 5).map(function (b, j) { var i = q * 5 + j, o = opened(i); return '<button class="' + (o ? '' : 'shut') + '" data-a="boss ' + i + '" aria-label="' + (o ? b.name + ', ' + rank(w[b.k]) : 'Locked boss') + '">' + X.img('boss_' + b.k) + (w[b.k] ? '<i class="tick">' + medal(w[b.k]) + '</i>' : '') + (o ? b.name : '???') + '</button>'; }).join('') + '</div>'; }).join('');
  h += '<p class="soft small">To take on a boss together, tap Race live in Family and choose Team up on a boss.</p>';
  ['hike'].forEach(function (k) { var l = X.R.people.filter(function (p) { return p.s[k]; }).sort(function (a, b) { return b.s[k] - a.s[k]; }); if (l.length) h += '<h3>Best ' + (k === 'blitz' ? 'Blitz' : 'Long Hike') + '</h3><div class="board-list">' + l.map(function (p, i) { return '<div><b class="rank">' + (i + 1) + '</b>' + face(p.who) + '<span class="sp">' + esc(p.name) + '</span><b>' + p.s[k] + '</b></div>'; }).join('') + '</div>'; });
  return h + '</div>';
}
BOSSES.concat(LEGENDS).forEach(function (b) { ANIMALS['b_' + b.k].name = b.name; if (ANIMALS['g_' + b.k]) ANIMALS['g_' + b.k].name = 'Golden ' + b.name; });
return { claim: claim, omen: omen, legendsPage: legendsPage, legend: face1, card: card, ready: function () { var b = lurking(); return b && opened2(b); }, name: function (k) { return BOSSES.concat(LEGENDS).filter(function (b) { return b.k === k; })[0].name; }, GAMES: GAMES, game: game, gameOf: gameOf, shows: shows, better: better, clockPage: clockPage, block: block, heckle: heckle, page: page, meet: meet, mode: mode, soft: function (v) { level = +v ? 0 : 1; }, level: function (v) { level = v; }, nightly: nightly, reset: function () { level = 0; }, begin: begin, tick: tick, clock: clock, pitched: pitched, mistake: mistake, solved: solved, reveal: reveal, nextBoss: nextBoss, scene: scene, weekly: weekly, bounty: bounty, team: team, teamBoards: teamBoards, heard: heard, sync: sync, get cutBoss() { return cutBoss; },
  stop: function () { token++; }, get cut() { return cutEnd; }, BOSSES: BOSSES };
};
