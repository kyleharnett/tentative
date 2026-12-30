/* Tentative – New Year's Bash. Counts down on Camp from Dec 26, opens one second into January 1 by the phone's own clock, and runs until January 10. */
LEVELS.season.newyear = ["Eaaabbbbbbbcbbbcccbdeccbbdefbbbdeeeeb","Eabccddabbccdaaaeddfaaefdfafffdffffdd","Eaaaaaaabccddaabcccdddbcddddebbfdgeebbbbgebbbbbbbb","Eaaabcccdaabbbcdaaabccddeabffedeabbbedeegeeeeeeeee","Naabccddaabcceebbbcceebfbccccbffffccbfggcccbgggccc","Naaaaaaabbaaccaaaadccadddddeedeeeeeedeeffgeeeeggge","Eaaaaaabbaaacbbbbdaaccccbdaacccbbeccccccfeeecccffeeeegccfeehhcccf","Naaaabbccaaabbbccaaaccccdefadddddefffgdddhhhggdddhhhhddddhhhhhddd","Naaaaabbcdaeeebccddedeeccdddddfccddghhffhddghhhhhdddhhhhhdhhhhhhh","Haaabbbccaaabbcccddbbeeecffffffecggfhffecghfheeeeghhhhehhghhhhhhh","Naaaabbbbbaaaabbccdaaaaabcddaeeeeccddeeeeeddddffeedddddeeedddddghidddddgghiiddddgg","Haaaaabbccaadddebbcaadeeeeccaffffeeccfffffeeecfffffgggcffffffghhfifffigihfiiiiiiii"];
window.Bash = function (X) {
'use strict';
var was = '', big = null, lastBig = '';
function now() { return new Date(); }
function state() { // on: open now. soon: counting down.
  var d = now(), y = d.getFullYear(), open = new Date(y, 0, 1, 0, 0, 1), end = new Date(y, 0, 11);
  if (d >= open && d < end) return { on: true, y: y, end: end };
  if (d.getMonth() === 11 && d.getDate() >= 26) y++; else if (d >= open) return null;
  return { on: false, y: y, at: new Date(y, 0, 1, 0, 0, 1) };
}
function ev() { var s = state(); return s && { id: s.y + '_newyear', s: 'newyear', y: s.y, on: s.on, days: s.on ? Math.ceil((s.end - now()) / 864e5) : 0, e: EVENTS.newyear }; }
function left(s) { var t = Math.max(0, Math.ceil((s.at - now()) / 1000)), d = t / 86400 | 0, h = (t / 3600 | 0) % 24, m = (t / 60 | 0) % 60; function p(n) { return (n < 10 ? '0' : '') + n; } return (d ? d + 'd ' : '') + (d || h ? p(h) + 'h ' : '') + p(m) + 'm ' + p(t % 60) + 's'; }
function track() {
  function own(k, j) { return function () { if (X.S.own[k].indexOf(j) < 0) X.S.own[k].push(j); }; }
  return [{ at: 1, name: 'New Year hat', pic: X.pic('hat', 'newyear'), give: own('hat', 'newyear') }, { at: 4, name: 'Countdown confetti', pic: X.pic('fx', 'countdown'), give: own('fx', 'countdown') },
    { at: 8, name: 'Midnight sky', pic: X.pic('sky', 'midnight'), give: own('sky', 'midnight') }, { at: 12, name: 'Midnight clock tent and 20 marshmallows', pic: tent('clock'), give: function () { own('tent', 'clock')(); X.S.mallow += 20; } }];
}
function card() {
  var s = state(), n; if (!s) return ''; n = (X.S.season[s.y + '_newyear'] || []).length;
  return '<button class="item partycard" data-a="event newyear"><span class="pic">' + tent('clock', '', s.on) + '</span><span class="sp"><h3>New Year’s Bash</h3><span class="small">' + (s.on ? n === 12 ? 'All twelve chimes rung. Happy ' + s.y + '!' : n + ' of 12 boards, open until January 10' : 'Opens at midnight on New Year’s Eve') + '</span>' + (s.on ? '' : '<b class="count" data-count>' + left(s) + '</b>') + '</span>' + IC.next + '</button>';
}
function soon(top) { // the page before it opens
  var s = state(); return '<div class="wrap"><button class="btn slim" data-a="tab camp">' + IC.back + 'Camp</button>' + top('New Year’s Bash') + '<div class="item flat partycard big"><div class="sp center">' + tent('clock') + '<p>Opens in</p><b class="count" data-count aria-live="off">' + left(s) + '</b><p class="small">One second past midnight, January 1, ' + s.y + '. Everyone gets the same twelve boards.</p></div></div><h3>Prizes</h3>' +
    track().map(function (r) { return '<div class="item"><span class="pic">' + r.pic + '</span><span class="sp"><h3>' + r.name + '</h3><span class="soft small">' + (r.at === 1 ? 'Solve 1 board' : 'Solve ' + r.at + ' boards') + '</span></span></div>'; }).join('') + '<p class="soft small">Be in the game at midnight to count down the last ten seconds.</p></div>';
}
function show10(t) { // the last ten seconds, right across the screen
  if (t === lastBig) return; lastBig = t; if (!t) { if (big) big.remove(); big = null; return; }
  if (!big) { big = document.createElement('div'); big.id = 'ten'; big.setAttribute('aria-live', 'assertive'); document.body.appendChild(big); }
  big.innerHTML = '<b>' + t + '</b>'; X.snd(t.length > 2 ? 'win' : 'coin');
}
function rockets() { [0, 1600, 3200].forEach(function (w) { setTimeout(function () { var u = X.S.use.fx; X.S.use.fx = 'fireworks'; X.celebrate(); X.S.use.fx = u; }, w); }); }
var again = 0;
function greet() {
  var s = state(); clearTimeout(again); if (window.TL_QUIET || !s || !s.on || !X.name() || !X.S.seen || X.S.feat['ny' + s.y]) return; if (!X.idle()) { if (X.atCamp()) again = setTimeout(greet, 1000); return; } X.S.feat['ny' + s.y] = 1; X.save(); rockets(); X.snd('win');
  X.sheet('<div class="center col">' + X.img('tent_clock_lit', 'bossbig') + '<h2>Happy New Year, ' + X.esc(X.name()) + '!</h2><p class="soft">It’s ' + s.y + ', and the New Year’s Bash is open. Twelve party boards and four prizes, until January 10.</p></div><button class="btn main" data-a="go">Join the party</button><button class="btn" data-a="x">Later</button>', { go: function () { X.hide(); X.open('newyear'); }, x: function () { X.hide(); X.show('camp'); } }, null, function () { X.hide(); });
}
function tick() {
  var s = state(), k = !s ? '' : s.on ? 'on' : 'soon', t = s && !s.on ? s.at - 1000 - now() : 1e9; // t: milliseconds to midnight itself
  if (s && !s.on) document.querySelectorAll('[data-count]').forEach(function (e) { var v = left(s); if (e.textContent !== v) e.textContent = v; });
  show10(k === 'soon' && t <= 1e4 && !X.busy() && !document.hidden ? t > 0 ? String(Math.ceil(t / 1000)) : String(s.y) : '');
  if (was === 'soon' && k === 'on') { if (X.busy()) { X.toast('Happy New Year! The New Year’s Bash is open at Camp.'); rockets(); } else { X.refresh(); setTimeout(greet, 400); } }
  was = k;
}
setInterval(tick, 200);
return { ev: ev, card: card, soon: soon, track: track, greet: greet, state: state };
};
