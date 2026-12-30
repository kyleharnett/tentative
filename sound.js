/* Tentative – plays what tools/sound/make.py composed. */
window.Sound = function (o) { // o: {on(), tunes(), quiet(), want() -> {song, place}}
'use strict';
var AC = null, buf = {}, busy = {}, bus = {}, talk = null, files = {}, now = { song: null, place: null };
function ctx() { if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AC = new C(); } if (AC.state === 'suspended' && !document.hidden) AC.resume(); return AC; }
function load(k, f) {
  if (buf[k]) return f(buf[k]); if (!SOUNDS[k] || !ctx()) return; if (busy[k]) { busy[k].push(f); return; } busy[k] = [f];
  var s = atob(SOUNDS[k][0]), a = new Uint8Array(s.length), i; for (i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
  AC.decodeAudioData(a.buffer, function (b) { buf[k] = b; busy[k].forEach(function (g) { g(b); }); delete busy[k]; }, function () { delete busy[k]; });
}
function play(k, vol) { if (!o.on() || o.quiet()) return; load(k, function (b) { var s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; g.gain.value = vol || .8; s.connect(g); g.connect(AC.destination); s.start(); }); }
/* boss voices: one file per boss, fetched the first time it is needed */
function voice(b, f) {
  if (files[b] === 2) return f && f(); if (files[b]) { if (f) files[b].push(f); return; } files[b] = f ? [f] : []; var s = document.createElement('script'); s.src = 'voice/' + b + '.js';
  s.onload = function () { var q = files[b]; files[b] = 2; q.forEach(function (g) { g(); }); }; s.onerror = function () { delete files[b]; }; document.head.appendChild(s);
}
function hush() { var t = talk; talk = null; if (t && t.s) { try { t.s.stop(); } catch (e) {} } duck(1); }
function duck(v) { if (bus.song) bus.song.g.gain.setTargetAtTime(bus.song.vol * v, AC.currentTime, .12); }
function say(b, text) {
  hush(); if (!o.on() || !o.voice() || o.quiet()) return; var me = talk = {}, h = 7, i; for (i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) % 1000003;
  voice(b, function () { if (talk === me) load(b + h, function (d) { if (talk !== me || document.hidden) return; var s = me.s = AC.createBufferSource(), g = AC.createGain(); s.buffer = d; g.gain.value = 1; s.connect(g); g.connect(AC.destination); s.onended = function () { if (talk === me) { talk = null; duck(1); } }; duck(.45); s.start(); }); });
}
function lane(name, k, vol, rate) { // one looping track per lane, with a crossfade between tracks
  if (now[name] === k) { if (bus[name] && !(name === 'song' && talk)) bus[name].vol = vol, bus[name].g.gain.setTargetAtTime(vol, AC.currentTime, .4); return; } now[name] = k;
  var old = bus[name]; bus[name] = null; if (old) { old.g.gain.setTargetAtTime(0, AC.currentTime, .35); old.s.stop(AC.currentTime + 2); } if (!k) return;
  load(k, function (b) { if (now[name] !== k) return; var s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.playbackRate.value = rate || 1; s.loop = true; s.loopStart = SOUNDS[k][2] || 0; s.loopEnd = Math.min(b.duration, s.loopStart + SOUNDS[k][1]); g.gain.value = 0; g.gain.setTargetAtTime(vol, AC.currentTime, .6); s.connect(g); g.connect(AC.destination); s.start(); bus[name] = { s: s, g: g, vol: vol }; });
}
function tune() { if (!AC && !o.tunes()) return; if (!ctx()) return; var w = o.tunes() && !o.quiet() && !document.hidden ? o.want() : {}; lane('song', w.song || null, w.vol || .4, w.rate); lane('place', w.place || null, .5); }
document.addEventListener('visibilitychange', function () { if (AC) { if (document.hidden) AC.suspend(); else AC.resume(); } tune(); });
return { get talking() { return !!(talk && talk.s); }, play: play, say: say, hush: hush, voice: voice, tune: tune, get now() { return now; } };
};
