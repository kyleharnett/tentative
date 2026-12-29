/* Tentative – the camp shop. Everything costs marshmallows, and marshmallows only come from playing. */
window.Shop = function (X) {
'use strict';
var esc = X.esc, KIND = { tent: TENTS, hat: HATS, mark: MARKS, frame: FRAMES, pal: PALS, fx: FX }, CATS = [['tent', 'Tents'], ['hat', 'Hats'], ['mark', '✕ marks'], ['frame', 'Frames'], ['pal', 'Colours'], ['fx', 'Party']];
var cat = 'tent', pick = null;
function me() { return X.F.me() || { name: 'Camper', who: 'bear' }; }
function has(kind, k) { return X.S.own[kind].indexOf(k) >= 0; }
function cur(kind) { return kind === cat && pick ? pick : X.S.use[kind]; }
function dressed() { var b = me().who.split('+')[0], h = cur('hat'); return h === 'none' ? b : b + '+' + h; }
function pic(kind, k) {
  if (kind === 'tent') return tent(k); if (kind === 'mark') return '<span class="mk">' + MARKS[k].g + '</span>';
  if (kind === 'hat') return '<span class="face try" style="--f:' + WHOBG[me().who.split('+')[0]] + '">' + critter(me().who.split('+')[0] + '+' + k) + '</span>';
  if (kind === 'frame') { var c = FRAMES[k].c; return '<span class="fr" style="background:' + (c[4] ? 'repeating-linear-gradient(45deg,' + c[0] + ' 0 7px,' + c[4] + ' 7px 12px)' : 'linear-gradient(' + c[0] + ',' + c[1] + ')') + ';box-shadow:0 4px 0 ' + c[2] + '"></span>'; }
  if (kind === 'pal') return '<span class="sw">' + colours(PALS[k].c).slice(0, 8).map(function (c) { return '<i style="background:' + c.hex + '"></i>'; }).join('') + '</span>';
  return '<span class="dots">' + FX[k].col.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</span>';
}
function earn(g) { return g.badge ? g.badge : g.quest ? 'Beat Old Grizz' : g.event ? EVENTS[g.event].name + ' reward' : ''; }
function page() {
  var all = KIND[cat], k = cur(cat), g = all[k], own = has(cat, k), on = X.S.use[cat] === k, e = earn(g), short = (g.cost || 0) - X.S.mallow;
  var btn = on ? '<button class="btn" disabled>In use</button>' : own ? '<button class="btn main" data-a="buy">Use it</button>' : e ? '<p class="soft small">To earn it: ' + e.charAt(0).toLowerCase() + e.slice(1) + '</p>' : short > 0 ? '<button class="btn" disabled>' + g.cost + ' ' + MALLOW + '</button><p class="soft small">' + short + ' more to go</p>' : '<button class="btn main" data-a="buy">Get it for ' + g.cost + ' ' + MALLOW + '</button>';
  return '<div class="wrap shop">' + X.top('Store') + '<div class="item flat show"><div class="mini"><div class="board"></div></div><div class="sp col center">' + face(dressed(), 'huge') + '<h3>' + g.name + '</h3>' + btn + '</div></div>' +
    '<div class="seg cats" role="group" aria-label="Shelf">' + CATS.map(function (c) { return '<button data-a="shopcat ' + c[0] + '" class="' + (cat === c[0] ? 'on' : '') + '" aria-pressed="' + (cat === c[0]) + '">' + c[1] + '</button>'; }).join('') + '</div>' +
    '<div class="gear">' + Object.keys(all).map(function (j) { var q = all[j], o = has(cat, j), u = X.S.use[cat] === j; return '<button class="' + (j === k ? 'on' : '') + (o ? '' : earn(q) ? ' dim' : '') + '" data-a="pick ' + j + '" aria-pressed="' + (j === k) + '">' + pic(cat, j) + q.name + '<small>' + (u ? 'In use' : o ? 'Yours' : earn(q) || q.cost + ' ' + MALLOW) + '</small></button>'; }).join('') + '</div>' +
    '<div class="item"><span class="pic">' + X.img('who_owl') + '</span><span class="sp"><h3>' + X.S.hints + (X.S.hints === 1 ? ' hint' : ' hints') + '</h3><span class="soft small">The owl points the way, then explains if you ask</span></span><button class="btn" data-a="hints"' + (X.S.mallow < X.HINTCOST ? ' disabled' : '') + ' aria-label="Buy a hint for 3 marshmallows">+1 for ' + X.HINTCOST + ' ' + MALLOW + '</button></div>' +
    '<button class="item" data-a="tab pack"><span class="pic">' + X.img('p_trophy') + '</span><span class="sp"><h3>Badges and stats</h3><span class="soft small">Your badges, streak and best times</span></span>' + IC.next + '</button><p class="soft small">Earn marshmallows by solving boards, beating bosses, and finishing the weekly trek and group goal. They can’t be bought with money.</p></div>';
}
function mount() { // a little board wearing whatever is picked
  var bd = document.querySelector('.mini .board'); if (!bd) return; var P = Logic.make(X.puzzle('t:1').str), sol = Logic.solve(P.reg, P.n, 1)[0], base = X.look();
  var v = Board.make(bd, P, function () { return { set: base.contrast ? base.set : colours(PALS[cur('pal')].c), contrast: base.contrast, frame: FRAMES[cur('frame')].c }; });
  sol.forEach(function (c, r) { if (r < 3) v.cells[r * P.n + c].innerHTML = tent(cur('tent')); else [0, 1, 2, 3, 4].forEach(function (q) { if (q !== c && (q + r) % 2) v.cells[r * P.n + q].innerHTML = MARKS[cur('mark')].g; }); });
}
function buy() {
  var k = cur(cat), g = KIND[cat][k]; if (!has(cat, k)) { if (earn(g) || !(X.S.mallow >= g.cost)) return; X.S.mallow -= g.cost; X.S.own[cat].push(k); X.toast(g.name + ' is yours!'); }
  X.S.use[cat] = k; if (cat === 'hat' && X.F.me()) X.F.me().who = okWho(dressed()); X.save(); X.snd('coin'); X.re(); if (cat === 'fx') X.celebrate();
}
return { page: page, mount: mount, buy: buy, cat: function (c) { cat = c; pick = null; X.re(); }, pick: function (k) { pick = k; X.re(); X.snd('x'); if (cat === 'fx') { var was = X.S.use.fx; X.S.use.fx = k; X.celebrate(); X.S.use.fx = was; } } };
};
