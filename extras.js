/* Tentative – badges and app updates. */
window.Extras = function (X) {
'use strict';
var esc = X.esc;
function f(k) { return (X.S.feat || {})[k] || 0; }
function boss(k) { return (X.S.boss || {})[k] || 0; }
var BADGES = [
  ['first', 'First night', 'Solve a board', 'tent_ridge', function () { return X.S.st.solved >= 1; }],
  ['hundred', 'Seasoned camper', 'Solve 100 boards', 'tent_bell', function () { return X.S.st.solved >= 100; }],
  ['clean', 'Steady hands', 'Solve 25 boards with no mistakes', 'p_lantern_on', function () { return X.S.st.flawless >= 25; }],
  ['streak', 'Week in the wild', 'Solve the daily 7 days in a row', 'p_cal', function () { return X.S.st.longest >= 7; }],
  ['expert', 'Off the grid', 'Solve 10 boards in Expert mode', 'p_compass', function () { return f('expert') >= 10; }],
  ['trail', 'Trail’s end', 'Solve all 210 trail levels', 'p_post', function () { return Object.keys(X.S.trail).length >= LEVELS.trail.length; }],
  ['grizz', 'Friend of Grizz', 'Beat Old Grizz', 'boss_bear', function () { return boss('bear'); }, 'crown'],
  ['iron', 'Untouchable', 'Beat Old Grizz at full strength without losing a lantern', 'p_trophy', function () { return f('iron'); }],
  ['week', 'Bounty hunter', 'Beat a weekly boss', 'boss_raccoon', function () { return f('week'); }, 'party'],
  ['blitz', 'Quick pegs', 'Clear 10 boards in one Blitz', 'p_duel', function () { return X.S.blitz >= 10; }, 'cap'],
  ['hike', 'Long hauler', 'Clear 6 boards in one Long Hike', 'p_map', function () { return X.S.hike >= 6; }],
  ['trained', 'Trained guide', 'Learn all ten techniques', 'who_owl', function () { return Object.keys(X.S.train || {}).length >= 10; }],
  ['clock', 'Beat the clock', 'Play all four timed games', 'p_compass', function () { return ['burst', 'fuse', 'dash', 'blitz'].every(function (k) { return X.S.feat[k]; }); }],
  ['posse', 'Trail legend', 'Beat 12 bosses', 'boss_captain', function () { return Object.keys(X.S.boss || {}).length >= 12; }],
  ['granny', 'Granny’s favourite', 'Beat Granny Grizz', 'boss_granny', function () { return boss('granny'); }],
  ['alpha', 'Leader of the pack', 'Beat The Alpha', 'hat_wolf', function () { return boss('alpha'); }],
  ['legends', 'Keeper of the Deep Woods', 'Beat all ten Legends', 'tent_haunted', function () { return LEGENDS.every(function (b) { return boss(b.k); }); }],
  ['team', 'Better together', 'Beat a boss as a team', 'boss_moose', function () { return f('team'); }],
  ['maker', 'Map maker', 'Make a board that works', 'p_map', function () { return f('maker'); }],
  ['goal', 'All together', 'Help reach a weekly group goal', 'p_cal', function () { return f('goal'); }],
  ['share', 'One big camp', 'Share your camp or join a group', 'who_owl', function () { return Object.keys(X.R.fam.others || {}).length || X.S.groups.length; }]
];
function check() { // hand out anything newly earned
  if (!X.F.me()) return; var got = X.S.badges = X.S.badges || {}, fresh = BADGES.filter(function (b) { return !got[b[0]] && b[4](); }); if (!fresh.length) return;
  fresh.forEach(function (b) { got[b[0]] = 1; if (b[5] && X.S.own.hat.indexOf(b[5]) < 0) X.S.own.hat.push(b[5]); }); X.save();
  var b = fresh[0]; X.toast(fresh.length > 1 ? fresh.length + ' badges earned. See them in Store.' : 'Badge earned: ' + b[1] + (b[5] ? '. You also got the ' + HATS[b[5]].name.toLowerCase() + '!' : '')); X.snd('coin');
}
function grid() { var got = X.S.badges || {}, n = Object.keys(got).length; return '<h3>Badges <span class="soft small">' + n + ' of ' + BADGES.length + '</span></h3><div class="badges">' + BADGES.map(function (b, i) { return '<button data-a="badge ' + i + '" class="' + (got[b[0]] ? 'got' : '') + '" aria-label="' + b[1] + (got[b[0]] ? ', earned' : ', not earned yet') + '"><span class="medal">' + X.img(b[3]) + '</span>' + b[1] + '</button>'; }).join('') + '</div>'; }
function tell(i) { var b = BADGES[i], g = (X.S.badges || {})[b[0]]; X.toast(b[2] + (g ? '. Earned!' : '.') + (b[5] ? ' Reward: ' + HATS[b[5]].name.toLowerCase() + '.' : '')); }

/* ---------- inviting, and New Year ---------- */
var HOME = 'https://kyleharnett.github.io/tentative/';
function invite() { return '⛺ Come camping with me in Tentative, a free puzzle game. Tap to play:\n' + HOME; }
function newYear() { var d = X.key().slice(5); return d === '12-31' || d === '01-01'; }
/* one free supply drop for every player, once each: a new key here is a new treat */
var TREAT = 'roast1';
function treat() { var s = X.S; if (!X.F.me() || s.feat[TREAT]) return; s.feat[TREAT] = 1; s.drops.n++; X.save(); setTimeout(function () { X.toast('A present for everyone: a free supply drop to roast!'); }, newYear() ? 3400 : 1000); }
/* presents sent out to everybody without a new version. [{ id, t: title, d: drops, m: marshmallows, h: hints, until }], each given once per player.
   Amounts are capped here too, so a typo can't hand out a million. */
var POST = window.TL_RING !== undefined ? window.TL_RING : 'https://ring.tentative-game.workers.dev', parcels = [], postAt = 0;
function quiet() { return !document.hidden && X.idle() && TENTATIVE.idle() && X.F.me() && X.S.seen; }
function post() {
  if (!POST || !quiet()) return; if (Date.now() - postAt < 45000) return unwrap(); postAt = Date.now();
  fetch(POST + '/gifts', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (l) { if (Array.isArray(l)) { parcels = l.slice(0, 20); unwrap(); } }).catch(function () {});
}
function unwrap() {
  if (!quiet()) return; var s = X.S, now = Date.now(), g = parcels.filter(function (p) { return p && /^[\w-]{1,24}$/.test(p.id) && !s.feat['g_' + p.id] && now < Date.parse(p.until); })[0]; if (!g) return;
  function n(v, top) { return Math.max(0, Math.min(top, v | 0)); } var d = n(g.d, 5), m = n(g.m, 1000), h = n(g.h, 50); if (!d && !m && !h) return;
  s.feat['g_' + g.id] = 1; s.drops.n += d; s.mallow += m; s.hints += h; X.save(); X.snd('win'); TENTATIVE.show('camp');
  var what = [[d, 'p_chute', d === 1 ? 'A supply drop' : d + ' supply drops'], [m, 'p_mallow', m + ' marshmallow' + (m === 1 ? '' : 's')], [h, 'who_owl', h + ' hint' + (h === 1 ? '' : 's')]].filter(function (w) { return w[0]; });
  X.sheet('<div class="center col"><h2>' + esc(String(g.t || 'A present for everyone!').slice(0, 60)) + '</h2><div class="parcel">' + what.map(function (w) { return '<span>' + X.img(w[1]) + '<b>' + w[2] + '</b></span>'; }).join('') + '</div></div>' + (d ? '<button class="btn main" data-a="go">Roast it now</button><button class="btn" data-a="x">Save it for later</button>' : '<button class="btn main" data-a="x">Thanks!</button>'),
    { x: X.hide, go: function () { X.hide(); TENTATIVE.Dr.open(); } });
}
setInterval(post, 15000);
function gift() { setTimeout(post, 1500); if (!newYear() || !X.F.me()) return; var k = X.key(), y = +k.slice(0, 4) + (k.slice(5) === '12-31' ? 1 : 0); if (X.S.feat.ny === y) return; X.S.feat.ny = y; X.S.mallow += 20; X.save(); X.toast('Happy New Year! 20 marshmallows for ' + y + '.'); X.snd('win'); }

/* ---------- updates ---------- */
var N = X.N, last = { state: '', version: '' }, asked = false;
function line() {
  if (!N || !N.source) return 'Updates work in the Android app.'; if (!N.source()) return 'Not set up yet';
  return { ready: 'Version ' + last.version + ' is ready. It starts the next time you open the game.', current: 'You have the latest version, ' + GAME.name + '.', app: 'Version ' + last.version + ' needs a new install.', missing: 'Nothing has been published there yet.', refused: 'An update was found but didn’t pass its safety check, so it was ignored.', offline: 'You’re offline, or GitHub can’t be reached. The game will try again next time.' }[last.state] || 'Version ' + GAME.name + '. Checking when you’re online.';
}
function page() {
  asked = true; var on = N && N.source, u = on ? N.source() : '';
  X.sheet('<h2>Updates</h2><p class="soft" id="ups">' + esc(line()) + '</p>' + (on ? (last.state === 'ready' ? '<button class="btn main" data-a="now">Restart with ' + esc(last.version) + '</button>' : last.state === 'app' ? '<button class="btn main" data-a="app">Download version ' + esc(last.version) + '</button>' : '') +
    '<label class="field-in">GitHub username<input id="gh" maxlength="39" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(u) + '"></label><p class="soft small">The game checks this person’s public “tentative” repository each time it opens. It only accepts updates signed with this app’s own key, and the check never uploads anything about you.</p><div class="btns"><button class="btn" data-a="x">Close</button><button class="btn" data-a="ok">Save and check</button></div>' : '<button class="btn" data-a="x">Close</button>'),
    { x: X.hide, now: function () { X.save(); N.restart(); }, app: function () { N.getApp(); }, ok: function () { var v = document.querySelector('#gh').value.trim(); if (!N.setSource(v)) return X.toast('That doesn’t look like a GitHub username.'); last = { state: '', version: '' }; if (!v) { X.toast('Automatic updates are off.'); return X.hide(); } document.querySelector('#ups').textContent = 'Checking…'; N.checkUpdate(); } });
}
window.onUpdate = function (state, version) {
  last = { state: state, version: version }; var el = document.querySelector('#ups'); if (el) return page();
  if (state !== 'ready') return;
  if (!X.idle()) return X.toast('Version ' + version + ' is ready. It starts next time you open the game.');
  X.sheet('<h2>Version ' + esc(version) + ' is ready</h2><p class="soft">It only takes a second, and your progress stays put.</p><button class="btn main" data-a="now">Update now</button><button class="btn" data-a="x">Later</button>', { now: function () { X.save(); N.restart(); }, x: X.hide });
};
function news() { // shown once after each new version
  if (!X.F.me() || X.R.ver === GAME.number) return; var first = X.R.ver === undefined && !X.S.st.solved; X.R.ver = GAME.number; X.save(); if (first) return;
  X.sheet('<h2>New in ' + GAME.name + '</h2><ul class="news">' + GAME.notes.split('. ').map(function (n) { return '<li>' + esc(n.replace(/\.$/, '')) + '</li>'; }).join('') + '</ul><button class="btn main" data-a="x">Let’s go</button>', { x: function () { X.close(); } }, function () { X.F.mail(); }); return true;
}
return { HOME: HOME, invite: invite, newYear: newYear, gift: gift, treat: treat, check: check, grid: grid, tell: tell, updates: page, line: line, news: news };
};
