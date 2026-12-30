/* Tentative – the tutorial for new players. Part 1: the rules on a guided board. Part 2: lanterns, undo and hints. Then a short tour of Camp. */
window.Tutorial = function (X) {
'use strict';
var BOARDS = ['', 'Eaaabbacccbaccdbaceeeaaeee', 'Eaabbcaaabcaabbcdddbceeddc'], touring = null;
function $(s) { return document.querySelector(s); }
function all(g, v) { return function (c) { return g.b[c] === v; }; }
function steps(g) { // on: squares to act on, v: what they should become, src: squares kept bright
  var P = g.P, n = g.n, u = P.units;
  function near(t) { return P.peers[t].filter(function (c) { return Math.abs((c / n | 0) - (t / n | 0)) < 2 && Math.abs(c % n - t % n) < 2; }); }
  function not(l, t) { return l.filter(function (c) { return c !== t; }); }
  if (g.race.part === 1) return [
    { text: 'Hello, ' + X.esc(X.name()) + '! I’m the camp owl. Five tents need a spot on this board, and campers like their space. There are <b>three rules</b>.', btn: 'Show me' },
    { on: [13], src: [13], v: 2, text: '<b>Rule 1: one tent in every coloured patch.</b> This patch is a single square, so its tent must go here. <b>Double tap it.</b>' },
    { on: not(u[2], 13), src: u[2], v: 1, text: '<b>Rule 2: one tent in every row and column.</b> This row has its tent now. <b>Drag along it</b> to cross off the rest.' },
    { on: not(u[n + 3], 13), src: u[n + 3], v: 1, text: 'Same for the column. <b>Drag down it</b> to cross off the rest.' },
    { on: near(13), src: near(13).concat(13), v: 1, text: '<b>Rule 3: tents never touch,</b> not even at a corner. <b>Tap the squares</b> around this tent that are still open.' },
    { on: [4], src: u[2 * n + P.reg[4]], v: 2, text: 'Now the crosses pay off. This patch has <b>one open square left</b>, so that’s where its tent goes. <b>Double tap it.</b>' },
    { on: P.peers[4].slice(), src: P.peers[4].concat(4), v: 1, text: 'New tent, same routine. <b>Cross off</b> everything left in its row, its column and its patch.' },
    { free: 'Your turn! Three tents to go. Look for a row, column or patch with one open square.' }
  ];
  return [
    { text: 'On a real board you carry <b>three lanterns</b>. They’re at the top left. A tent in the wrong spot blows one out.', btn: 'What happens then?' },
    { on: [12], src: [6, 12], v: 2, done: function () { return g.miss > 0; }, text: 'Let’s break a rule on purpose. This square touches the tent. <b>Double tap it anyway.</b>' },
    { enter: function () { g.race.lamps = 3; }, text: 'Out went a lantern, and the game told you why. I’ve lit it again. <b>Crosses never cost anything</b>, so mark as many as you like.', btn: 'Good to know' },
    { on: P.peers[6].slice(), src: P.peers[6].concat(6), v: 1, done: function () { return g.b.filter(function (v) { return v === 1; }).length > 2; }, text: 'Cross off a couple of squares this tent rules out. <b>Tap or drag</b> over any glowing ones.' },
    { tool: 'undo', enter: function () { g.race.marks = g.b.join(''); }, done: function () { return g.b.join('') !== g.race.marks; }, text: 'Changed your mind? <b>Tap Undo</b> to take back your last move.' },
    { tool: 'owl', done: function () { return g.race.asked && !g.hint; }, text: 'If you’re ever stuck, ask me. First you get a nudge, then the answer if you want it. <b>Tap Hint.</b> This one’s free.' },
    { free: 'The rest is yours. Cross off, then look for the one square left.' }
  ];
}
function board(part, then) {
  var id = 'x:lesson' + part; X.RAW[id] = BOARDS[part];
  X.play(id, { kind: 'lesson', part: part, title: part === 1 ? 'Learn to play' : 'Lanterns and hints', step: 0, then: then, lamps: part === 2 ? 3 : undefined, aim: [] });
}
function start(then) { board(1, typeof then === 'function' ? then : null); }
function begin() { var g = X.G, r = g.race; if (r.part === 2) { g.b[6] = 2; X.redraw(); } r.list = steps(g); r.free = false; go(0); }
function go(i) {
  var g = X.G, r = g.race, s = r.list[i]; r.step = i; if (s.enter) s.enter(); if (s.on) s.on = s.on.filter(function (c) { return g.b[c] !== s.v; });
  r.aim = s.free ? null : s.on || []; r.v = s.v; r.free = !!s.free; if (s.free) { nudgeLater(); X.say(s.free); } else X.say(''); X.redraw(); light(); X.foot(); bar();
}
function light() {
  var g = X.G, s = g.race.list[g.race.step]; if (g.hint) return; $('.board').classList.toggle('hinting', !!s.on);
  g.cells.forEach(function (e, c) { e.classList.toggle('src', !!s.on && s.src.indexOf(c) >= 0); e.classList.toggle('aim', !!s.on && s.on.indexOf(c) >= 0 && g.b[c] !== s.v); e.classList.toggle('good', !!s.on && !(g.race.part === 2 && g.race.step === 1)); });
}
function bar() {
  var r = X.G.race, f = $('.field'); if (!f || !r.list) return; f.innerHTML = '<div class="steps"><span class="dots" role="img" aria-label="Step ' + (r.step + 1) + ' of ' + r.list.length + '">' + r.list.map(function (_, i) { return '<i class="' + (i < r.step ? 'was' : i === r.step ? 'now' : '') + '"></i>'; }).join('') + '</span><button class="skip" data-a="skip">Skip tutorial</button></div>';
}
function check() { // after every move
  var g = X.G, r = g.race, s; if (!r.list || g.over) return; s = r.list[r.step]; if (s.free) return nudgeLater();
  if (s.done ? s.done() : s.on && s.on.every(all(g, s.v))) return s.on && s.v === 2 && !s.done ? later(function () { go(r.step + 1); }, 450) : s.done && s.on && s.v === 2 ? later(function () { go(r.step + 1); }, 1500) : go(r.step + 1);
  light();
}
function later(f, ms) { var g = X.G, r = g.race, at = r.step; if (r.wait === at) return; r.wait = at; r.aim = []; light(); setTimeout(function () { if (X.G === g && !g.over && r.step === at) f(); }, ms); } // let the tent land first
function nudgeLater() { var g = X.G; clearTimeout(g.race.idle); g.race.idle = setTimeout(function () { var b = $('.tools .owl'); if (X.G === g && b) b.classList.add('pulse'); }, 15000); }
function next() { var r = X.G.race; go(r.step + 1); }
function ask() { var g = X.G; if (g.over || g.hint) return; g.race.asked = 1; X.hint(); }
function tools(on) { // on: the one button that matters right now
  var g = X.G, off = function (k) { return on && on !== k ? ' disabled' : ''; };
  return '<div class="tools two"><button data-a="undo" class="' + (on === 'undo' ? 'pulse' : '') + '"' + (g.hist.length ? off('undo') : ' disabled') + '>' + IC.undo + 'Undo</button><button data-a="towl" class="owl' + (on === 'owl' ? ' pulse' : '') + '"' + off('owl') + '>' + X.img('who_owl') + 'Hint</button></div>';
}
function foot(msg) {
  var r = X.G.race; if (!r.list || X.G.over) return ''; var s = r.list[r.step]; if (s.free) return '<div class="say" aria-live="polite">' + (msg || s.free) + '</div>' + tools();
  return '<div class="tip owltip"><div class="owlsay">' + X.img('who_owl') + '<p aria-live="polite">' + (r.wait === r.step ? msg ? '<b>' + msg + '</b>' : 'Perfect.' : s.text) + '</p></div>' + (s.btn ? '<button class="btn main" data-a="tutnext">' + s.btn + '</button>' : '') + '</div>' + (s.tool ? tools(s.tool) : '');
}
function slip() { // a tent in the wrong spot
  var r = X.G.race; if (r.part !== 2) return ' That’s fine, it’s only practice.'; r.lamps--; if (r.lamps > 0) return ''; r.lamps = 3; return ' That was your last lantern, so I’ve lit them all again.';
}
function seen() { X.S.seen = true; X.save(); }
function pay(part) { var first = (X.S.tut || 0) < part; if (first) { X.S.tut = part; X.S.mallow += 5; X.save(); } return first ? '<p class="purse">+5 ' + MALLOW + '</p>' : ''; }
function won(g) {
  var r = g.race, p = pay(r.part), then = r.then; seen(); clearTimeout(r.idle); X.snd('win'); $('.board').classList.add('won'); X.celebrate();
  function camp() { X.hide(); X.show('camp'); }
  function on() { X.hide(); if (then) then(); else { X.show('camp'); tour(); } }
  setTimeout(function () {
    if (X.G !== g) return;
    if (r.part === 1) X.sheet('<div class="center col">' + X.img('tent_ridge', 'bossbig') + '<h2>Your first camp!</h2><p class="soft">Those three rules are the whole game, and you never have to guess. One more short board shows you lanterns, Undo and hints.</p>' + p + '</div><button class="btn main" data-a="n">Show me</button><button class="btn" data-a="x">' + (then ? 'Skip to my game' : 'Skip to camp') + '</button>', { n: function () { X.hide(); board(2, then); }, x: on }, null, on);
    else X.sheet('<div class="center col">' + X.img('p_trophy', 'bossbig') + '<h2>You’re ready, ' + X.esc(X.name()) + '!</h2><p class="soft">Cross off, find the one square left, pitch. If boards get tricky, Training camp teaches one trick at a time.</p>' + p + '</div>' + (then ? '<button class="btn main" data-a="x">Let’s play</button>' : '<button class="btn main" data-a="x">Show me around camp</button><button class="btn" data-a="one">Straight to level ' + X.level() + '</button>'), { x: on, one: function () { X.hide(); X.play('t:' + X.level()); } }, null, then ? on : camp);
  }, 1700);
}
function skip() { var r = X.G.race, t = r.then; clearTimeout(r.idle); seen(); if (t) t(); else X.show('camp'); }
/* asked once, the first time a new player reaches Camp */
function hello() {
  if (window.TL_QUIET || touring || !X.name() || X.S.seen || !X.idle() || !X.atCamp()) return;
  X.sheet('<div class="center col">' + X.img('who_owl', 'bossbig') + '<h2>Welcome to camp, ' + X.esc(X.name()) + '!</h2><p class="soft">New here? I’ll show you how to play on a real board. It takes about three minutes.</p></div><button class="btn main" data-a="go">Teach me</button><button class="btn" data-a="x">I know how to play</button>', { go: function () { X.hide(); start(); }, x: function () { X.hide(); seen(); } }, null, function () { X.hide(); seen(); });
}
/* the tour: one thing lit at a time */
var STOPS = [
  ['.home .go', 'Your next board', 'Tap here to play. Levels start small and grow with you.'],
  ['.home .bosscard', 'Bosses', 'They’ll fog the board, steal your marks and tease you. Beat one to meet the next.'],
  ['.home [data-a="tab train"].item', 'Training camp', 'Ten tricks, one at a time, for when boards get harder.'],
  ['nav [data-a="tab daily"]', 'Daily', 'A new board every day, the same one for everybody.'],
  ['nav [data-a="tab family"]', 'Family', 'Race friends and family, send challenges and share a camp.'],
  ['nav [data-a="tab shop"]', 'Store', 'Spend marshmallows on tents, hats and sparkle.']
];
function tour() {
  var list = STOPS.filter(function (s) { return $(s[0]); }), i = 0, el = document.createElement('div'); if (!list.length || touring) return; el.id = 'tour'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.appendChild(el); touring = { end: end };
  function end() { el.remove(); window.removeEventListener('resize', draw); touring = null; var a = $('#app'); if (a) a.scrollTop = 0; }
  function draw() {
    var s = list[i], t = $(s[0]); if (!t) return end(); if (t.closest('.home')) t.scrollIntoView({ block: 'center' }); var b = t.getBoundingClientRect(), up = b.top + b.height / 2 > innerHeight * .5, last = i === list.length - 1;
    el.innerHTML = '<div class="hole" style="left:' + (b.left - 6) + 'px;top:' + (b.top - 6) + 'px;width:' + (b.width + 12) + 'px;height:' + (b.height + 12) + 'px"></div><div class="tip tourtip" style="' + (up ? 'bottom:' + (innerHeight - b.top + 20) : 'top:' + (b.bottom + 20)) + 'px"><div class="owlsay">' + X.img('who_owl') + '<p aria-live="polite"><b>' + s[1] + '</b><br>' + s[2] + '</p></div><div class="btns"><button class="btn" data-t="x">' + (last ? 'Later' : 'Skip') + '</button><button class="btn main" data-t="n">' + (last ? 'Play level ' + X.level() : 'Next') + '</button></div></div>';
    el.querySelector('[data-t=n]').focus({ preventScroll: true });
  }
  el.addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (!b) return; X.snd('x'); if (b.dataset.t === 'x') return end(); if (++i < list.length) return draw(); end(); X.play('t:' + X.level()); });
  window.addEventListener('resize', draw); draw();
}
return { start: start, begin: begin, check: check, foot: foot, next: next, ask: ask, slip: slip, won: won, skip: skip, hello: hello, tour: tour, seen: seen, bar: bar, get on() { return !!touring; }, back: function () { if (!touring) return false; touring.end(); return true; } };
};
