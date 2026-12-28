/* Tentative – small moving things: the campfire, night sky and dust when a tent lands. */
(function (root) {
'use strict';
var still = root.matchMedia('(prefers-reduced-motion:reduce)').matches, run = 0;
function glow(c) { var s = document.createElement('canvas'), x = s.getContext('2d'); s.width = s.height = 64; var g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, c + 'FF'); g.addColorStop(.35, c + '99'); g.addColorStop(1, c + '00'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return s; }
var DOT = {}; function dot(c) { return DOT[c] || (DOT[c] = glow(c)); }

/* Where the fire sits in the rendered scene, as fractions of the picture (printed by tools/art/camp.py). */
var FIRE = { x: .5, y: .7876, h: .1135 };
var BANG = ['#FF5A4D', '#FFD65A', '#6FE3C4', '#7FB6FF', '#FF9DE0'];
function camp(cv, pic, night, party) {
  var me = ++run, t0 = 0, last = 0, x = cv.getContext('2d'), k = Math.min(2, root.devicePixelRatio || 1), W, H, S, ox, oy, fl = [], sp = [], sm = [], stars = [], bugs = [], rockets = [], i;
  function fit() {
    W = cv.clientWidth; H = cv.clientHeight; cv.width = W * k; cv.height = H * k; var iw = pic.naturalWidth || 1240, ih = pic.naturalHeight || 1180;
    S = Math.max(W / iw, H / ih); ox = (W - iw * S) * .5; oy = (H - ih * S) * .78; S = { w: iw * S, h: ih * S };   // same maths as object-fit: cover, 50% 78%
  }
  fit(); if (!W) return;
  for (i = 0; i < 70; i++) stars.push([Math.random(), Math.pow(Math.random(), 1.3) * .27, .5 + Math.random() * 1.1, Math.random() * 6.3]);
  for (i = 0; i < 12; i++) bugs.push([.1 + Math.random() * .8, .6 + Math.random() * .32, Math.random() * 6.3, .4 + Math.random() * .8]);
  function put(c, px, py, r, a, sy) { if (a <= 0) return; x.globalAlpha = Math.min(1, a); x.drawImage(dot(c), px - r, py - r * (sy || 1), r * 2, r * 2 * (sy || 1)); }
  function frame(t) {
    if (me !== run || !cv.isConnected) return; if (!still) requestAnimationFrame(frame);
    if (t - last < 30 || document.hidden) return; var dt = Math.min(.05, (t - last) / 1000); last = t; t /= 1000;
    var fx = ox + S.w * FIRE.x, fy = oy + S.h * FIRE.y, h = S.h * FIRE.h;
    x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H);
    if (night) {
      stars.forEach(function (s) { put('#FFF6DD', ox + S.w * s[0], oy + S.h * s[1], s[2] * 1.7, .45 + .45 * Math.sin(t * 1.4 + s[3])); });
      bugs.forEach(function (b) { put('#D8F56A', ox + S.w * (b[0] + .03 * Math.sin(t * b[3] + b[2])), oy + S.h * (b[1] + .02 * Math.cos(t * b[3] * 1.3 + b[2])), 4.5, Math.max(0, Math.sin(t * b[3] * 1.7 + b[2])) * .85); });
    }
    if (party) { // New Year's fireworks
      if (rockets.length < 4 && Math.random() < dt * 1.5) rockets.push({ x: W * (.08 + Math.random() * .84), y: H * (.05 + Math.random() * .34), l: 0, c: BANG[Math.random() * 5 | 0], r: 34 + Math.random() * 40 });
      x.globalCompositeOperation = night ? 'lighter' : 'source-over';
      rockets = rockets.filter(function (p) { p.l += dt / 1.7; var u = p.l, o = 1 - Math.exp(-u * 4); for (var q = 0; q < 28; q++) { var an = q / 28 * 6.283, rr = p.r * o * (q % 2 ? 1 : .62); put(p.c, p.x + Math.cos(an) * rr, p.y + Math.sin(an) * rr + u * u * 20, 4.2, (1 - u) * 1.3); } return u < 1; });
      x.globalCompositeOperation = 'source-over';
    }
    // smoke, then flame from cool edge to hot core, then sparks
    if (Math.random() < dt * 5) sm.push({ x: 0, l: 0, v: Math.random() - .5 });
    sm = sm.filter(function (p) { p.l += dt / 3.4; p.x += (p.v * .1 + .05) * dt * h * 3; put(night ? '#7F8CA6' : '#FFFFFF', fx + p.x, fy - h * (.8 + p.l * 1.9), h * (.12 + p.l * .42), .16 * Math.sin(Math.min(1, p.l) * Math.PI)); return p.l < 1; });
    x.globalCompositeOperation = 'lighter';
    var beat = 1 + .1 * Math.sin(t * 9) + .07 * Math.sin(t * 23); put('#FF8A24', fx, fy - h * .3, h * 1.5 * beat, night ? .5 : .22);
    x.globalCompositeOperation = 'source-over';
    for (i = 0; i < (still ? 60 : 3); i++) fl.push({ x: (Math.random() + Math.random() - 1) * .26, l: still ? Math.random() : 0, s: .7 + Math.random() * .6, w: Math.random() * 6.3 });
    fl = fl.filter(function (p) { p.l += dt * 1.35 / p.s; return p.l < 1; });
    [['#E8380D', 1, .75], ['#FF8A1F', .74, .85], ['#FFD65A', .46, .95], ['#FFF6CF', .22, .9]].forEach(function (c) {
      fl.forEach(function (p) { var u = p.l, y = u * h * 1.08 * p.s * (c[1] * .6 + .4), px = fx + h * (p.x * (1 - u * .85) + .045 * Math.sin(t * 7 + p.w + u * 5) * u) * (c[1] * .5 + .5); put(c[0], px, fy - y - h * .02, h * .25 * c[1] * (1 - u * .72), (1 - u) * c[2], 1.45); });
    });
    if (Math.random() < dt * 7) sp.push({ x: (Math.random() - .5) * .3, l: 0, v: Math.random() - .5, w: Math.random() * 6 });
    sp = sp.filter(function (p) { p.l += dt / 1.7; put('#FFC766', fx + h * (p.x + p.v * p.l * .9 + .06 * Math.sin(t * 5 + p.w)), fy - h * (.5 + p.l * 2.1), 2.4, (1 - p.l) * 1.2); return p.l < 1; });
    x.globalAlpha = 1;
  }
  if (still) { last = -100; frame(0); } else requestAnimationFrame(frame);
}
/* a puff of dust around a tent that has just been pitched */
function puff(cell) {
  if (still) return; var b = cell.parentNode, d = document.createElement('span'), i; d.className = 'puff'; d.style.left = cell.offsetLeft + cell.offsetWidth / 2 + 'px'; d.style.top = cell.offsetTop + cell.offsetHeight * .82 + 'px'; d.style.fontSize = cell.offsetWidth + 'px';
  for (i = 0; i < 10; i++) d.innerHTML += '<i style="--a:' + i * 36 + 'deg"></i>'; b.appendChild(d); setTimeout(function () { d.remove(); }, 600);
}
root.Live = { camp: camp, puff: puff, stop: function () { run++; } };
})(window);
