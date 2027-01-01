/* Tentative – the camp shop. Everything costs marshmallows, and marshmallows only come from playing. */
window.Shop = function (X) {
'use strict';
var esc = X.esc, KIND = KINDS, CATS = [['who', 'Animals'], ['tent', 'Tents'], ['hat', 'Hats'], ['sky', 'Skies'], ['emo', 'Emotes'], ['mark', '✕ marks'], ['frame', 'Frames'], ['pal', 'Colours'], ['fx', 'Party']];
var cat = 'who', pick = null;
function me() { return X.F.me() || { name: 'Camper', who: 'bear' }; }
function has(kind, k) { return X.S.own[kind].indexOf(k) >= 0; }
function used(kind) { return kind === 'emo' ? '' : kind === 'who' ? me().who.split('+')[0] : X.S.use[kind]; }
function cur(kind) { return kind === cat && pick ? pick : used(kind) || 'clap'; }
function dressed() { var b = cur('who'), h = cur('hat'); return h === 'none' ? b : b + '+' + h; }
function pic(kind, k) {
  if (kind === 'who') return face(k + (me().who.split('+')[1] ? '+' + me().who.split('+')[1] : ''), 'try');
  if (kind === 'emo') return Emo.pic(k); if (kind === 'tent') return tent(k); if (kind === 'mark') return '<span class="mk">' + MARKS[k].g + '</span>';
  if (kind === 'hat') return '<span class="face try" style="--f:' + WHOBG[me().who.split('+')[0]] + '">' + critter(me().who.split('+')[0] + '+' + k) + '</span>';
  if (kind === 'frame') { var c = FRAMES[k].c; return '<span class="fr" style="background:' + (c[4] ? 'repeating-linear-gradient(45deg,' + c[0] + ' 0 7px,' + c[4] + ' 7px 12px)' : 'linear-gradient(' + c[0] + ',' + c[1] + ')') + ';box-shadow:0 4px 0 ' + c[2] + '"></span>'; }
  if (kind === 'sky') return '<span class="skyp" style="' + sky(k) + '"></span>';
  if (kind === 'pal') return '<span class="sw">' + colours(PALS[k].c).slice(0, 8).map(function (c) { return '<i style="background:' + c.hex + '"></i>'; }).join('') + '</span>';
  return '<span class="dots">' + FX[k].col.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</span>';
}
function sky(k) { if (Skies.has(k)) return 'background:url(' + Skies.thumb(k, document.documentElement.classList.contains('night')) + ') center/cover'; var c = SKIES[k].d ? SKIES[k][document.documentElement.classList.contains('night') ? 'n' : 'd'] : 0; return c ? 'background:linear-gradient(' + c.join(',') + ')' : 'background:url(img/bg_' + (document.documentElement.classList.contains('night') ? 'night' : 'day') + '.webp) center/cover'; }
function earn(g) { return g.land ? 'Explore ' + TENTATIVE.La.name(g.land) : g.side ? 'Finish ' + g.side : g.map ? 'Bigfoot’s Valley reward' : g.drop === 3 ? 'Five-star drops only' : g.drop ? 'Found in supply drops' : g.gold ? 'Beat ' + X.boss(g.gold) + ' on Nightmare' : g.full ? 'Beat ' + X.boss(g.full) + (g.legend ? '' : ' alone on Hard') : g.boss ? 'Beat ' + X.boss(g.boss) : g.badge ? g.badge : g.quest ? 'Beat Old Grizz' : g.event ? EVENTS[g.event].name + ' reward' : ''; }
function shelf(all, k) { // things to buy, cheapest first, then things to win
  function card(j) { var q = all[j], o = has(cat, j), u = used(cat) === j; return '<button class="' + (j === k ? 'on' : '') + (o ? '' : earn(q) ? ' dim' : '') + '" data-a="pick ' + j + '" aria-pressed="' + (j === k) + '">' + pic(cat, j) + q.name + '<small>' + (u ? 'In use' : o ? 'Yours' : earn(q) || q.cost + ' ' + MALLOW) + '</small></button>'; }
  var l = Object.keys(all).filter(function (j) { return !all[j].legend || has(cat, j); }), buyable = l.filter(function (j) { return !earn(all[j]); }).sort(function (a, b) { return (all[a].cost || 0) - (all[b].cost || 0); }), win = l.filter(function (j) { return earn(all[j]); }), big = buyable.filter(function (j) { return all[j].cost >= 300; }); buyable = buyable.filter(function (j) { return big.indexOf(j) < 0; });
  return '<div class="gear">' + buyable.map(card).join('') + '</div>' + (big.length ? '<h3>Big spenders</h3><p class="soft small">Save up. These are meant to take a while.</p><div class="gear rich">' + big.map(card).join('') + '</div>' : '') + (win.length ? '<h3>Prizes to win and find</h3><p class="soft small">These can’t be bought.</p><div class="gear">' + win.map(card).join('') + '</div>' : '');
}
function page() {
  var all = KIND[cat], k = cur(cat), g = all[k], own = has(cat, k), on = used(cat) === k, e = earn(g), short = (g.cost || 0) - X.S.mallow;
  var btn = on ? '<button class="btn" disabled>In use</button>' : own ? '<button class="btn main" data-a="buy">' + (cat === 'emo' ? 'Play it' : 'Use it') + '</button>' : e ? g.drop ? '<p class="soft small">Only found in ' + (g.drop === 3 ? 'Starlight Campers, the five-star drop' : g.drop === 2 ? 'Golden Coolers' : 'supply drops') + '</p>' : '<p class="soft small">To earn it: ' + e.charAt(0).toLowerCase() + e.slice(1) + '</p>' : short > 0 ? '<button class="btn" disabled>' + g.cost + ' ' + MALLOW + '</button><p class="soft small">' + short + ' more to go</p>' : '<button class="btn main" data-a="buy">Get it for ' + g.cost + ' ' + MALLOW + '</button>';
  return '<div class="wrap shop">' + X.top('Store') + '<div class="item flat show"' + (cat === 'sky' ? ' style="' + sky(k) + '"' : '') + '>' + (cat === 'emo' ? '<div class="mini emoshow">' + Emo.pic(k) + '<b>“' + g.t + '”</b></div>' : '<div class="mini"><div class="board"></div></div>') + '<div class="sp col center">' + face(dressed(), 'huge') + '<h3>' + g.name + '</h3>' + btn + '</div></div>' +
    '<div class="seg cats" role="group" aria-label="Shelf">' + CATS.map(function (c) { return '<button data-a="shopcat ' + c[0] + '" class="' + (cat === c[0] ? 'on' : '') + '" aria-pressed="' + (cat === c[0]) + '">' + c[1] + '</button>'; }).join('') + '</div>' + (cat === 'emo' ? '<p class="soft small">Send these in races and boss team-ups with the 😄 button. Your own animal acts them out on everyone’s screen.</p>' : '') +
    (cat === 'hat' && !FIT[me().who.split('+')[0]] ? '<p class="soft small">Bosses already come with their own hats. Switch to another animal to wear one of these.</p>' : '') + shelf(all, k) +
    X.dropcard() + X.mapcard() + '<div class="item"><span class="pic">' + X.img('who_owl') + '</span><span class="sp"><h3>' + X.S.hints + (X.S.hints === 1 ? ' hint' : ' hints') + '</h3><span class="soft small">The owl points the way, then explains if you ask</span></span><button class="btn" data-a="hints"' + (X.S.mallow < X.HINTCOST ? ' disabled' : '') + ' aria-label="Buy a hint for 3 marshmallows">+1 for ' + X.HINTCOST + ' ' + MALLOW + '</button></div>' +
    '<div class="item"><span class="pic">' + X.img('who_owl') + '</span><span class="sp"><h3>Five hints</h3><span class="soft small">A better deal than one at a time</span></span><button class="btn" data-a="hintpack"' + (X.S.mallow < 12 ? ' disabled' : '') + ' aria-label="Buy five hints for 12 marshmallows">+5 for 12 ' + MALLOW + '</button></div>' +
    '<div class="item"><span class="pic">' + X.img('p_cal') + '</span><span class="sp"><h3>Streak saver' + (X.S.saver ? ', ' + X.S.saver + ' ready' : '') + '</h3><span class="soft small">Miss a daily and your streak survives. Hold up to two.</span></span><button class="btn" data-a="saver"' + (X.S.mallow < 20 || X.S.saver >= 2 ? ' disabled' : '') + '>' + (X.S.saver >= 2 ? 'Full' : '20 ' + MALLOW) + '</button></div>' +
    '<button class="item" data-a="tab pack"><span class="pic">' + X.img('p_trophy') + '</span><span class="sp"><h3>Badges and stats</h3><span class="soft small">Your badges, streak and best times</span></span>' + IC.next + '</button><p class="soft small">Earn marshmallows by solving boards, beating bosses, and finishing the weekly trek and group goal. They can’t be bought with money.</p></div>';
}
function mount() { // a little board wearing whatever is picked
  var t = document.querySelector('.cats .on'); if (t) t.parentNode.scrollLeft = t.offsetLeft - t.parentNode.offsetLeft - (t.parentNode.clientWidth - t.offsetWidth) / 2;
  var bd = document.querySelector('.mini .board'); if (!bd) return; var P = Logic.make(X.puzzle('t:1').str), sol = Logic.solve(P.reg, P.n, 1)[0], base = X.look();
  var v = Board.make(bd, P, function () { return { set: base.contrast ? base.set : colours(PALS[cur('pal')].c), contrast: base.contrast, frame: FRAMES[cur('frame')].c }; });
  sol.forEach(function (c, r) { if (r < 3) v.cells[r * P.n + c].innerHTML = tent(cur('tent')); else [0, 1, 2, 3, 4].forEach(function (q) { if (q !== c && (q + r) % 2) v.cells[r * P.n + q].innerHTML = MARKS[cur('mark')].g; }); });
}
function buy() {
  var k = cur(cat), g = KIND[cat][k]; if (!has(cat, k)) { if (earn(g) || !(X.S.mallow >= g.cost)) return; X.S.mallow -= g.cost; X.S.own[cat].push(k); X.toast(g.name + ' is yours!'); }
  if (cat === 'emo') { X.save(); X.re(); return Emo.show(k, { who: me().who, mine: 1, test: 1 }); }
  if (cat !== 'who') X.S.use[cat] = k; if ((cat === 'hat' || cat === 'who') && X.F.me()) X.F.me().who = okWho(dressed()); X.save(); X.theme(); X.snd('coin'); X.re(); if (cat === 'fx') X.celebrate();
}
function pack() { if (X.S.mallow < 12) return; X.S.mallow -= 12; X.S.hints += 5; X.save(); X.snd('coin'); X.re(); }
function saver() { if (X.S.mallow < 20 || X.S.saver >= 2) return; X.S.mallow -= 20; X.S.saver++; X.save(); X.snd('coin'); X.re(); }
return { wear: function (kind, k) { if (!has(kind, k)) return; if (kind === 'who' || kind === 'hat') { var c = cat, p = pick; cat = kind; pick = k; X.F.me().who = okWho(dressed()); cat = c; pick = p; } if (kind !== 'who') X.S.use[kind] = k; X.save(); X.theme(); X.toast('Looking good!'); }, page: page, mount: mount, buy: buy, pic: pic, pack: pack, saver: saver, cat: function (c) { cat = c; pick = null; X.re(); }, pick: function (k) { pick = k; X.re(); if (cat === 'emo') return Emo.show(k, { who: me().who, mine: 1, test: 1 }); X.snd('x'); if (cat === 'fx') { var was = X.S.use.fx; X.S.use.fx = k; X.celebrate(); X.S.use.fx = was; } } };
};
