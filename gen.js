/* Tentative – board maker. Used by tools/generate.js and, on the phone, by Backcountry mode. */
(function (root) {
'use strict';
const L = typeof module !== 'undefined' ? require('./logic.js') : root.Logic;
const TIERS = { E: [1, 2], N: [3, 3], H: [4, 4], U: [5, 6] };          // easiest and hardest technique a board may need
const SPREAD = { E: 1.6, N: .9, H: .5, U: .5 };                        // how uneven the patches are
const SIZES = { E: [6, 7, 7, 8], N: [7, 8, 8], H: [8, 9, 9, 10], U: [8, 9, 10, 10] };
function random(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function maker(rnd) {
const pick = a => a[rnd() * a.length | 0];
const near = (c, n) => { const o = []; if (c >= n) o.push(c - n); if (c < n * n - n) o.push(c + n); if (c % n) o.push(c - 1); if (c % n < n - 1) o.push(c + 1); return o; };

function placement(n) {
  for (;;) {
    const p = [];
    while (p.length < n) {
      const o = []; for (let k = 0; k < n; k++) if (!p.includes(k) && (!p.length || Math.abs(p[p.length - 1] - k) > 1)) o.push(k);
      if (!o.length) break; p.push(pick(o));
    }
    if (p.length === n) return p;
  }
}
function connected(reg, n, r, skip) {
  const cells = []; reg.forEach((g, c) => { if (g === r && c !== skip) cells.push(c); });
  if (!cells.length) return false;
  const seen = new Set([cells[0]]), st = [cells[0]];
  while (st.length) for (const d of near(st.pop(), n)) if (reg[d] === r && d !== skip && !seen.has(d)) { seen.add(d); st.push(d); }
  return seen.size === cells.length;
}
function board(n, spread) {
  if (n > 10) spread = 1.5;
  const sol = placement(n), reg = new Array(n * n).fill(-1), w = sol.map(() => Math.pow(rnd(), spread) + .03);
  sol.forEach((k, r) => { reg[r * n + k] = r; });
  let left = n * n - n;
  while (left) {
    let x = rnd() * w.reduce((a, b) => a + b), r = 0; while ((x -= w[r]) > 0 && r < n - 1) r++;
    const e = []; reg.forEach((g, c) => { if (g === r) near(c, n).forEach(d => { if (reg[d] < 0) e.push(d); }); });
    if (!e.length) { w[r] = 0; continue; }
    reg[pick(e)] = r; left--;
  }
  return settle(reg, sol, n);
}
/* Move border squares until the tents in `sol` are the only answer. */
function settle(reg, sol, n) {
  for (let it = 0; it < (n > 10 ? 300 : 90); it++) {
    const alt = L.solve(reg, n, 2).find(s => s.some((k, r) => k !== sol[r]));
    if (!alt) return reg;
    const moves = [];
    alt.forEach((k, r) => { if (k === sol[r]) return; const c = r * n + k;
      if (connected(reg, n, reg[c], c)) near(c, n).forEach(d => { if (reg[d] !== reg[c]) moves.push([c, reg[d]]); }); });
    if (!moves.length) return null;
    const m = pick(moves); reg[m[0]] = m[1];
  }
  return null;
}
/* Finish someone's drawing: keep what they painted where possible. */
function complete(start, n) {
  const reg = start.slice(), all = [...Array(n).keys()];
  for (const g of all) { // one connected piece per colour: keep the biggest
    let best = []; const cells = reg.map((x, c) => x === g ? c : -1).filter(c => c >= 0), left = new Set(cells);
    while (left.size) { const f = left.values().next().value, st = [f], got = [f]; left.delete(f); while (st.length) for (const d of near(st.pop(), n)) if (left.has(d)) { left.delete(d); st.push(d); got.push(d); } if (got.length > best.length) best = got; }
    cells.forEach(c => { if (!best.includes(c)) reg[c] = -1; });
  }
  const have = new Set(reg.filter(g => g >= 0)), sol = placement(n), used = new Set(), owner = {};
  // tents that already sit on different colours keep them; the rest take unused colours
  sol.forEach((k, r) => { const g = reg[r * n + k]; if (g >= 0 && !used.has(g)) { used.add(g); owner[r] = g; } });
  const spare = all.filter(g => !used.has(g)); sol.forEach((k, r) => { if (owner[r] === undefined) owner[r] = spare.pop(); });
  sol.forEach((k, r) => { const c = r * n + k; if (reg[c] !== owner[r]) { reg.forEach((g, i) => { if (g === owner[r]) reg[i] = -1; }); reg[c] = owner[r]; } });
  for (const g of all) { const root = sol.map((k, r) => r * n + k).find((c, r) => owner[r] === g), seen = new Set([root]), st = [root]; while (st.length) for (const d of near(st.pop(), n)) if (reg[d] === g && !seen.has(d)) { seen.add(d); st.push(d); } reg.forEach((x, i) => { if (x === g && !seen.has(i)) reg[i] = -1; }); }
  for (;;) { const e = []; reg.forEach((g, c) => { if (g < 0) near(c, n).forEach(d => { if (reg[d] >= 0) e.push([c, reg[d]]); }); }); if (!e.length) break; const m = pick(e); reg[m[0]] = m[1]; }
  return settle(reg, sol, n);
}
/* One attempt: a finished board of difficulty d, or null. */
function attempt(n, d) {
  const reg = board(n, SPREAD[d]); if (!reg) return null;
  if (reg.filter((g, c) => reg.indexOf(g) === c && reg.lastIndexOf(g) === c).length > (d === 'E' ? 2 : 0)) return null;
  const map = {}; let z = 0;
  const s = reg.map(g => String.fromCharCode(97 + (g in map ? map[g] : (map[g] = z++)))).join('');
  const r = L.rate(L.make(s, true), TIERS[d][1]);
  return r.ok && r.tier >= TIERS[d][0] ? { s, d, score: r.score } : null;
}
return { attempt, pick, complete };
}
/* Board number `no` of a difficulty is the same on every phone. Works in short slices so the screen stays smooth. */
function numbered(d, no, done) {
  const m = maker(random('ENHU'.indexOf(d) * 1000003 + no * 7919 + 17)), n = m.pick(SIZES[d]);
  (function slice() {
    const end = Date.now() + 14; let b = null;
    while (!b && Date.now() < end) b = m.attempt(n, d);
    b ? done(d + b.s) : setTimeout(slice, 0);
  })();
}
/* A board of a given size and difficulty ('6E') that a seed fully decides, for timed challenges. */
function seeded(z, seed, done) {
  const m = maker(random((Math.imul(seed, 2654435761) + 91) >>> 0)), n = parseInt(z, 10), d = z.slice(-1);
  (function slice() {
    const end = Date.now() + 12; let b = null;
    while (!b && Date.now() < end) b = m.attempt(n, d);
    b ? done(d + b.s) : setTimeout(slice, 0);
  })();
}
const api = { random, maker, numbered, seeded };
if (typeof module !== 'undefined') module.exports = api; else root.Gen = api;
})(typeof window !== 'undefined' ? window : globalThis);
