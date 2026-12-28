/* Tentative – plays what tools/sound/make.py composed. */
window.Sound = function (o) { // o: {on(), tunes(), quiet(), want() -> {song, place}}
'use strict';
var AC = null, buf = {}, busy = {}, bus = {}, now = { song: null, place: null };
function ctx() { if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AC = new C(); } if (AC.state === 'suspended' && !document.hidden) AC.resume(); return AC; }
function load(k, f) {
  if (buf[k]) return f(buf[k]); if (!SOUNDS[k] || !ctx()) return; if (busy[k]) { busy[k].push(f); return; } busy[k] = [f];
  var s = atob(SOUNDS[k][0]), a = new Uint8Array(s.length), i; for (i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
  AC.decodeAudioData(a.buffer, function (b) { buf[k] = b; busy[k].forEach(function (g) { g(b); }); delete busy[k]; }, function () { delete busy[k]; });
}
function play(k, vol) { if (!o.on() || o.quiet()) return; load(k, function (b) { var s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; g.gain.value = vol || .8; s.connect(g); g.connect(AC.destination); s.start(); }); }
function lane(name, k, vol) { // one looping track per lane, with a crossfade between tracks
  if (now[name] === k) { if (bus[name]) bus[name].g.gain.setTargetAtTime(vol, AC.currentTime, .4); return; } now[name] = k;
  var old = bus[name]; bus[name] = null; if (old) { old.g.gain.setTargetAtTime(0, AC.currentTime, .35); old.s.stop(AC.currentTime + 2); } if (!k) return;
  load(k, function (b) { if (now[name] !== k) return; var s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.loop = true; s.loopStart = SOUNDS[k][2] || 0; s.loopEnd = Math.min(b.duration, s.loopStart + SOUNDS[k][1]); g.gain.value = 0; g.gain.setTargetAtTime(vol, AC.currentTime, .6); s.connect(g); g.connect(AC.destination); s.start(); bus[name] = { s: s, g: g }; });
}
function tune() { if (!AC && !o.tunes()) return; if (!ctx()) return; var w = o.tunes() && !o.quiet() && !document.hidden ? o.want() : {}; lane('song', w.song || null, w.vol || .4); lane('place', w.place || null, .5); }
document.addEventListener('visibilitychange', function () { if (AC) { if (document.hidden) AC.suspend(); else AC.resume(); } tune(); });
return { play: play, tune: tune, get now() { return now; } };
};
