/* Tentative – emotes. Your own animal pops up big on everyone's screen. b is the plain cheer that older copies and closed-game alerts show instead. */
var EMOTES = {
  clap: { name: 'Clap', e: '👏', t: 'Well done!', b: 0, a: 'hop' }, fire: { name: 'On fire', e: '🔥', t: 'On fire!', b: 1, a: 'shake' }, laugh: { name: 'Laugh', e: '😂', t: 'Ha ha ha!', b: 2, a: 'wob' }, cup: { name: 'Champion', e: '🏆', t: 'Champion!', b: 3, a: 'hop' }, shock: { name: 'Shock', e: '😱', t: 'No way!', b: 4, a: 'shake' },
  wave: { name: 'Wave', cost: 5, e: '👋', t: 'Hi there!', b: 0, a: 'wob' }, luck: { name: 'Good luck', cost: 5, e: '🍀', t: 'Good luck!', b: 0, a: 'hop' }, oops: { name: 'Oops', cost: 6, e: '🙈', t: 'Oops!', b: 4, a: 'duck' }, heart: { name: 'Love it', cost: 6, e: '❤️', t: 'Love it!', b: 0, a: 'beat' },
  gg: { name: 'Good game', cost: 8, e: '🤝', t: 'Good game!', b: 0, a: 'hop' }, think: { name: 'Thinking', cost: 8, e: '🤔', t: 'Hmmm…', b: 4, a: 'lean' }, newyear: { name: 'New Year', cost: 10, e: '🎆', t: 'Happy New Year!', b: 3, a: 'spin', s: 'win' }, sweat: { name: 'Close one', cost: 10, e: '😅', t: 'That was close!', b: 4, a: 'shake' },
  snail: { name: 'Snail', cost: 10, e: '🐌', t: 'Too slow!', b: 2, a: 'lean' }, nap: { name: 'Nap', cost: 10, e: '😴', t: 'Wake me when you’re done', b: 2, a: 'lean' }, rocket: { name: 'Rocket', cost: 12, e: '🚀', t: 'See ya!', b: 1, a: 'fly' }, eyes: { name: 'Watching', cost: 12, e: '👀', t: 'I’m watching you', b: 4, a: 'rise' }, cry: { name: 'Not fair', cost: 12, e: '😭', t: 'Not fair!', b: 4, a: 'shake' },
  cool: { name: 'Too easy', cost: 15, e: '😎', t: 'Too easy.', b: 1, a: 'lean' }, corn: { name: 'Popcorn', cost: 15, e: '🍿', t: 'This’ll be good', b: 2, a: 'hop' }, dance: { name: 'Dance', cost: 15, e: '🕺', t: 'Victory dance!', b: 3, a: 'dance', s: 'win' }, smore: { name: 'S’mores', cost: 15, e: '🍫', t: 'S’mores on me!', b: 0, a: 'hop' },
  brain: { name: 'Big brain', cost: 18, e: '🧠', t: 'Big brain!', b: 1, a: 'beat' }, ghost: { name: 'Boo', cost: 18, e: '👻', t: 'Boo!', b: 4, a: 'rise', s: 'growl' }, clock: { name: 'Tick tock', cost: 18, e: '⏰', t: 'Tick tock…', b: 2, a: 'wob' }, behind: { name: 'Behind you', cost: 20, e: '🐾', t: 'Behind you!', b: 4, a: 'rise', s: 'growl' }, skunk: { name: 'Stinky', cost: 20, e: '🦨', t: 'P.U.!', b: 2, a: 'shake' },
  rain: { name: 'Rain cloud', cost: 22, e: '🌧️', t: 'Raining on your parade', b: 2, a: 'lean' }, bolt: { name: 'Lightning', cost: 25, e: '⚡', t: 'Lightning fast!', b: 1, a: 'shake' }, howl: { name: 'Howl', cost: 30, e: '🌕', t: 'Awoooooo!', b: 1, a: 'rise', s: 'howl' }, dino: { name: 'Rawr', cost: 30, e: '🦖', t: 'RAWR!', b: 4, a: 'stomp', s: 'growl' },
  mic: { name: 'Mic drop', cost: 35, e: '🎤', t: 'Mic drop.', b: 3, a: 'stomp' }, magic: { name: 'Pure magic', cost: 40, e: '🦄', t: 'Pure magic!', b: 3, a: 'spin', s: 'win' }, crown: { name: 'Royalty', cost: 40, e: '👑', t: 'Bow to me!', b: 3, a: 'stomp', s: 'win' },
  kneel: { name: 'Kneel', cost: 300, e: '🤴', t: 'Kneel, campers!', b: 3, a: 'stomp', s: 'win' }, money: { name: 'Big spender', cost: 1000, e: '🤑', t: 'I can afford this!', b: 2, a: 'dance', s: 'win' },
  twins: { name: 'Double trouble', side: 'Twin Pines', e: '👯', t: 'Double trouble!', b: 3, a: 'dance', s: 'win' }, fish: { name: 'Fishy', drop: 1, e: '🐟', t: 'Something’s fishy', b: 4, a: 'lean' }, bee: { name: 'Buzz off', drop: 1, e: '🐝', t: 'Buzz off!', b: 2, a: 'shake' }, cosmic: { name: 'Cosmic', drop: 3, e: '🌌', t: 'Out of this world!', b: 3, a: 'fly', s: 'win' },
  hug: { name: 'Bear hug', drop: 1, e: '🐻', t: 'Bear hug!', b: 0, a: 'beat' }, lucky: { name: 'Lucky', drop: 1, e: '🎁', t: 'Lucky me!', b: 3, a: 'hop', s: 'win' }, legend: { name: 'Legend', drop: 2, e: '⛺', t: 'Camp legend!', b: 3, a: 'spin', s: 'win' }
};
KINDS.emo = EMOTES;
window.Emo = (function () {
  var box, timer, last = {}, sent = 0;
  function ok(k) { return typeof k === 'string' && EMOTES.hasOwnProperty(k); }
  function basic(i) { return ['clap', 'fire', 'laugh', 'cup', 'shock'][i]; }
  function pic(k) { return '<span class="emo">' + EMOTES[k].e + '</span>'; }
  /* o: who, name, small (a banner above the board, so nobody loses sight of their squares), test (store preview) */
  function show(k, o) {
    if (!ok(k)) return; var X = TENTATIVE, m = EMOTES[k], from = o.name || ''; if (!o.mine && !o.test) { if (X.S.set.hush) return; if (Date.now() - (last[from] || 0) < 1500) return; last[from] = Date.now(); }
    if (!box) { box = document.createElement('div'); box.id = 'emote'; document.body.appendChild(box); } clearTimeout(timer);
    box.className = 'on ' + (X.G && !X.G.over && document.querySelector('#veil').hidden ? 'top' : o.test ? 'mid low' : 'mid'); box.setAttribute('role', 'status');
    box.innerHTML = '<div class="es a-' + m.a + '"><span class="ew">' + critter(o.who) + '</span><span class="ee">' + m.e + '</span></div><div class="et"><b>' + m.t + '</b><small>' + X.esc(o.mine ? 'You' : from) + '</small></div>';
    X.snd(m.s || 'coin'); timer = setTimeout(function () { box.className = ''; box.innerHTML = ''; }, 2600);
  }
  function mine() { var o = TENTATIVE.S.own.emo; return Object.keys(EMOTES).filter(function (k) { return o.indexOf(k) >= 0; }).sort(function (a, b) { return (EMOTES[b].cost || 0) - (EMOTES[a].cost || 0); }); }
  function row() { return '<div class="emorow">' + mine().map(function (k) { return '<button data-a="c ' + k + '" aria-label="Send ' + EMOTES[k].t + '">' + EMOTES[k].e + '</button>'; }).join('') + '</div>'; }
  function wait() { var d = Date.now(); if (d - sent < 2000) return true; sent = d; return false; } // one every two seconds
  /* a tray over the lower half of a race: the board keeps running underneath */
  function close() { var t = document.querySelector('#emotray'); if (t) t.remove(); }
  function tray(send) {
    if (document.querySelector('#emotray')) return close(); var X = TENTATIVE, t = document.createElement('div'); t.id = 'emotray';
    t.innerHTML = row() + '<div class="btns"><button class="btn slim" data-a="h">' + (X.S.set.hush ? 'Unmute' : 'Mute others') + '</button><button class="btn slim" data-a="x">Close</button></div>'; document.body.appendChild(t);
    X.bind(t, { c: function (k) { if (send(k) !== false) close(); }, x: close, h: function () { X.S.set.hush = X.S.set.hush ? 0 : 1; X.save(); close(); X.toast(X.S.set.hush ? 'Other people’s emotes are hidden.' : 'Emotes are showing again.'); } });
  }
  return { ok: ok, basic: basic, pic: pic, show: show, row: row, tray: tray, close: close, wait: wait };
})();
