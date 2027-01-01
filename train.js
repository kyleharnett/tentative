/* Tentative – Training camp. Each technique has one worked example to follow, then three positions to solve alone. */
window.Train = function (X) {
'use strict';
var SKILLS = [
  { name: 'One square left', pic: 'tent_ridge', idea: 'If a row, column or patch has just one open square, its tent has to go there.', ask: 'One row, column or patch has a single open square. <b>Double tap it.</b>' },
  { name: 'Tiny patches', pic: 'tent_dome', idea: 'A patch with two open squares will use one of them. So any square touching or lined up with <b>both</b> can’t be a tent.', ask: 'Find a patch with two open squares, then <b>rule out</b> every square that clashes with both.' },
  { name: 'Clear around a tent', pic: 'tent_bell', idea: 'A new tent rules out its row, its column, its patch and all eight squares around it. Do this every time, and the next move often shows itself.', ask: 'One tent hasn’t been cleared around yet. <b>Rule out</b> everything it blocks.' },
  { name: 'Patch owns a line', pic: 'p_post', idea: 'When every open square in a patch sits in one row or column, that line’s tent is in that patch. Nothing else on the line can be a tent.', ask: 'Find a patch squeezed into one row or column, then <b>rule out</b> the rest of that line.' },
  { name: 'Line owns a patch', pic: 'p_map', idea: 'The same idea, turned around. When a row or column is only open inside one patch, that patch’s tent is on the line. Rule out the rest of the patch.', ask: 'Find a row or column that’s open in just one patch, then <b>rule out</b> the rest of that patch.' },
  { name: 'Two by two', pic: 'p_lantern_on', idea: 'A tent touches everything around it. So when a patch fits in a 2×2 block, the squares touching all of it can’t be tents.', ask: 'Find a patch that fits in a 2×2 block, then <b>rule out</b> squares that touch every part of it.' },
  { name: 'The squeeze', pic: 'who_frog', idea: 'Before you pitch, ask who would be left without room. If a tent somewhere wipes out a whole row, column or patch, it can’t go there.', ask: 'Find the square that would leave a row, column or patch with no room, and <b>rule it out</b>.' },
  { name: 'Patches sharing lines', pic: 'p_duel', idea: 'If two patches fit entirely inside the same two rows, they use up both rows. Every other patch has to stay out. Columns work too.', ask: 'Find two patches that share the same two rows or columns, then <b>rule out</b> everyone else there.' },
  { name: 'Lines sharing patches', pic: 'who_moose', idea: 'If two rows are only open inside the same two patches, those rows hold both of their tents. Rule the patches out everywhere else.', ask: 'Find two rows or columns that only reach two patches, then <b>rule out</b> those patches elsewhere.' },
  { name: 'What if?', pic: 'who_owl', idea: 'When nothing else works, picture a tent on a square and follow what it forces. If something ends up with no room, that square is out.', ask: 'One square leads to trouble a step or two later. Picture a tent there, then <b>rule it out</b>.' }
], PARTS = [['First steps', 0, 3], ['Everyday tricks', 3, 7], ['Expert moves', 7, 10]];
function $(s) { return document.querySelector(s); }
function done() { return X.S.train; }
function count() { return SKILLS.filter(function (_, i) { return done()[i]; }).length; }
function page(top) {
  var n = count(), nx = 0; while (nx < 10 && done()[nx]) nx++;
  return '<div class="wrap"><button class="btn slim" data-a="tab camp">' + IC.back + 'Camp</button>' + top + '<p class="soft">Ten techniques solve every board, with no guessing. Learn one, then try it on real positions.</p><div class="item flat"><span class="sp"><h3>' + n + ' of 10 learned</h3><div class="bar"><i style="width:' + n * 10 + '%"></i></div></span></div>' +
    '<button class="item" data-a="lesson"><span class="pic">' + X.img('p_compass') + '</span><span class="sp"><h3>Replay the tutorial</h3><span class="soft small">Watch the owl solve one, or try it with help</span></span>' + IC.next + '</button>' +
    PARTS.map(function (p) { return '<h3>' + p[0] + '</h3>' + SKILLS.slice(p[1], p[2]).map(function (s, j) { var i = p[1] + j; return '<button class="item' + (i === nx ? ' bosscard' : '') + '" data-a="train ' + i + '"><span class="pic">' + X.img(s.pic) + '</span><span class="sp"><h3>' + (i + 1) + '. ' + s.name + '</h3><span class="small">' + (done()[i] ? 'Learned. Tap for fresh practice' : i === nx ? n ? 'Up next' : 'Start here' : 'One example, three to solve') + '</span></span>' + (done()[i] ? '<i class="tickd">' + X.img('p_trophy') + '</i>' : IC.next) + '</button>'; }).join(''); }).join('') + '</div>';
}
function start(i) { i = +i; open(i, 0, (X.S.trainAt[i] || 0)); }
function open(i, step, from) { // step 0 is the worked example
  var l = DRILLS[i], d = l[step ? 1 + (from + step - 1) % (l.length - 1) : 0], id = 'x:train' + i + '_' + step; X.RAW[id] = d[0];
  X.play(id, { kind: 'train', title: SKILLS[i].name, skill: i, step: step, from: from, help: 0, slips: 0 }); var g = X.G; g.b = d[1].split('').map(Number); g.P.units.length; var r = g.race;
  if (i === 2) { var t = g.b.map(function (v, c) { return v === 2 ? c : -1; }).filter(function (c) { return c >= 0 && g.P.peers[c].some(function (p) { return !g.b[p]; }); })[0]; r.move = { src: [t], aim: g.P.peers[t].filter(function (p) { return !g.b[p]; }), text: 'This tent rules out its whole row and column, the rest of its patch, and every square it touches.', nudge: 'Look for the tent that still has open squares in its row, column or patch.', set: 1 }; }
  else r.move = X.find();
  r.aim = r.move.aim; r.v = r.move.set; X.redraw(); light(); X.foot();
}
function light() { // which squares glow
  var g = X.G, r = g.race, all = r.step === 0 || r.help > 1, src = all || r.help > 0; $('.board').classList.toggle('hinting', src);
  g.cells.forEach(function (e, c) { e.classList.toggle('src', src && r.move.src.indexOf(c) >= 0); e.classList.toggle('aim', all && r.aim.indexOf(c) >= 0 && g.b[c] !== r.v); e.classList.toggle('good', all && r.v === 2); });
}
function foot() {
  var r = X.G.race, s = SKILLS[r.skill], h;
  if (X.G.over) h = '<p aria-live="polite"><b>' + ['Now you’ve seen it.', 'That’s it!', 'Exactly right.', 'You’ve got this one.'][r.step] + '</b> ' + r.move.text + '</p><button class="btn main" data-a="tnext">' + (r.step === 3 ? 'Finish' : r.step ? 'Next one' : 'Try one yourself') + '</button>';
  else if (r.step === 0) h = '<p>' + s.idea + '</p><p><b>Here:</b> ' + r.move.text + ' <b>' + (r.v === 2 ? 'Double tap the glowing square.' : r.aim.length > 1 ? 'Tap or drag over the glowing squares.' : 'Tap the glowing square.') + '</b></p>';
  else h = '<p aria-live="polite">' + (r.note ? '<b>' + r.note + '</b> ' : '<b>' + r.step + ' of 3.</b> ') + (r.help > 1 ? r.move.text : r.help ? r.move.nudge : s.ask) + '</p>' + (r.help < 2 ? '<button class="btn" data-a="thelp">' + (r.help ? 'Show me the answer' : 'Give me a clue') + '</button>' : '');
  return '<div class="tip">' + h + '</div>';
}
function help() { X.G.race.help++; X.G.race.note = ''; X.snd('hoot'); light(); X.foot(); }
function nope(c) { // a square that isn't part of the move
  var g = X.G, r = g.race, now = Date.now(); if (r.step === 0 || g.over || g.b[c] || now - (r.last || 0) < 500) return; r.last = now; r.slips++; r.note = g.sol[c] && r.v === 1 ? 'Careful, that one could still be a tent.' : r.v === 1 ? 'Not that one. This technique rules out a different square.' : 'Not there yet.'; X.snd('x'); g.cells[c].classList.add('bad'); setTimeout(function () { g.cells[c].classList.remove('bad'); }, 500); if (r.slips === 3 && !r.help) return help(); X.foot();
}
function check() { // after every move
  var g = X.G, r = g.race; if (g.over || !r.aim) return; light(); if (!r.aim.every(function (c) { return g.b[c] === r.v; })) { if (r.note) { r.note = ''; X.foot(); } return; }
  g.over = true; X.snd(r.step === 3 ? 'win' : 'coin'); $('.board').classList.add('hinting'); g.cells.forEach(function (e, c) { e.classList.toggle('src', r.move.src.indexOf(c) >= 0); e.classList.toggle('aim', r.aim.indexOf(c) >= 0); e.classList.add('good'); }); X.foot();
}
function next() {
  var r = X.G.race, i = r.skill; if (r.step < 3) return open(i, r.step + 1, r.from);
  var first = !done()[i], n; done()[i] = 1; X.S.trainAt[i] = r.from + 3; if (first) X.S.mallow += 5; X.save(); n = SKILLS.map(function (_, k) { return k; }).filter(function (k) { return !done()[k]; })[0]; if (first) X.celebrate();
  function out() { X.hide(); X.show('train'); }
  X.sheet('<div class="center col">' + X.img(count() === 10 ? 'p_trophy' : SKILLS[i].pic, 'bossbig') + '<h2>' + (count() === 10 && first ? 'You know them all!' : first ? 'Technique learned' : 'Nicely practised') + '</h2><p class="soft">' + (count() === 10 && first ? 'Every board in the game can be solved with what you know now.' : SKILLS[i].idea) + '</p>' + (first ? '<p class="purse">+5 ' + MALLOW + '</p>' : '') + '</div>' + (n !== undefined ? '<button class="btn main" data-a="n">Next: ' + SKILLS[n].name + '</button>' : '') + '<div class="btns"><button class="btn" data-a="m">More practice</button><button class="btn" data-a="x">Done</button></div>', { n: function () { X.hide(); start(n); }, m: function () { X.hide(); open(i, 1, X.S.trainAt[i]); }, x: out }, null, out);
}
return { page: page, start: start, foot: foot, help: help, nope: nope, check: check, next: next, count: count, SKILLS: SKILLS };
};
